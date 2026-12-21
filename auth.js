/* =============================================================================
 * Ifáorí v2 — auth.js  (agente 8: login/acesso)
 * Vanilla JS, script comum (NUNCA type="module"). Expõe window.Auth.
 * Depende do Firebase compat SDK 9.23.0 já carregado via <script>:
 *   firebase-app-compat, firebase-auth-compat, firebase-firestore-compat.
 *
 * Todas as funções retornam Promise que NUNCA rejeita:
 *   sucesso: { ok: true, ... }
 *   falha:   { ok: false, erro: 'err.xxx', retry: true|false }
 * 'erro' é SEMPRE uma chave de i18n (o front traduz). Nunca texto fixo.
 *
 * Chaves de i18n usadas (o agente 5/1 deve cadastrá-las em PT/ES/EN):
 *   err.auth.invalid-email, err.auth.wrong-password, err.auth.invalid-credential,
 *   err.auth.user-not-found, err.auth.email-in-use, err.auth.weak-password,
 *   err.auth.too-many-requests, err.auth.network, err.auth.user-disabled,
 *   err.auth.not-signed-in, err.auth.requires-recent-login, err.auth.unknown,
 *   err.name.invalid, err.name.taken, err.odu.invalid, err.password.short,
 *   err.profile.save-failed (perfil não gravou; pode tentar de novo),
 *   err.profile.exists, err.db.permission, err.db.offline, err.db.unknown,
 *   err.auth.not-initialized
 *
 * Nada de senha/PIN é gravado no Firestore: a senha vive só no Firebase Auth.
 * ========================================================================== */
(function (global) {
  'use strict';

  var SENHA_MIN = 8;
  var NOME_MIN = 2, NOME_MAX = 40, ODU_MAX = 40;

  var auth = null, db = null, fb = null;
  var unsubAuth = null, unsubPerfil = null;
  var ouvintes = [];
  var ultimo = null;           // último estado entregue
  var cadastrando = false;     // evita que observar() leia o perfil no meio do cadastro

  // ---------- util ----------
  function falha(erro, extra) {
    var r = { ok: false, erro: erro, retry: false };
    if (extra) for (var k in extra) r[k] = extra[k];
    return r;
  }

  function mapAuthErro(e) {
    var code = (e && e.code) || '';
    var m = {
      'auth/invalid-email': 'err.auth.invalid-email',
      'auth/wrong-password': 'err.auth.wrong-password',
      'auth/invalid-credential': 'err.auth.invalid-credential', // SDK novo junta senha errada e e-mail inexistente
      'auth/invalid-login-credentials': 'err.auth.invalid-credential',
      'auth/user-not-found': 'err.auth.user-not-found',
      'auth/email-already-in-use': 'err.auth.email-in-use',
      'auth/weak-password': 'err.auth.weak-password',
      'auth/too-many-requests': 'err.auth.too-many-requests',
      'auth/network-request-failed': 'err.auth.network',
      'auth/user-disabled': 'err.auth.user-disabled',
      'auth/requires-recent-login': 'err.auth.requires-recent-login',
      'auth/missing-password': 'err.auth.invalid-credential',
      'auth/missing-email': 'err.auth.invalid-email'
    };
    return m[code] || 'err.auth.unknown';
  }

  function mapDbErro(e) {
    var code = (e && e.code) || '';
    if (code === 'permission-denied') return 'err.db.permission';
    if (code === 'unavailable' || code === 'deadline-exceeded' || code === 'failed-precondition') return 'err.db.offline';
    return 'err.db.unknown';
  }

  function pronto() { return !!(auth && db && fb); }

  /** Normaliza nome para a chave de unicidade (ID de names/{nomeNorm}).
   *  "João  da Silva" -> "joao-da-silva". Tem que casar com a regex
   *  ^[a-z0-9]+(-[a-z0-9]+)*$ das firestore.rules. */
  function normalizarNome(nome) {
    var s = String(nome == null ? '' : nome);
    if (s.normalize) s = s.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    return s.toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 60)
      .replace(/-+$/g, '');
  }

  function limpar(s) { return String(s == null ? '' : s).replace(/\s+/g, ' ').trim(); }

  var GRAUS = ['awofakan', 'apetebi', 'obaoriate', 'babalawo'];
  function validarPerfil(nome, odu, grau, whats) {
    nome = limpar(nome); odu = limpar(odu); grau = limpar(grau);
    whats = String(whats == null ? '' : whats).replace(/\D/g, '');
    if (whats && (whats.length < 10 || whats.length > 15)) return { erro: 'err.whats.invalid' };
    if (whats && whats.length <= 11) whats = '55' + whats; // sem DDI: assume Brasil
    if (grau && GRAUS.indexOf(grau) < 0) return { erro: 'err.grau.invalid' };
    if (nome.length < NOME_MIN || nome.length > NOME_MAX) return { erro: 'err.name.invalid' };
    var norm = normalizarNome(nome);
    if (norm.length < 2 || norm.length > nome.length) return { erro: 'err.name.invalid' };
    if (odu.length > ODU_MAX) return { erro: 'err.odu.invalid' };
    return { nome: nome, odu: odu, nomeNorm: norm, grau: grau, whatsapp: whats };
  }

  function ref(col, id) { return db.collection(col).doc(id); }

  // ---------- init ----------
  function init(firebaseConfig) {
    try {
      fb = global.firebase;
      if (!fb) return falha('err.auth.not-initialized');
      if (!fb.apps.length) fb.initializeApp(firebaseConfig);
      auth = fb.auth();
      db = fb.firestore();
      iniciarObservacao();
      return { ok: true };
    } catch (e) {
      return falha('err.auth.not-initialized');
    }
  }

  // ---------- estado observado ----------
  // status entregue ao front:
  //   'signed-out' | 'noprofile' (logado mas sem users/{uid}; ofereça completarPerfil)
  //   | 'pending' | 'approved' | 'rejected'
  function emitir(estado) {
    ultimo = estado;
    ouvintes.slice().forEach(function (cb) { try { cb(estado); } catch (e) { /* ouvinte não derruba o módulo */ } });
  }

  function iniciarObservacao() {
    if (unsubAuth) return;
    unsubAuth = auth.onAuthStateChanged(function (user) {
      if (unsubPerfil) { unsubPerfil(); unsubPerfil = null; }
      if (!user) {
        emitir({ user: null, perfil: null, isAdmin: false, status: 'signed-out' });
        return;
      }
      var admin = false;
      // checagem de admin: lê admins/{uid}. As regras só deixam o próprio uid ler.
      var checarAdmin = ref('admins', user.uid).get().then(function (s) { admin = s.exists; }, function () { admin = false; });

      // Escuta o perfil em tempo real: quando o admin aprova, o jogador vê sem recarregar.
      unsubPerfil = ref('users', user.uid).onSnapshot(function (snap) {
        checarAdmin.then(function () {
          if (cadastrando) return;
          var perfil = snap.exists ? snap.data() : null;
          emitir({
            user: user,
            perfil: perfil,
            isAdmin: admin,
            status: perfil ? (perfil.status || 'pending') : 'noprofile'
          });
        });
      }, function (e) {
        // Perfil ilegível (rede/permissão): não finge que está tudo bem.
        emitir({ user: user, perfil: null, isAdmin: false, status: 'noprofile', erro: mapDbErro(e) });
      });
    });
  }

  /** observar(cb): chama cb({user, perfil, isAdmin, status}) agora (se já houver
   *  estado) e a cada mudança. Retorna função para cancelar. */
  function observar(cb) {
    if (typeof cb !== 'function') return function () {};
    ouvintes.push(cb);
    if (ultimo) { try { cb(ultimo); } catch (e) {} }
    return function () { ouvintes = ouvintes.filter(function (f) { return f !== cb; }); };
  }

  // ---------- gravar perfil + reserva de nome (atômico) ----------
  // Tudo no mesmo writeBatch: se o nome já existe, as regras rejeitam o lote inteiro.
  function gravarPerfilNovo(user, p) {
    var batch = db.batch();
    var ts = fb.firestore.FieldValue.serverTimestamp();
    var doc = {
      nome: p.nome, nomeNorm: p.nomeNorm, odu: p.odu,
      email: user.email, status: 'pending', criadoEm: ts
    };
    if (p.grau) doc.grau = p.grau;
    if (p.whatsapp) doc.whatsapp = p.whatsapp;
    batch.set(ref('users', user.uid), doc);
    batch.set(ref('names', p.nomeNorm), { uid: user.uid });
    return batch.commit();
  }

  /** Erro ao gravar o perfil: nome ocupado (conferido) ou falha genérica que permite tentar de novo. */
  function erroDePerfil(user, p, e) {
    return ref('names', p.nomeNorm).get().then(function (s) {
      if (s.exists && s.data().uid !== user.uid) return falha('err.name.taken', { retry: true, precisaPerfil: true });
      if (s.exists && s.data().uid === user.uid) return falha('err.profile.exists', { precisaPerfil: true });
      return falha('err.profile.save-failed', { retry: true, precisaPerfil: true, detalhe: mapDbErro(e) });
    }, function () {
      return falha('err.profile.save-failed', { retry: true, precisaPerfil: true, detalhe: mapDbErro(e) });
    });
  }

  /** cadastrar({nome, odu, email, senha})
   *  1) cria o usuário no Auth; 2) grava users/{uid} (pending) + names/{nomeNorm} em lote.
   *  Se o passo 2 falhar, o usuário FICA logado e a resposta traz precisaPerfil:true e
   *  retry:true: o front mostra "não foi possível salvar, tentar de novo" e chama
   *  completarPerfil({nome, odu}). (Chamar cadastrar de novo NÃO reaproveita a conta:
   *  daria auth/email-already-in-use.) */
  function cadastrar(o) {
    if (!pronto()) return Promise.resolve(falha('err.auth.not-initialized'));
    o = o || {};
    var v = validarPerfil(o.nome, o.odu, o.grau, o.whatsapp);
    if (v.erro) return Promise.resolve(falha(v.erro));
    var email = limpar(o.email).toLowerCase();
    var senha = String(o.senha == null ? '' : o.senha);
    if (!email || email.indexOf('@') < 1) return Promise.resolve(falha('err.auth.invalid-email'));
    if (senha.length < SENHA_MIN) return Promise.resolve(falha('err.password.short'));

    cadastrando = true;
    return auth.createUserWithEmailAndPassword(email, senha).then(function (cred) {
      return gravarPerfilNovo(cred.user, v).then(function () {
        cadastrando = false;
        // A escuta do perfil pode ter disparado antes; reemite o estado correto.
        return recarregarEstado(cred.user).then(function () { return { ok: true, status: 'pending' }; });
      }, function (e) {
        cadastrando = false;
        return erroDePerfil(cred.user, v, e).then(function (r) { recarregarEstado(cred.user); return r; });
      });
    }, function (e) {
      cadastrando = false;
      return falha(mapAuthErro(e));
    });
  }

  /** completarPerfil({nome, odu}): para quem já está logado mas ficou sem users/{uid}
   *  (falha no cadastro, ou perfil excluído pelo admin). */
  function completarPerfil(o) {
    if (!pronto()) return Promise.resolve(falha('err.auth.not-initialized'));
    var user = auth.currentUser;
    if (!user) return Promise.resolve(falha('err.auth.not-signed-in'));
    o = o || {};
    var v = validarPerfil(o.nome, o.odu, o.grau, o.whatsapp);
    if (v.erro) return Promise.resolve(falha(v.erro));
    return gravarPerfilNovo(user, v).then(function () {
      return recarregarEstado(user).then(function () { return { ok: true, status: 'pending' }; });
    }, function (e) { return erroDePerfil(user, v, e); });
  }

  function recarregarEstado(user) {
    // Força releitura para o ouvinte (a escuta onSnapshot costuma bastar; isto é rede de segurança).
    return ref('users', user.uid).get().then(function (snap) {
      return ref('admins', user.uid).get().then(function (a) { return a.exists; }, function () { return false; })
        .then(function (admin) {
          var perfil = snap.exists ? snap.data() : null;
          emitir({ user: user, perfil: perfil, isAdmin: admin, status: perfil ? (perfil.status || 'pending') : 'noprofile' });
        });
    }).catch(function () {});
  }

  /** verificar(): relê users/{uid} agora (botão "Verificar agora" da tela de espera). */
  function verificar() {
    var u = auth && auth.currentUser;
    if (!u) return Promise.resolve({ ok: false });
    return recarregarEstado(u).then(function () { return { ok: true }; });
  }

  // ---------- entrar / sair / recuperar ----------
  function entrar(o) {
    if (!pronto()) return Promise.resolve(falha('err.auth.not-initialized'));
    o = o || {};
    var email = limpar(o.email).toLowerCase();
    var senha = String(o.senha == null ? '' : o.senha);
    if (!email) return Promise.resolve(falha('err.auth.invalid-email'));
    if (!senha) return Promise.resolve(falha('err.auth.invalid-credential'));
    return auth.signInWithEmailAndPassword(email, senha).then(
      function () { return { ok: true }; },
      function (e) { return falha(mapAuthErro(e)); });
  }

  function sair() {
    if (!pronto()) return Promise.resolve(falha('err.auth.not-initialized'));
    return auth.signOut().then(function () { return { ok: true }; }, function (e) { return falha(mapAuthErro(e)); });
  }

  /** Por segurança, a resposta é igual exista o e-mail ou não (não revela cadastro),
   *  salvo erro de formato/rede. */
  function recuperarSenha(email) {
    if (!pronto()) return Promise.resolve(falha('err.auth.not-initialized'));
    email = limpar(email).toLowerCase();
    if (!email || email.indexOf('@') < 1) return Promise.resolve(falha('err.auth.invalid-email'));
    return auth.sendPasswordResetEmail(email).then(
      function () { return { ok: true }; },
      function (e) {
        if (e && e.code === 'auth/user-not-found') return { ok: true };
        return falha(mapAuthErro(e));
      });
  }

  // ---------- editar perfil (sem criar duplicidade) ----------
  /** atualizarPerfil({nome, odu}): troca nome e/ou ODÚ. Se o nome mudou (normalizado),
   *  reserva o novo e libera o antigo no mesmo lote. Trocar só maiúsculas/acentos
   *  ("joao" -> "João") não muda a reserva. Se o jogador já tem linha no ranking,
   *  o front deve chamar a função de ranking (db.js) depois, para atualizar nomeExibicao. */
  function atualizarPerfil(o) {
    if (!pronto()) return Promise.resolve(falha('err.auth.not-initialized'));
    var user = auth.currentUser;
    if (!user) return Promise.resolve(falha('err.auth.not-signed-in'));
    o = o || {};
    var v = validarPerfil(o.nome, o.odu, '', o.whatsapp);
    if (v.erro) return Promise.resolve(falha(v.erro));
    return ref('users', user.uid).get().then(function (snap) {
      if (!snap.exists) return falha('err.profile.save-failed', { precisaPerfil: true });
      var antigo = snap.data().nomeNorm;
      var batch = db.batch();
      var upd = { nome: v.nome, odu: v.odu, nomeNorm: v.nomeNorm };
      if (o.whatsapp != null) upd.whatsapp = v.whatsapp;
      batch.update(ref('users', user.uid), upd);
      if (antigo !== v.nomeNorm) {
        batch.set(ref('names', v.nomeNorm), { uid: user.uid });
        if (antigo) batch.delete(ref('names', antigo));
      }
      return batch.commit().then(function () { return { ok: true, nome: v.nome, odu: v.odu, whatsapp: o.whatsapp != null ? v.whatsapp : undefined }; },
        function (e) { return erroDePerfil(user, v, e); });
    }, function (e) { return falha(mapDbErro(e)); });
  }

  /** definirGrau(grau): quem ainda não tem grau escolhe UMA vez (as regras impedem trocar depois;
   *  só o admin altera). O front chama DB.atualizarRanking em seguida. */
  function definirGrau(grau) {
    if (!pronto()) return Promise.resolve(falha('err.auth.not-initialized'));
    var user = auth.currentUser;
    if (!user) return Promise.resolve(falha('err.auth.not-signed-in'));
    grau = limpar(grau);
    if (GRAUS.indexOf(grau) < 0) return Promise.resolve(falha('err.grau.invalid'));
    return ref('users', user.uid).update({ grau: grau }).then(function () { return { ok: true, grau: grau }; },
      function (e) { return falha(mapDbErro(e)); });
  }

  /** Admin muda o grau de qualquer jogador. */
  function definirGrauDe(uid, grau) {
    if (!pronto()) return Promise.resolve(falha('err.auth.not-initialized'));
    if (GRAUS.indexOf(grau) < 0) return Promise.resolve(falha('err.grau.invalid'));
    return ref('users', uid).update({ grau: grau }).then(function () { return { ok: true }; }, function (e) { return falha(mapDbErro(e)); });
  }

  // ---------- ações do admin (só funcionam se as regras reconhecerem o admin) ----------
  function definirStatus(uid, status) {
    if (!pronto()) return Promise.resolve(falha('err.auth.not-initialized'));
    if (['approved', 'rejected', 'pending'].indexOf(status) < 0) return Promise.resolve(falha('err.db.unknown'));
    return ref('users', uid).update({ status: status }).then(
      function () { return { ok: true }; }, function (e) { return falha(mapDbErro(e)); });
  }
  function aprovar(uid) { return definirStatus(uid, 'approved'); }
  function recusar(uid) { return definirStatus(uid, 'rejected'); }

  /** Lista usuários (admin). status opcional: 'pending' | 'approved' | 'rejected'. */
  function listarUsuarios(status) {
    if (!pronto()) return Promise.resolve(falha('err.auth.not-initialized'));
    var q = db.collection('users');
    if (status) q = q.where('status', '==', status);
    return q.get().then(function (qs) {
      var lista = []; qs.forEach(function (d) { var x = d.data(); x.uid = d.id; lista.push(x); });
      return { ok: true, usuarios: lista };
    }, function (e) { return falha(mapDbErro(e)); });
  }

  /** Exclui o jogador do Firestore: perfil, reserva de nome, progresso e ranking, em lote.
   *  ATENÇÃO: não apaga a conta do Firebase Auth (isso exige Admin SDK/console).
   *  Para BANIR de verdade use recusar() (status 'rejected'), que persiste. */
  function excluirJogador(uid) {
    if (!pronto()) return Promise.resolve(falha('err.auth.not-initialized'));
    return ref('users', uid).get().then(function (snap) {
      var batch = db.batch();
      if (snap.exists && snap.data().nomeNorm) batch.delete(ref('names', snap.data().nomeNorm));
      batch.delete(ref('progress', uid));
      batch.delete(ref('ranking', uid));
      batch.delete(ref('users', uid));
      return batch.commit().then(function () { return { ok: true }; }, function (e) { return falha(mapDbErro(e)); });
    }, function (e) { return falha(mapDbErro(e)); });
  }

  global.Auth = {
    init: init,
    cadastrar: cadastrar,
    completarPerfil: completarPerfil,
    entrar: entrar,
    sair: sair,
    recuperarSenha: recuperarSenha,
    verificar: verificar,
    observar: observar,
    atualizarPerfil: atualizarPerfil, definirGrau: definirGrau, definirGrauDe: definirGrauDe, GRAUS: GRAUS,
    // admin
    aprovar: aprovar,
    recusar: recusar,
    listarUsuarios: listarUsuarios,
    excluirJogador: excluirJogador,
    // utilitários (expostos para o front validar em tempo real e para testes)
    normalizarNome: normalizarNome,
    constantes: { SENHA_MIN: SENHA_MIN, NOME_MIN: NOME_MIN, NOME_MAX: NOME_MAX, ODU_MAX: ODU_MAX }
  };
})(typeof window !== 'undefined' ? window : this);
