/* =============================================================================
 * Ifáorí v2 — db.js  (agente 4: camada Firestore)
 * Script comum (NUNCA type="module"). Expõe window.DB.
 * Depende de: Firebase compat SDK 9.23.0 (app + firestore) e de src/game-rules.js
 * (window.GameRules) carregados ANTES. Para editarPerfil, também de window.Auth.
 *
 * Todas as funções retornam Promise que NUNCA rejeita (mesmo padrão do auth.js):
 *   sucesso: { ok: true, ... }    falha: { ok: false, erro: 'err.xxx', retry: bool }
 * 'erro' é chave de i18n: err.db.permission | err.db.offline | err.db.unknown |
 *   err.db.contention | err.auth.not-signed-in | err.auth.not-initialized |
 *   err.profile.missing (sem users/{uid}).
 *
 * Coerente com firestore.rules:
 *  - progress/{uid}: documento INTEIRO via set, 6 campos exatos, atualizadoEm = serverTimestamp,
 *    só pode crescer. Por isso toda gravação é uma TRANSAÇÃO: lê o remoto, aplica/mescla
 *    (nunca diminui) e grava. Dois aparelhos não se atropelam.
 *  - ranking/{uid}: as regras usam getAfter() em users e progress, então progress e
 *    ranking vão SEMPRE na mesma transação, e nomeExibicao é lido do users no servidor.
 *  - Constância e caderno de revisão (doc 07) NÃO cabem nas regras atuais (progress só
 *    aceita 6 campos): ficam em localStorage deste aparelho até o agente 8 liberar.
 * ========================================================================== */
(function (global) {
  'use strict';

  var fb = null, db = null;
  var GR = global.GameRules;
  var config = { prefixoLocal: 'ifaori.extras.' };

  // ---------- util ----------
  function falha(erro, extra) {
    var r = { ok: false, erro: erro, retry: false };
    if (extra) for (var k in extra) r[k] = extra[k];
    return r;
  }
  function mapErro(e) {
    var code = (e && e.code) || '';
    if (code === 'x-noprofile') return falha('err.profile.missing');
    if (code === 'permission-denied') return falha('err.db.permission');
    if (code === 'aborted') return falha('err.db.contention', { retry: true });
    if (code === 'unavailable' || code === 'deadline-exceeded' || code === 'failed-precondition')
      return falha('err.db.offline', { retry: true });
    return falha('err.db.unknown');
  }
  function pronto() { return !!(db && fb && (GR = GR || global.GameRules)); }
  function ref(col, id) { return db.collection(col).doc(id); }
  function agora() { return fb.firestore.FieldValue.serverTimestamp(); }
  function semPronto() { return Promise.resolve(falha('err.auth.not-initialized')); }

  /** init(firebaseConfig?) — se o Auth.init já criou o app, não precisa passar nada. */
  function init(firebaseConfig) {
    try {
      fb = global.firebase;
      if (!fb) return falha('err.auth.not-initialized');
      if (!fb.apps.length) {
        if (!firebaseConfig) return falha('err.auth.not-initialized');
        fb.initializeApp(firebaseConfig);
      }
      db = fb.firestore();
      GR = GR || global.GameRules;
      return GR ? { ok: true } : falha('err.auth.not-initialized');
    } catch (e) { return falha('err.auth.not-initialized'); }
  }

  /** Monta o documento progress/{uid} EXATAMENTE com os 6 campos das regras. */
  function docProgresso(prog) {
    var p = GR.normalizarProgresso(prog);
    return {
      awoEtapasConcluidas: p.awoEtapasConcluidas, titulos: p.titulos,
      melhorPontuacao: p.melhorPontuacao, melhorTempo: p.melhorTempo,
      partidas: p.partidas, atualizadoEm: agora()
    };
  }
  function docRanking(linha) {
    return {
      nomeExibicao: linha.nomeExibicao, titulo: linha.titulo, pontuacao: linha.pontuacao,
      etapas: linha.etapas, tempo: linha.tempo,
      ultRotulo: linha.ultRotulo, ultAcertos: linha.ultAcertos, ultTotal: linha.ultTotal, atualizadoEm: agora()
    };
  }
  /** Linha do ranking para QUALQUER jogador que já jogou: sem título ainda = 'nenhum'.
   *  `ult` = última jogada { rotulo:'e1'..'e16'|'init'|..., acertos, total }; sem ela, mantém a do doc anterior. */
  function linhaCompleta(prog, perfil, ult, anterior) {
    var l = GR.linhaRanking(prog, perfil) || {
      nomeExibicao: GR.nomeExibicao(perfil.nome, perfil.odu, perfil.grau), titulo: 'nenhum', pontuacao: 0, etapas: 0, tempo: 0
    };
    var u = ult || (anterior && typeof anterior.ultTotal === 'number'
      ? { rotulo: anterior.ultRotulo, acertos: anterior.ultAcertos, total: anterior.ultTotal } : { rotulo: '', acertos: 0, total: 0 });
    l.ultRotulo = u.rotulo; l.ultAcertos = u.acertos; l.ultTotal = u.total;
    return l;
  }
  function ultimaDe(resultado) {
    if (resultado.tipo === 'awozito') return { rotulo: 'e' + (resultado.etapa + 1), acertos: resultado.acertos, total: GR.PERGUNTAS_ETAPA || 16 };
    return { rotulo: resultado.nivel, acertos: resultado.acertos, total: GR.NIVEIS[resultado.nivel].perguntas };
  }

  /** Transação padrão: lê users + progress, deixa `fn(atual)` devolver o novo progresso
   *  (e dados extras), grava progress + ranking juntos. */
  function transacaoProgresso(uid, fn, ult) {
    var saida = null;
    return db.runTransaction(function (tx) {
      return Promise.all([tx.get(ref('users', uid)), tx.get(ref('progress', uid)), tx.get(ref('ranking', uid))]).then(function (r) {
        var us = r[0], ps = r[1], rk0 = r[2];
        if (!us.exists) { var err = new Error('sem perfil'); err.code = 'x-noprofile'; throw err; }
        var atual = GR.normalizarProgresso(ps.exists ? ps.data() : null);
        var res = fn(atual) || {};
        var novo = GR.normalizarProgresso(res.progresso || atual);
        var perfil = us.data();
        tx.set(ref('progress', uid), docProgresso(novo));
        var linha = linhaCompleta(novo, { nome: perfil.nome, odu: perfil.odu, grau: perfil.grau }, ult, rk0.exists ? rk0.data() : null);
        tx.set(ref('ranking', uid), docRanking(linha));
        saida = { res: res, progresso: novo, ranking: linha };
      });
    }).then(function () { return saida; });
  }

  // ---------- progresso ----------
  /** carregarProgresso(uid) -> { ok, existe, progresso } (sempre com valores padrão). */
  function carregarProgresso(uid) {
    if (!pronto()) return semPronto();
    return ref('progress', uid).get().then(function (s) {
      return { ok: true, existe: s.exists, progresso: GR.normalizarProgresso(s.exists ? s.data() : null) };
    }, mapErro);
  }

  /** registrarPartida(uid, resultado) — o caminho normal ao fim de cada tentativa.
   *  resultado = { tipo:'awozito', etapa:0..15, acertos, tempo }
   *            | { tipo:'nivel', nivel:'init'|'medio'|'avancado'|'sabio', acertos, tempo }
   *  Retorna { ok, progresso, ranking, eventos, medalhasNovas } onde eventos traz
   *  { etapaNova, awozitoCompleto, tituloNovo, recorde, aprovado }. */
  function registrarPartida(uid, resultado) {
    if (!pronto()) return semPronto();
    if (!uid) return Promise.resolve(falha('err.auth.not-signed-in'));
    resultado = resultado || {};
    var antes = null;
    return transacaoProgresso(uid, function (atual) {
      antes = atual;
      if (resultado.tipo === 'awozito') return GR.aplicarResultadoAwozito(atual, resultado.etapa, resultado.acertos, resultado.tempo);
      if (resultado.tipo === 'nivel') return GR.aplicarResultadoNivel(atual, resultado.nivel, resultado.acertos, resultado.tempo);
      throw new Error('resultado.tipo invalido');
    }, (resultado.tipo === 'awozito' || resultado.tipo === 'nivel') ? ultimaDe(resultado) : null).then(function (s) {
      return {
        ok: true, progresso: s.progresso, ranking: s.ranking, eventos: s.res,
        medalhasNovas: GR.medalhasNovas(antes, s.progresso)
      };
    }, function (e) { return e && e.message === 'resultado.tipo invalido' ? falha('err.db.unknown') : mapErro(e); });
  }

  /** salvarProgresso(uid, progressoLocal) — para quem guarda o estado no front: mescla com
   *  o remoto (nunca diminui nada) e grava progress + ranking. */
  function salvarProgresso(uid, progressoLocal) {
    if (!pronto()) return semPronto();
    if (!uid) return Promise.resolve(falha('err.auth.not-signed-in'));
    return transacaoProgresso(uid, function (atual) {
      return { progresso: GR.mesclarProgresso(atual, progressoLocal) };
    }).then(function (s) { return { ok: true, progresso: s.progresso, ranking: s.ranking }; }, mapErro);
  }

  // ---------- ranking ----------
  /** atualizarRanking(uid) — regrava ranking/{uid} a partir de users + progress atuais.
   *  Chame após editar o perfil (nomeExibicao tem de bater com users). */
  function atualizarRanking(uid) {
    if (!pronto()) return semPronto();
    if (!uid) return Promise.resolve(falha('err.auth.not-signed-in'));
    return db.runTransaction(function (tx) {
      return Promise.all([tx.get(ref('users', uid)), tx.get(ref('progress', uid)), tx.get(ref('ranking', uid))]).then(function (r) {
        if (!r[0].exists) { var err = new Error('sem perfil'); err.code = 'x-noprofile'; throw err; }
        if (!r[1].exists) return null; // nunca jogou: sem linha
        var perfil = r[0].data();
        var linha = linhaCompleta(GR.normalizarProgresso(r[1].data()), { nome: perfil.nome, odu: perfil.odu, grau: perfil.grau }, null, r[2].exists ? r[2].data() : null);
        tx.set(ref('ranking', uid), docRanking(linha));
        return linha;
      });
    }).then(function (linha) { return { ok: true, ranking: linha || null }; }, mapErro);
  }

  function linhasDoSnap(qs) {
    var l = [];
    qs.forEach(function (d) {
      var x = d.data(); x.uid = d.id; delete x.atualizadoEm; l.push(x);
    });
    return GR.ordenarRanking(l);
  }

  /** listarRanking({limite=300}) -> { ok, linhas } já ordenadas, cada uma com `posicao` e `uid`.
   *  A ordenação é no cliente (título tem ordem própria; o grupo é pequeno). */
  function listarRanking(opts) {
    if (!pronto()) return semPronto();
    var limite = (opts && opts.limite) || 300;
    return db.collection('ranking').limit(limite).get().then(function (qs) {
      return { ok: true, linhas: linhasDoSnap(qs) };
    }, mapErro);
  }

  /** observarRanking(cb, opts) — tempo real. cb({ok, linhas}). Retorna função para cancelar. */
  function observarRanking(cb, opts) {
    if (!pronto() || typeof cb !== 'function') return function () {};
    var limite = (opts && opts.limite) || 300;
    return db.collection('ranking').limit(limite).onSnapshot(function (qs) {
      cb({ ok: true, linhas: linhasDoSnap(qs) });
    }, function (e) { cb(mapErro(e)); });
  }

  // ---------- perfil ----------
  /** editarPerfil({nome, odu}) — troca nome/ODÚ sem duplicidade (Auth.atualizarPerfil, que
   *  reserva o nome novo e libera o antigo em lote) e depois atualiza nomeExibicao no ranking. */
  function editarPerfil(dados) {
    if (!pronto()) return semPronto();
    if (!global.Auth || !global.Auth.atualizarPerfil) return Promise.resolve(falha('err.auth.not-initialized'));
    var user = fb.auth().currentUser;
    if (!user) return Promise.resolve(falha('err.auth.not-signed-in'));
    return global.Auth.atualizarPerfil(dados).then(function (r) {
      if (!r || !r.ok) return r;
      return atualizarRanking(user.uid).then(function (rk) {
        // perfil já foi salvo; se o ranking falhar, avisa mas não desfaz
        r.rankingAtualizado = !!rk.ok;
        if (!rk.ok) r.rankingErro = rk.erro;
        return r;
      });
    });
  }

  // ---------- admin (as regras só deixam quem tem admins/{uid}) ----------
  function listarUsuarios(status) {
    if (!pronto()) return semPronto();
    var q = db.collection('users');
    if (status) q = q.where('status', '==', status);
    return q.get().then(function (qs) {
      var l = [];
      qs.forEach(function (d) { var x = d.data(); x.uid = d.id; l.push(x); });
      l.sort(function (a, b) { // mais antigos primeiro (fila de aprovação); sem índice composto
        var ta = a.criadoEm && a.criadoEm.toMillis ? a.criadoEm.toMillis() : 0;
        var tb = b.criadoEm && b.criadoEm.toMillis ? b.criadoEm.toMillis() : 0;
        return ta - tb;
      });
      return { ok: true, usuarios: l };
    }, mapErro);
  }
  function listarPendentes() { return listarUsuarios('pending'); }

  function definirStatus(uid, status) {
    if (!pronto()) return semPronto();
    if (!uid || ['approved', 'rejected', 'pending'].indexOf(status) < 0) return Promise.resolve(falha('err.db.unknown'));
    return ref('users', uid).update({ status: status }).then(function () { return { ok: true }; }, mapErro);
  }
  function aprovar(uid) { return definirStatus(uid, 'approved'); }
  function recusar(uid) { return definirStatus(uid, 'rejected'); }

  /** Exclui users + names (reserva) + progress + ranking em um lote. NÃO apaga a conta do
   *  Firebase Auth (só console/Admin SDK). Para barrar de verdade, use recusar(). */
  function excluir(uid) {
    if (!pronto()) return semPronto();
    if (!uid) return Promise.resolve(falha('err.db.unknown'));
    return ref('users', uid).get().then(function (snap) {
      var b = db.batch();
      if (snap.exists && snap.data().nomeNorm) b.delete(ref('names', snap.data().nomeNorm));
      b.delete(ref('progress', uid)); b.delete(ref('ranking', uid)); b.delete(ref('users', uid));
      return b.commit().then(function () { return { ok: true }; });
    }).then(function (r) { return r; }, mapErro);
  }

  // ---------- extras do doc 07 (constância, caderno): LOCAL até as regras permitirem ----------
  function chaveLocal(uid) { return config.prefixoLocal + uid; }
  function carregarExtras(uid) {
    var raw = null;
    try { raw = JSON.parse(global.localStorage.getItem(chaveLocal(uid)) || 'null'); } catch (e) { raw = null; }
    raw = raw || {};
    return { constancia: GR.normalizarConstancia(raw.constancia), revisao: GR.normalizarRevisao(raw.revisao) };
  }
  function salvarExtras(uid, extras) {
    try { global.localStorage.setItem(chaveLocal(uid), JSON.stringify(extras)); return true; } catch (e) { return false; }
  }
  /** Chame ao fim de cada sessão (Awozito, nível ou revisão) com o retorno de GameRules.corrigir().
   *  Atualiza constância (perguntas apresentadas) e caderno (erros e acertos). Síncrona. */
  function registrarSessaoExtras(uid, correcao, hoje) {
    if (!pronto() || !uid || !correcao) return null;
    hoje = hoje || GR.hojeSP();
    var x = carregarExtras(uid);
    var est = GR.registrarEstudo(x.constancia, correcao.apresentadas, hoje);
    x.constancia = est.constancia;
    x.revisao = GR.aplicarSessaoRevisao(x.revisao, correcao.itens, hoje);
    salvarExtras(uid, x);
    return { constancia: GR.statusConstancia(x.constancia, hoje), contouHoje: est.contouHoje,
             recomecou: est.recomecou, itensNoCaderno: Object.keys(x.revisao).length, extras: x };
  }

  global.DB = {
    init: init, config: config,
    // progresso e ranking
    carregarProgresso: carregarProgresso, registrarPartida: registrarPartida, salvarProgresso: salvarProgresso,
    atualizarRanking: atualizarRanking, listarRanking: listarRanking, observarRanking: observarRanking,
    // perfil
    editarPerfil: editarPerfil,
    // admin
    listarUsuarios: listarUsuarios, listarPendentes: listarPendentes,
    aprovar: aprovar, recusar: recusar, excluir: excluir,
    // extras locais
    carregarExtras: carregarExtras, salvarExtras: salvarExtras, registrarSessaoExtras: registrarSessaoExtras
  };
})(typeof window !== 'undefined' ? window : this);
