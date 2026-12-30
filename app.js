/* =============================================================================
 * Ifáorí v2 - app.js (agente 5, Front-end)
 * Script comum (sem type="module"). Depende de: firebase compat 9.23.0, i18n.js (t, I18N, LANG),
 * game-rules.js (GameRules), auth.js (Auth), db.js (DB).
 *
 * Padrão: um estado único (S), uma função de renderização por tela e UM ouvinte de clique/envio
 * no document (delegação por data-act / data-form). Nenhum onclick inline. Para conferir que todo
 * botão tem ação: window.__IFA.acoesFaltando() devolve [] quando está tudo ligado.
 * ========================================================================== */
(function () {
  'use strict';

  /* ------------------------------------------------------------------ configuração */
  // A apiKey web do Firebase é pública por design (a proteção está em firestore.rules).
  // Projeto Firebase quiz-ifa-2026 (valores públicos; a proteção real está em firestore.rules).
  var FIREBASE_CONFIG = {
    apiKey: 'AIzaSyBhbkqLgIyOZTi7yiiNRcASsthieID2UA8',
    authDomain: 'quiz-ifa-2026.firebaseapp.com',
    projectId: 'quiz-ifa-2026',
    storageBucket: 'quiz-ifa-2026.firebasestorage.app',
    messagingSenderId: '790988599927',
    appId: '1:790988599927:web:a10ff219dbf81e13e04c72'
  };

  var CAMINHOS_QUESTOES = ['data/questoes.json', '../data/questoes.json', 'questoes.json'];
  // Níveis pós-Awozito: timer GERAL regressivo = perguntas x 30 s (50 -> 25 min ... 200 -> 100 min).
  var NIVEL_SEG_POR_PERGUNTA = 30;
  var DELAY_ACERTO = 650, DELAY_ERRO = 3800;
  var NIVEL_TITULO = { init: 'iniciante', medio: 'intermediario', avancado: 'avancado', sabio: 'sabio' };
  var NIVEL_ROTULO = { init: 'iniciante', medio: 'intermediario', avancado: 'avancado', sabio: 'sabio' };
  var LOCALES = { pt: 'pt-BR', es: 'es-CU', en: 'en-US' };
  var VIEWS_AUTENTICACAO = ['boot', 'login', 'cadastro', 'esqueci', 'noprofile', 'espera', 'recusado', 'config', 'erro'];
  var CIRC = 2 * Math.PI * 32;

  var GR = window.GameRules;

  /* ------------------------------------------------------------------ estado */
  var S = {
    lang: 'pt', view: 'boot', auth: null, uid: null, perfil: null, isAdmin: false,
    prog: null, extras: { constancia: null, revisao: {} }, dados: null, dadosPromise: null,
    play: null, res: null, rank: { estado: 'idle', linhas: [], erro: '' },
    admin: { aba: 'pending', estado: 'idle', lista: [], erro: '' },
    erroTela: '', carregandoToken: 0, timer: null, pendentes: 0, estudoOdu: null
  };

  /* ------------------------------------------------------------------ utilidades */
  function $(sel, raiz) { return (raiz || document).querySelector(sel); }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function fmt(txt, vars) {
    return String(txt).replace(/\{(\w+)\}/g, function (m, k) { return vars && vars[k] != null ? vars[k] : m; });
  }
  function tt(chave, vars) { return fmt(window.t(chave), vars); }
  function erroTxt(codigo) {
    var r = window.t(codigo);
    return r === codigo ? window.t('erros.generico') : r;
  }
  function mmss(seg) {
    seg = Math.max(0, Math.round(seg));
    var h = Math.floor(seg / 3600), m = Math.floor((seg % 3600) / 60), s = seg % 60;
    var ss = (s < 10 ? '0' : '') + s;
    return h > 0 ? h + ':' + (m < 10 ? '0' : '') + m + ':' + ss : m + ':' + ss;
  }
  function guardar(chave, v) { try { window.localStorage.setItem(chave, v); } catch (e) { /* sem storage: segue */ } }
  function ler(chave) { try { return window.localStorage.getItem(chave); } catch (e) { return null; } }
  function titulo1(txt) {
    return String(txt).toLowerCase().replace(/(^|\s)(\S)/g, function (m, a, b) { return a + b.toUpperCase(); });
  }
  // Rótulo de exibição da etapa (briefing: "BABA EJIOGBE", "BABA OYEKU"). O JSON de questões
  // permanece literal (campo codigoBaba intacto, conteúdo sagrado); só a tela usa este mapa.
  var ROTULO_ETAPA = { 0: 'BABA EJIOGBE', 1: 'BABA OYEKU' };
  function codigoBaba(i) {
    if (ROTULO_ETAPA[i]) return ROTULO_ETAPA[i];
    var o = S.dados && S.dados.odus && S.dados.odus[i];
    return o ? o.codigoBaba : 'BABA';
  }
  function nomeBaba(i) {
    var o = S.dados && S.dados.odus && S.dados.odus[i];
    return o || ROTULO_ETAPA[i] ? titulo1(codigoBaba(i)) : 'Baba ' + (i + 1);
  }

  /* ------------------------------------------------------------------ dados (questoes.json)
   * Escolha: fetch RELATIVO de data/questoes.json (com 2 caminhos de reserva), em vez de embutir.
   * Motivo: fonte única (o agente 9 é dono do JSON; embutir criaria uma cópia que diverge de
   * conteúdo sagrado) e 40 KB é leve. Se falhar, a tela mostra erro com "Tentar novamente". */
  function carregarDados() {
    if (S.dados) return Promise.resolve(S.dados);
    if (S.dadosPromise) return S.dadosPromise;
    var i = 0;
    function tentar() {
      if (i >= CAMINHOS_QUESTOES.length) return Promise.reject(new Error('questoes'));
      var url = CAMINHOS_QUESTOES[i++];
      return window.fetch(url, { cache: 'no-cache' }).then(function (r) {
        if (!r.ok) throw new Error('http');
        return r.json();
      }).then(function (j) {
        if (!j || !j.questoes || !j.odus) throw new Error('formato');
        return j;
      }).catch(tentar);
    }
    S.dadosPromise = tentar().then(function (j) { S.dados = j; return j; }, function (e) { S.dadosPromise = null; throw e; });
    return S.dadosPromise;
  }

  /* ------------------------------------------------------------------ idioma */
  function aplicarIdioma(lang) {
    if (!window.I18N[lang]) lang = 'pt';
    S.lang = lang; window.LANG = lang;
    document.documentElement.lang = LOCALES[lang];
    document.title = window.t('app.nome') + ' - ' + window.t('app.subtitulo');
    guardar('ifaori.lang', lang);
  }
  var BANDEIRAS = {
    pt: '<svg viewBox="0 0 28 20" aria-hidden="true" focusable="false"><rect width="28" height="20" fill="#009c3b"/><path d="M14 2.2 25.5 10 14 17.8 2.5 10z" fill="#ffdf00"/><circle cx="14" cy="10" r="4.2" fill="#002776"/><path d="M10 9.2q4-1.3 8 1.1" stroke="#fff" stroke-width=".7" fill="none"/></svg>',
    es: '<svg viewBox="0 0 28 20" aria-hidden="true" focusable="false"><rect width="28" height="20" fill="#fff"/><g fill="#002a8f"><rect width="28" height="4"/><rect y="8" width="28" height="4"/><rect y="16" width="28" height="4"/></g><path d="M0 0 12.5 10 0 20z" fill="#cf142b"/><path d="m4.4 6.8.9 2.7h2.8l-2.3 1.7.9 2.7-2.3-1.7-2.3 1.7.9-2.7L.7 9.5h2.8z" fill="#fff"/></svg>',
    en: '<svg viewBox="0 0 28 20" aria-hidden="true" focusable="false"><rect width="28" height="20" fill="#fff"/><g fill="#b22234"><rect width="28" height="1.55"/><rect y="3.1" width="28" height="1.55"/><rect y="6.2" width="28" height="1.55"/><rect y="9.3" width="28" height="1.55"/><rect y="12.4" width="28" height="1.55"/><rect y="15.5" width="28" height="1.55"/><rect y="18.6" width="28" height="1.4"/></g><rect width="12" height="10.8" fill="#3c3b6e"/><g fill="#fff"><circle cx="2" cy="2" r=".7"/><circle cx="5" cy="2" r=".7"/><circle cx="8" cy="2" r=".7"/><circle cx="10.5" cy="2" r=".7"/><circle cx="3.5" cy="5" r=".7"/><circle cx="6.5" cy="5" r=".7"/><circle cx="9.5" cy="5" r=".7"/><circle cx="2" cy="8" r=".7"/><circle cx="5" cy="8" r=".7"/><circle cx="8" cy="8" r=".7"/><circle cx="10.5" cy="8" r=".7"/></g></svg>'
  };
  var NOMES_IDIOMA = { pt: 'Português (Brasil)', es: 'Español (Cuba)', en: 'English (US)' };

  /* ------------------------------------------------------------------ navegação / renderização */
  // Awozito: só Babalawo (e o admin). Quem ainda não tem grau não fica bloqueado.
  function podeAwozito() {
    var g = S.perfil && S.perfil.grau;
    return g === 'babalawo' || !!S.isAdmin;  // so Babalawo (e admin): sem grau tambem fica de fora
  }
  function go(view) {
    if (view === 'lobby' && S.auth && S.auth.status === 'approved' && S.perfil && !podeAwozito()) view = 'tradicao';
    S.view = view;
    render(true);
  }
  function render(mudouTela) {
    renderTopo();
    renderNav();
    renderMain(mudouTela);
  }
  function chamaHtml() {
    var st = GR.statusConstancia(S.extras && S.extras.constancia, GR.hojeSP());
    if (!st.atual) return '';
    var cor = st.estudouHoje ? '#f5c518' : '#9fb8ad';
    return '<span class="chama" role="img" aria-label="' + esc(tt('gam.diasSeguidos', { n: st.atual })) + '" title="' + esc(tt('gam.diasSeguidos', { n: st.atual })) + '" style="display:inline-flex;align-items:center;gap:.25rem;font-weight:700;color:' + cor + '">' +
      '<svg width="20" height="24" viewBox="0 0 20 24" aria-hidden="true"><path d="M10 1c1 4 6 6 6 12a6 6 0 0 1-12 0c0-3 2-4 2-7 2 1 3 2 3 4 1-3 1-6 1-9z" fill="' + cor + '"/></svg>' + st.atual + '</span>';
  }
  function renderTopo() {
    var topo = $('#topo');
    var jogando = S.view === 'quiz' || S.view === 'tradquiz';
    topo.hidden = jogando;
    if (jogando) return;
    var bs = ['pt', 'es', 'en'].map(function (l) {
      return '<button type="button" class="bandeira" data-act="idioma" data-lang="' + l + '" aria-label="' + esc(NOMES_IDIOMA[l]) +
        '" aria-pressed="' + (S.lang === l) + '" title="' + esc(NOMES_IDIOMA[l]) + '">' + BANDEIRAS[l] + '</button>';
    }).join('');
    topo.innerHTML = '<div class="topo-in"><div class="marca-lin" style="display:flex;align-items:center;gap:.65rem;min-width:0"><img src="icon-192.png" alt="" width="44" height="44" style="border-radius:10px;flex:none"><div class="marca"><span class="marca-nome">' + esc(window.t('app.nome')) +
      '</span><span class="marca-sub">' + esc(window.t('app.subtitulo')) + '</span></div></div>' +
      '<div style="display:flex;align-items:center;gap:.6rem;flex:none">' + chamaHtml() +
      '<div class="idiomas" role="group" aria-label="' + esc(window.t('app.idioma')) + '">' + bs + '</div></div></div>';
    $('#pular').textContent = window.t('app.pular');
  }
  var VIEWS_COM_NAV = ['lobby', 'tradicao', 'tradres', 'ranking', 'perfil', 'admin', 'resultado', 'estudo'];
  function renderNav() {
    var nav = $('#nav');
    var mostrar = VIEWS_COM_NAV.indexOf(S.view) >= 0 && S.auth && S.auth.status === 'approved';
    nav.hidden = !mostrar;
    document.body.classList.toggle('com-nav', mostrar);
    if (!mostrar) return;
    var itens = [['tradicao', 'mel.navTradicao'], ['ranking', 'nav.ranking'], ['perfil', 'nav.perfil']];
    if (podeAwozito()) itens.unshift(['lobby', 'mel.navAwozito']);
    if (S.isAdmin) itens.push(['admin', 'nav.admin']);
    var atual = (S.view === 'resultado' || S.view === 'estudo') ? 'lobby' : S.view === 'tradres' ? 'tradicao' : S.view;
    nav.setAttribute('aria-label', window.t('nav.principal'));
    nav.innerHTML = itens.map(function (it) {
      var badge = it[0] === 'admin' && S.pendentes > 0 ? ' <span class="badge" aria-label="' + esc(tt('mel.pendentesAviso', { n: S.pendentes })) + '">' + S.pendentes + '</span>' : '';
      return '<button type="button" class="nav-item" data-act="ir" data-to="' + it[0] + '"' +
        (atual === it[0] ? ' aria-current="page"' : '') + '>' + esc(window.t(it[1])) + badge + '</button>';
    }).join('');
  }

  var VIEWS = {};
  function renderMain(mudouTela) {
    var main = $('#principal');
    var campos = {};
    if (!mudouTela) { // troca de idioma: mantém o que a pessoa já digitou
      [].forEach.call(main.querySelectorAll('input[id]'), function (i) { campos[i.id] = i.value; });
    }
    var fn = VIEWS[S.view] || VIEWS.boot;
    main.innerHTML = fn();
    main.className = 'tela tela-' + S.view;
    Object.keys(campos).forEach(function (id) { var el = document.getElementById(id); if (el) el.value = campos[id]; });
    if (mudouTela) {
      window.scrollTo(0, 0);
      try { main.focus({ preventScroll: true }); } catch (e) { /* ok */ }
    }
    if (S.view === 'tradicao' && mudouTela) window.Tradicao.entrar();
    if (S.view === 'ranking' && mudouTela) { carregarRanking(); window.Tradicao.carregarRank(); }
    if (S.view === 'admin' && mudouTela) { carregarAdmin(); window.Tradicao.carregarAdminInfo(); }
  }

  /* ------------------------------------------------------------------ componentes */
  function campo(id, rotulo, tipo, o) {
    o = o || {};
    var ajudaId = o.ajuda ? ' aria-describedby="' + id + '-aj"' : '';
    var entrada = '<input id="' + id + '" name="' + id + '" type="' + tipo + '"' +
      (o.auto ? ' autocomplete="' + o.auto + '"' : '') + (o.max ? ' maxlength="' + o.max + '"' : '') +
      (o.valor ? ' value="' + esc(o.valor) + '"' : '') + (o.ph ? ' placeholder="' + esc(o.ph) + '"' : '') + (o.req === false ? '' : ' required') + ajudaId +
      (tipo === 'email' ? ' inputmode="email" autocapitalize="none" spellcheck="false"' : '') + '>';
    return '<div class="campo"><label for="' + id + '">' + esc(rotulo) + '</label>' + entrada +
      (o.ajuda ? '<p class="ajuda" id="' + id + '-aj">' + esc(o.ajuda) + '</p>' : '') + '</div>';
  }
  function rotuloGrau(g) { return (GR.GRAUS && GR.GRAUS[g]) || ''; }
  function campoGrau(id, valor, obrigatorio) {
    var op = '<option value=""' + (valor ? '' : ' selected') + '>' + esc(window.t('mel.grauEscolha')) + '</option>';
    ['awofakan', 'apetebi', 'obaoriate', 'babalawo'].forEach(function (g) {
      op += '<option value="' + g + '"' + (valor === g ? ' selected' : '') + '>' + esc(rotuloGrau(g)) + '</option>';
    });
    return '<div class="campo"><label for="' + id + '">' + esc(window.t('mel.grau')) + '</label><select id="' + id + '" name="' + id + '"' + (obrigatorio ? ' required' : '') + ' aria-describedby="' + id + '-aj">' + op + '</select>' +
      '<p class="ajuda" id="' + id + '-aj">' + esc(window.t('mel.grauAjuda')) + '</p></div>';
  }
  function campoSenha(id, rotulo, auto, ajuda) {
    return '<div class="campo"><label for="' + id + '">' + esc(rotulo) + '</label><div class="senha-linha">' +
      '<input id="' + id + '" name="' + id + '" type="password" autocomplete="' + auto + '" required' + (ajuda ? ' aria-describedby="' + id + '-aj"' : '') + '>' +
      '<button type="button" class="btn btn-sec btn-peq" data-act="verSenha" data-alvo="' + id + '" aria-pressed="false">' + esc(window.t('login.mostrarSenha')) + '</button></div>' +
      (ajuda ? '<p class="ajuda" id="' + id + '-aj">' + esc(ajuda) + '</p>' : '') + '</div>';
  }
  function erroBox() { return '<p class="erro" id="erro-form" role="alert" hidden></p>'; }
  function linkBtn(rotulo, para) {
    return '<button type="button" class="link" data-act="ir" data-to="' + para + '">' + esc(rotulo) + '</button>';
  }

  /* ------------------------------------------------------------------ telas de acesso */
  VIEWS.boot = function () {
    return '<div class="carregando" role="status"><span class="spinner" aria-hidden="true"></span>' + esc(window.t('app.carregando')) + '</div>';
  };
  VIEWS.config = function () {
    return '<h1>' + esc(window.t('app.configPendente')) + '</h1><p>' + esc(window.t('app.configPendenteTexto')) + '</p>';
  };
  VIEWS.erro = function () {
    return '<h1>' + esc(window.t('erros.generico')) + '</h1><p>' + esc(S.erroTela || '') + '</p>' +
      '<button type="button" class="btn btn-pri" data-act="recarregar">' + esc(window.t('app.tentarNovamente')) + '</button>';
  };
  VIEWS.login = function () {
    return '<h1>' + esc(window.t('login.titulo')) + '</h1>' +
      '<form data-form="login" novalidate>' +
      campo('email', window.t('login.email'), 'email', { auto: 'email' }) +
      campoSenha('senha', window.t('login.senha'), 'current-password') + erroBox() +
      '<button type="submit" class="btn btn-pri btn-bloco">' + esc(window.t('login.entrar')) + '</button></form>' +
      '<div class="links">' + linkBtn(window.t('login.esqueci'), 'esqueci') + '</div>' +
      '<p class="rodape-form">' + esc(window.t('login.semConta')) + ' ' + linkBtn(window.t('login.criarConta'), 'cadastro') + '</p>';
  };
  VIEWS.cadastro = function () {
    return '<h1>' + esc(window.t('cadastro.titulo')) + '</h1>' +
      '<form data-form="cadastro" novalidate>' +
      campo('nome', window.t('cadastro.nome'), 'text', { auto: 'name', max: 40, ajuda: window.t('mel.nomeRanking'), ph: window.t('mel.nomeExemplo') }) +
      campoGrau('grau', '', true) +
      campo('odu', window.t('cadastro.odu'), 'text', { max: 40, req: false, ajuda: window.t('cadastro.oduAjuda') }) +
      campo('whatsapp', window.t('mel.whats'), 'tel', { auto: 'tel', max: 20, req: false, ph: '(16) 99999-9999', ajuda: window.t('mel.whatsAjuda') }) +
      campo('email', window.t('cadastro.email'), 'email', { auto: 'email', ajuda: window.t('mel.emailReal') }) +
      campoSenha('senha', window.t('cadastro.senha'), 'new-password', window.t('cadastro.senhaAjuda8')) +
      campoSenha('senha2', window.t('cadastro.confirmarSenha'), 'new-password') + erroBox() +
      '<p class="apoio">' + esc(window.t('mel.aprovacao')) + '</p><button type="submit" class="btn btn-pri btn-bloco">' + esc(window.t('cadastro.criar')) + '</button></form>' +
      '<p class="rodape-form">' + esc(window.t('cadastro.jaTem')) + ' ' + linkBtn(window.t('login.entrar'), 'login') + '</p>';
  };
  VIEWS.esqueci = function () {
    return '<h1>' + esc(window.t('esqueci.titulo')) + '</h1><p>' + esc(window.t('esqueci.instrucao')) + '</p>' +
      '<form data-form="esqueci" novalidate>' + campo('email', window.t('login.email'), 'email', { auto: 'email' }) + erroBox() +
      '<p class="ok" id="ok-form" role="status" hidden></p>' +
      '<button type="submit" class="btn btn-pri btn-bloco">' + esc(window.t('esqueci.enviar')) + '</button></form>' +
      '<div class="links">' + linkBtn(window.t('esqueci.voltarLogin'), 'login') + '</div>';
  };
  VIEWS.noprofile = function () {
    return '<h1>' + esc(window.t('cadastro.completarTitulo')) + '</h1><p>' + esc(window.t('cadastro.completarTexto')) + '</p>' +
      '<form data-form="completar" novalidate>' +
      campo('nome', window.t('cadastro.nome'), 'text', { auto: 'name', max: 40, ajuda: window.t('cadastro.nomeAjuda') }) +
      campoGrau('grau', '', true) +
      campo('odu', window.t('cadastro.odu'), 'text', { max: 40, req: false, ajuda: window.t('cadastro.oduAjuda') }) +
      campo('whatsapp', window.t('mel.whats'), 'tel', { auto: 'tel', max: 20, req: false, ph: '(16) 99999-9999', ajuda: window.t('mel.whatsAjuda') }) + erroBox() +
      '<button type="submit" class="btn btn-pri btn-bloco">' + esc(window.t('cadastro.completar')) + '</button></form>' +
      '<div class="links"><button type="button" class="link" data-act="sairConta">' + esc(window.t('perfil.sair')) + '</button></div>';
  };
  VIEWS.espera = function () {
    return '<h1>' + esc(window.t('espera.titulo')) + '</h1><p class="lead">' + esc(window.t('espera.texto')) + '</p><p class="apoio">' +
      esc(window.t('espera.dica')) + '</p>' +
      '<button type="button" class="btn btn-pri btn-bloco" data-act="verificar">' + esc(window.t('espera.verificar')) + '</button>' +
      '<button type="button" class="btn btn-sec btn-bloco" data-act="avisarAdmin">' + esc(window.t('mel.avisarAdmin')) + '</button><p class="apoio">' + esc(window.t('mel.avisarAjuda')) + '</p>' +
      '<div class="links"><button type="button" class="link" data-act="sairConta">' + esc(window.t('perfil.sair')) + '</button></div>';
  };
  VIEWS.recusado = function () {
    return '<h1>' + esc(window.t('espera.recusadoTitulo')) + '</h1><p class="lead">' + esc(window.t('espera.recusadoTexto')) + '</p>' +
      '<button type="button" class="btn btn-sec btn-bloco" data-act="sairConta">' + esc(window.t('perfil.sair')) + '</button>';
  };

  /* ------------------------------------------------------------------ lobby */
  function progAtual() { return GR.normalizarProgresso(S.prog); }
  function concluidas(p) { return p.awoEtapasConcluidas; }
  function estadoEtapa(p, i) {
    if (concluidas(p).indexOf(i) >= 0) return 'concluida';
    if (i === 0 || concluidas(p).indexOf(i - 1) >= 0) return 'disponivel';
    return 'bloqueada';
  }
  function proximaEtapa(p) {
    for (var i = 0; i < 16; i++) if (concluidas(p).indexOf(i) < 0) return i;
    return -1;
  }
  function nivelEstado(p, k) {
    if (concluidas(p).length < 16) return 'bloqueado';
    var idx = GR.CHAVES_NIVEL.indexOf(k);
    if (idx > 0 && p.titulos.indexOf(NIVEL_TITULO[GR.CHAVES_NIVEL[idx - 1]]) < 0) return 'bloqueado';
    return 'disponivel';
  }
  function rotuloTitulo(id) { return window.t('titulos.' + id); }
  function tituloDoProg(p) { return GR.calcularTitulo(p); }

  VIEWS.lobby = function () {
    var p = progAtual();
    var prox = proximaEtapa(p), tit = tituloDoProg(p);
    var h = '';
    if (S.isAdmin && S.pendentes > 0) {
      h += '<section class="aviso-adm" role="status"><p>' + esc(tt('mel.pendentesAviso', { n: S.pendentes })) + '</p><button type="button" class="btn btn-pri btn-peq" data-act="ir" data-to="admin">' + esc(window.t('mel.pendentesVer')) + '</button></section>';
    }
    // Coisa memorável: o nome do próximo ODÚ como inscrição.
    if (prox >= 0) {
      h += '<section class="hero" aria-labelledby="hero-t"><p class="hero-n" id="hero-t">' + esc(tt('lobby.etapaProgresso', { n: prox + 1 })) + '</p>' +
        '<p class="hero-odu" lang="pt">' + esc(codigoBaba(prox)) + '</p>' +
        '<button type="button" class="btn btn-pri btn-bloco" data-act="etapa" data-i="' + prox + '">' +
        esc(window.t(concluidas(p).length ? 'lobby.continuar' : 'lobby.comecar')) + '</button></section>';
    } else {
      h += '<section class="hero"><p class="hero-n">' + esc(window.t('lobby.todasConcluidas')) + '</p><p class="hero-odu">AWOZITO</p><p class="apoio">' + esc(window.t('lobby.awozitoCompleto')) + '</p></section>';
    }
    h += '<dl class="resumo"><div><dt>' + esc(window.t('lobby.tituloAtual')) + '</dt><dd>' + esc(tit ? rotuloTitulo(tit) : window.t('lobby.semTitulo')) + '</dd></div>' + constanciaHtml() + '</dl>';

    h += '<section aria-labelledby="awo-t"><h2 id="awo-t">' + esc(window.t('lobby.awozito')) + '</h2><p class="apoio">' + esc(window.t('lobby.awozitoDesc')) + '</p><div class="grade" role="group" aria-label="' + esc(window.t('lobby.awozito')) + '">';
    for (var i = 0; i < 16; i++) {
      var st = estadoEtapa(p, i);
      var cod = codigoBaba(i), partes = cod.split(' '), pre = partes.shift(), resto = partes.join(' ');
      var rot = st === 'concluida' ? window.t('lobby.etapaConcluida') : st === 'disponivel' ? window.t('lobby.etapaDisponivel') : window.t('lobby.etapaBloqueada');
      h += '<button type="button" class="celula" lang="pt" data-estado="' + st + '" data-act="etapa" data-i="' + i + '"' + (st === 'bloqueada' ? ' disabled' : '') +
        ' aria-label="' + esc(tt('lobby.etapaRotulo', { n: i + 1, odu: nomeBaba(i), estado: rot })) + '">' +
        '<span class="c-baba">' + esc(pre) + '</span><span class="c-odu">' + esc(resto) + '</span><span class="c-st">' + esc(rot) + '</span></button>';
    }
    h += '</div><p class="apoio dica">' + esc(window.t('lobby.dica')) + '</p></section>';

    h += '<section aria-labelledby="niv-t"><h2 id="niv-t">' + esc(window.t('lobby.niveis')) + '</h2><p class="apoio">' + esc(window.t('lobby.niveisDesc')) + '</p><ul class="niveis">';
    GR.CHAVES_NIVEL.forEach(function (k, idx) {
      var nv = GR.NIVEIS[k], est = nivelEstado(p, k);
      var conq = p.titulos.indexOf(nv.titulo) >= 0;
      var melhor = p.melhorPontuacao[k] || 0;
      var status;
      if (est === 'bloqueado') {
        status = concluidas(p).length < 16 ? window.t('lobby.niveisBloqueados') : tt('lobby.nivelBloqueadoSeq', { titulo: rotuloTitulo(NIVEL_TITULO[GR.CHAVES_NIVEL[idx - 1]]) });
      } else status = conq ? window.t('lobby.conquistado') : window.t('lobby.nivelDisponivel');
      h += '<li><button type="button" class="nivel" data-estado="' + (est === 'bloqueado' ? 'bloqueada' : conq ? 'concluida' : 'disponivel') + '" data-act="nivel" data-k="' + k + '"' + (est === 'bloqueado' ? ' disabled' : '') + '>' +
        '<span class="nivel-nome">' + esc(rotuloTitulo(NIVEL_ROTULO[k])) + '</span>' +
        '<span class="nivel-meta">' + esc(tt('lobby.metaNivel', { q: nv.perguntas, p: nv.pct })) + '. ' + esc(tt('lobby.metaTempo', { m: Math.round(nv.perguntas * NIVEL_SEG_POR_PERGUNTA / 60) })) + '</span>' +
        '<span class="nivel-st">' + esc(status) + (melhor ? ' ' + esc(tt('lobby.melhorNivel', { n: melhor, q: nv.perguntas })) : '') + '</span></button></li>';
    });
    h += '</ul></section>';

    h += '<section aria-labelledby="est-t"><h2 id="est-t">' + esc(window.t('mel.estudo')) + '</h2><p class="apoio">' + esc(window.t('mel.estudoDesc')) + '</p><button type="button" class="btn btn-sec" data-act="estudo">' + esc(window.t('mel.estudoTitulo')) + '</button></section>';
    var nCad = Object.keys(S.extras.revisao || {}).length;
    h += '<section aria-labelledby="cad-t"><h2 id="cad-t">' + esc(window.t('gam.caderno')) + '</h2>';
    if (nCad > 0) {
      h += '<p class="apoio">' + esc(tt('gam.cadernoQtd', { n: nCad })) + '</p><button type="button" class="btn btn-sec" data-act="revisar">' + esc(window.t('gam.revisar')) + '</button>';
    } else h += '<p class="apoio">' + esc(window.t('gam.cadernoVazio')) + '</p>';
    h += '</section>';
    return h;
  };
  VIEWS.tradicao = function () { return window.Tradicao.VIEWS.tradicao(); };
  VIEWS.tradquiz = function () { return window.Tradicao.VIEWS.tradquiz(); };
  VIEWS.tradres = function () { return window.Tradicao.VIEWS.tradres(); };
  VIEWS.estudo = function () {
    var d = S.dados, h = '<h1>' + esc(window.t('mel.estudo')) + '</h1>';
    if (!d) return h + VIEWS.boot();
    var i = S.estudoOdu;
    if (i == null) {
      h += '<p class="apoio">' + esc(window.t('mel.estudoEscolha')) + '</p><div class="grade" role="group" aria-label="' + esc(window.t('mel.estudoEscolha')) + '">';
      for (var k = 0; k < 16; k++) {
        var partes = codigoBaba(k).split(' '), pre = partes.shift(), resto = partes.join(' ');
        h += '<button type="button" class="celula" lang="pt" data-estado="disponivel" data-act="estudoOdu" data-i="' + k + '"><span class="c-baba">' + esc(pre) + '</span><span class="c-odu">' + esc(resto) + '</span><span class="c-st">' + esc(window.t('mel.estudoQtd')) + '</span></button>';
      }
      return h + '</div><div class="links">' + linkBtn(window.t('app.voltar'), 'lobby') + '</div>';
    }
    h += '<p class="hero-odu" lang="pt">' + esc(codigoBaba(i)) + '</p><ol class="estudo-lista">';
    d.questoes.filter(function (q) { return q.odu === i; }).forEach(function (q) {
      h += '<li lang="pt"><span class="estudo-cod">' + esc(q.codigo) + '</span> ' + esc(q.texto) + '</li>';
    });
    h += '</ol><div class="acoes"><button type="button" class="btn btn-pri btn-bloco" data-act="etapa" data-i="' + i + '"' + (estadoEtapa(progAtual(), i) === 'bloqueada' ? ' disabled' : '') + '>' + esc(window.t('mel.estudoJogar')) + '</button>' +
      '<button type="button" class="btn btn-sec btn-bloco" data-act="estudoLista">' + esc(window.t('mel.estudoVoltar')) + '</button></div>';
    return h;
  };
  function constanciaHtml() {
    var st = GR.statusConstancia(S.extras.constancia, GR.hojeSP());
    var txt;
    if (st.quebrada && st.melhor > 0) txt = tt('gam.quebrada', { n: st.melhor });
    else if (st.atual > 0) txt = tt('gam.diasSeguidos', { n: st.atual }) + (st.estudouHoje ? '. ' + window.t('gam.estudouHoje') : '');
    else txt = window.t('gam.comecar');
    return '<div><dt>' + esc(window.t('gam.constancia')) + '</dt><dd>' + esc(txt) + '</dd></div>';
  }

  /* ------------------------------------------------------------------ quiz */
  function iniciarSessao(sessao) {
    pararTimer();
    var agora = Date.now();
    S.play = {
      sessao: sessao, tipo: sessao.tipo, nivelChave: sessao.nivel || null, idx: 0, resp: [], t0: agora, locked: false, deadline: 0,
      deadlineGeral: sessao.tipo === 'nivel' ? agora + sessao.total * NIVEL_SEG_POR_PERGUNTA * 1000 : 0
    };
    S.res = null;
    go('quiz');
    mostrarPergunta();
  }
  function cabecalhoQuiz(p) {
    var s = p.sessao;
    if (s.tipo === 'awozito') return tt('quiz.etapa', { n: s.etapa + 1, odu: nomeBaba(s.etapa) });
    if (s.tipo === 'nivel') return tt('quiz.nivel', { nome: rotuloTitulo(NIVEL_TITULO[nivelDaSessao(s)]) });
    return window.t('quiz.revisao');
  }
  function nivelDaSessao(s) { return s.nivel || 'init'; }

  VIEWS.quiz = function () {
    var p = S.play;
    if (!p) return '';
    var awo = p.tipo === 'awozito';
    var relogio = awo
      ? '<div class="anel" id="anel" role="img" aria-label=""><svg viewBox="0 0 72 72" aria-hidden="true" focusable="false"><circle class="anel-trilho" cx="36" cy="36" r="32"/><circle class="anel-valor" id="anel-c" cx="36" cy="36" r="32" stroke-dasharray="' + CIRC.toFixed(2) + '" stroke-dashoffset="0"/></svg><span class="anel-n" id="anel-n">20</span></div>'
      : p.tipo === 'nivel' ? '<p class="geral" id="geral"><span>' + esc(window.t('quiz.tempoGeral')) + '</span> <b id="geral-n">0:00</b></p>' : '';
    return '<div class="quiz-topo"><button type="button" class="btn btn-sec btn-peq" data-act="sair">' + esc(window.t('quiz.sair')) + '</button>' +
      '<div class="quiz-tit"><h1 class="quiz-h" lang="pt">' + esc(cabecalhoQuiz(p)) + '</h1><p class="apoio" id="quiz-prog"></p></div></div>' +
      '<div class="barra" aria-hidden="true"><i id="barra-i"></i></div>' + relogio +
      '<p class="enunciado" id="quiz-enun"></p><p class="maxima" id="quiz-max" lang="pt"></p>' +
      '<div class="alts" id="alts" role="group" aria-label="' + esc(window.t('quiz.alternativas')) + '"></div>' +
      '<div class="certa-era" id="certa-era" hidden></div><p class="sr-only" id="quiz-live" role="status" aria-live="assertive"></p>';
  };

  function mostrarPergunta() {
    var p = S.play; if (!p || S.view !== 'quiz') return;
    var s = p.sessao, q = s.perguntas[p.idx];
    p.locked = false;
    $('#quiz-prog').textContent = tt('quiz.pergunta', { n: p.idx + 1, total: s.total });
    $('#barra-i').style.width = (p.idx / s.total * 100) + '%';
    $('#quiz-enun').textContent = window.t(p.tipo === 'awozito' ? 'quiz.enunciadoCodigo' : 'quiz.pergunta_enunciado');
    var mx = $('#quiz-max'); mx.textContent = q.texto; mx.classList.toggle('longa', q.texto.length > 110);
    $('#alts').innerHTML = q.alternativas.map(function (a, k) {
      return '<button type="button" class="alt" lang="pt" data-act="resp" data-k="' + k + '"><span class="alt-t">' + esc(a) + '</span><span class="alt-r"></span></button>';
    }).join('');
    $('#quiz-live').textContent = ''; $('#certa-era').hidden = true; $('#certa-era').innerHTML = '';
    if (p.tipo === 'awozito') { p.deadline = Date.now() + s.segundosPorPergunta * 1000; atualizarRelogio(); }
    else if (p.tipo === 'nivel') atualizarRelogio();
    if (p.pausadoEm) p.pausadoEm = Date.now(); // nova pergunta com o modal aberto: o relógio só corre depois
    iniciarTimer();
  }
  function iniciarTimer() { pararTimer(); S.timer = setInterval(tick, 100); }
  function pararTimer() { if (S.timer) { clearInterval(S.timer); S.timer = null; } }
  function tick() {
    var p = S.play;
    if (!p || S.view !== 'quiz') { pararTimer(); return; }
    if (p.locked || p.pausadoEm) return; // pausado: modal Sair aberto
    atualizarRelogio();
    if (p.tipo === 'awozito' && p.deadline - Date.now() <= 0) acaoTempoAwozito();
    else if (p.tipo === 'nivel' && p.deadlineGeral - Date.now() <= 0) { p.locked = true; p.motivo = 'tempo'; concluir(); }
  }
  function atualizarRelogio() {
    var p = S.play;
    if (p.tipo === 'awozito') {
      var rest = Math.max(0, p.deadline - Date.now()), seg = Math.ceil(rest / 1000);
      var frac = rest / (p.sessao.segundosPorPergunta * 1000);
      var c = $('#anel-c'), n = $('#anel-n'), box = $('#anel');
      if (!c) return;
      c.style.strokeDashoffset = (CIRC * (1 - frac)).toFixed(2);
      if (n.textContent !== String(seg)) { n.textContent = seg; box.setAttribute('aria-label', tt('quiz.tempoRestante', { s: seg })); }
      box.classList.toggle('perigo', seg <= p.sessao.alertaSegundos);
    } else if (p.tipo === 'nivel') {
      var r = Math.max(0, p.deadlineGeral - Date.now()), el = $('#geral-n');
      if (!el) return;
      el.textContent = mmss(Math.ceil(r / 1000));
      $('#geral').classList.toggle('perigo', r < 60000);
    }
  }
  function marcarResposta(k) {
    var p = S.play, q = p.sessao.perguntas[p.idx];
    var botoes = $('#alts').children;
    [].forEach.call(botoes, function (b) { b.disabled = true; });
    var ok = k === q.correta, live;
    if (k !== null) {
      botoes[k].classList.add(ok ? 'acerto' : 'erro');
      botoes[k].querySelector('.alt-r').textContent = window.t(ok ? 'quiz.correto' : 'quiz.incorreto');
    }
    if (!ok) {
      botoes[q.correta].classList.add('acerto');
      if (k === null) botoes[q.correta].querySelector('.alt-r').textContent = window.t('quiz.correto');
    }
    if (!ok) {
      var ce = $('#certa-era');
      ce.innerHTML = '<p class="certa-t">' + esc(window.t('mel.certaEra')) + '</p><p class="certa-cod" lang="pt">' + esc(q.alternativas[q.correta]) + '</p><p class="certa-max" lang="pt">' + esc(q.texto) + '</p>';
      ce.hidden = false;
    }
    live = k === null ? window.t('quiz.tempoEsgotou') : window.t(ok ? 'quiz.correto' : 'quiz.incorreto');
    if (!ok) live += '. ' + window.t('mel.certaEra') + ' ' + q.alternativas[q.correta];
    $('#quiz-live').textContent = live;
    if (k === null) {
      var enun = $('#quiz-enun'); enun.textContent = window.t('quiz.tempoEsgotou'); enun.classList.add('alerta');
    }
    return ok;
  }
  function responder(k) {
    var p = S.play; if (!p || p.locked || S.view !== 'quiz') return;
    p.locked = true;
    var ok = marcarResposta(k);
    p.resp[p.idx] = k;
    var falhaAwo = p.tipo === 'awozito' && !ok;
    setTimeout(function () { if (S.play === p) { falhaAwo ? concluir() : proxima(); } }, ok ? DELAY_ACERTO : DELAY_ERRO);
  }
  function acaoTempoAwozito() {
    var p = S.play; if (!p || p.locked) return;
    p.locked = true; p.motivo = 'tempo';
    marcarResposta(null);
    p.resp[p.idx] = null;
    setTimeout(function () { if (S.play === p) concluir(); }, DELAY_ERRO);
  }
  function proxima() {
    var p = S.play; if (!p) return;
    p.idx++;
    if (p.tipo === 'nivel' && p.deadlineGeral - Date.now() <= 0) { p.motivo = 'tempo'; concluir(); return; }
    if (p.idx >= p.sessao.total) { concluir(); return; }
    mostrarPergunta();
  }

  /* ------------------------------------------------------------------ resultado */
  // 9 faixas da v1 (PCT_RANGES): f1 = 99-100 ... f9 = 0-7. Textos em i18n.js (grupo msg).
  function faixa(pct) {
    if (pct >= 99) return 1; if (pct >= 93) return 2; if (pct >= 82) return 3; if (pct >= 71) return 4;
    if (pct >= 51) return 5; if (pct >= 30) return 6; if (pct >= 17) return 7; if (pct >= 8) return 8; return 9;
  }

  function concluir() {
    var p = S.play; if (!p) return;
    pararTimer();
    fecharModal(); // se o tempo acabou com o modal Sair aberto, ele não fica por cima do resultado
    var c = GR.corrigir(p.sessao, p.resp);
    var tempo = Math.max(1, Math.round((Date.now() - p.t0) / 1000));
    var res = { tipo: p.tipo, sessao: p.sessao, c: c, tempo: tempo, motivo: p.motivo || null, salvo: 'idle', medalhasNovas: [], eventos: null, extrasFeito: false };
    if (p.tipo === 'awozito') {
      res.etapa = p.sessao.etapa;
      res.msgChave = c.aprovado ? 'msg.s' + (res.etapa + 1) + '_' + (1 + Math.floor(Math.random() * 3)) : 'msg.l' + (res.etapa + 1);
      res.msgVars = { odu: nomeBaba(res.etapa) };
    } else if (p.tipo === 'nivel') {
      res.nivel = p.nivelChave;
      res.msgChave = 'msg.f' + faixa(c.percentual); res.msgVars = {};
    }
    S.res = res; S.play = null;
    go('resultado');
    salvarResultado(res);
  }
  function salvarResultado(res) {
    // constância e caderno: local, uma vez só, independe do servidor
    if (!res.extrasFeito) {
      res.extrasFeito = true;
      try {
        var x = window.DB.registrarSessaoExtras(S.uid, res.c);
        if (x && x.extras) S.extras = x.extras;
        res.seq = x;
      } catch (e) { /* extras são opcionais */ }
    }
    if (res.tipo === 'revisao') { res.salvo = 'ok'; if (S.view === 'resultado') renderMain(false); return; }
    var pay = res.tipo === 'awozito'
      ? { tipo: 'awozito', etapa: res.etapa, acertos: res.c.acertos, tempo: res.tempo }
      : { tipo: 'nivel', nivel: res.nivel, acertos: res.c.acertos, tempo: res.tempo };
    res.salvo = 'salvando';
    if (S.view === 'resultado') renderMain(false);
    window.DB.registrarPartida(S.uid, pay).then(function (r) {
      if (r && r.ok) {
        S.prog = r.progresso; res.eventos = r.eventos || {}; res.medalhasNovas = r.medalhasNovas || []; res.salvo = 'ok';
      } else { res.salvo = 'erro'; res.erroSalvar = r && r.erro; }
      if (S.res === res && S.view === 'resultado') renderMain(false);
    });
  }
  function medalhaNome(id) {
    if (id === 'awozito-completo') return window.t('gam.medalhaAwozito');
    var m = /^odu-(\d+)$/.exec(id);
    if (m) return tt('gam.medalhaOdu', { odu: nomeBaba(+m[1]) });
    m = /^titulo-(.+)$/.exec(id);
    if (m) return tt('gam.medalhaTitulo', { titulo: rotuloTitulo(m[1]) });
    return id;
  }

  VIEWS.resultado = function () {
    var r = S.res;
    if (!r) return VIEWS.boot();
    var c = r.c, ok = r.tipo === 'awozito' ? c.aprovado : r.tipo === 'nivel' ? c.aprovado : true;
    var h = '<section class="res ' + (ok ? 'res-ok' : 'res-falha') + '">';
    var titulo;
    if (r.tipo === 'awozito') titulo = ok ? window.t('resultado.etapaConcluida') : window.t('resultado.etapaFalhou');
    else if (r.tipo === 'nivel') titulo = ok ? window.t('resultado.nivelAprovadoTitulo') : window.t('resultado.reprovado');
    else titulo = window.t('resultado.revisaoTitulo');
    h += '<h1>' + esc(titulo) + '</h1>';
    if (r.tipo === 'awozito') h += '<p class="res-odu" lang="pt">' + esc(codigoBaba(r.etapa)) + '</p>';
    h += '<p class="res-num" aria-label="' + esc(tt('resultado.acertosDe', { a: c.acertos, t: c.total })) + '">' + c.acertos + '<span>/' + c.total + '</span></p>';
    if (r.tipo === 'nivel') {
      h += '<p class="res-sub">' + esc(window.t('resultado.percentual')) + ': ' + String(c.percentual).replace('.', S.lang === 'en' ? '.' : ',') + '%</p>';
      if (!ok) h += '<p class="res-sub">' + esc(tt('resultado.metaNaoAtingida', { p: GR.NIVEIS[r.nivel].pct, f: Math.floor(c.percentual) })) + '</p>';
    }
    if (r.motivo === 'tempo' && r.tipo === 'nivel') h += '<p class="res-sub">' + esc(window.t('resultado.tempoEsgotadoNivel')) + '</p>';
    if (r.msgChave) h += '<p class="res-msg">' + esc(tt(r.msgChave, r.msgVars)) + '</p>';
    if (r.tipo === 'awozito' && !ok) h += '<p class="apoio">' + esc(window.t('resultado.recomecar')) + '</p>';
    if (r.tipo === 'revisao') h += '<p class="res-msg">' + esc(window.t('resultado.revisaoTexto')) + '</p>';
    h += '<p class="apoio">' + esc(window.t('resultado.tempo')) + ': ' + mmss(r.tempo) + '</p>';
    if (r.eventos && r.eventos.tituloNovo) h += '<p class="selo">' + esc(tt('resultado.tituloConquistado', { titulo: rotuloTitulo(r.eventos.tituloNovo) })) + '</p>';
    if (r.eventos && r.eventos.recorde && r.tipo === 'nivel') h += '<p class="selo">' + esc(window.t('resultado.novoRecorde')) + '</p>';
    (r.medalhasNovas || []).forEach(function (id) { h += '<p class="selo">' + esc(tt('resultado.novaMedalha', { nome: medalhaNome(id) })) + '</p>'; });
    if (r.seq && r.seq.contouHoje) h += '<p class="selo">' + esc(tt('gam.diasSeguidos', { n: r.seq.constancia.atual })) + '</p>';
    if (r.salvo === 'salvando') h += '<p class="apoio" role="status">' + esc(window.t('resultado.salvando')) + '</p>';
    if (r.salvo === 'erro') h += '<p class="erro" role="alert">' + esc(window.t('resultado.erroSalvar')) + ' ' + esc(erroTxt(r.erroSalvar || 'erros.generico')) + '</p><button type="button" class="btn btn-sec" data-act="salvarDeNovo">' + esc(window.t('app.tentarNovamente')) + '</button>';
    h += '<div class="acoes">';
    if (r.tipo === 'awozito' && ok && r.etapa < 15) h += '<button type="button" class="btn btn-pri btn-bloco" data-act="etapa" data-i="' + (r.etapa + 1) + '">' + esc(window.t('resultado.proximaEtapa')) + '</button>';
    else if (r.tipo === 'awozito' && !ok) h += '<button type="button" class="btn btn-pri btn-bloco" data-act="etapa" data-i="' + r.etapa + '">' + esc(window.t('resultado.tentarDeNovo')) + '</button>';
    else if (r.tipo === 'nivel' && !ok) h += '<button type="button" class="btn btn-pri btn-bloco" data-act="nivel" data-k="' + r.nivel + '">' + esc(window.t('resultado.tentarDeNovo')) + '</button>';
    h += '<button type="button" class="btn ' + (ok && !(r.tipo === 'awozito' && r.etapa < 15) ? 'btn-pri' : 'btn-sec') + ' btn-bloco" data-act="ir" data-to="lobby">' + esc(window.t('resultado.voltarLobby')) + '</button>';
    if (r.tipo !== 'revisao') h += '<button type="button" class="btn btn-sec btn-bloco" data-act="ir" data-to="ranking">' + esc(window.t('resultado.verRanking')) + '</button>';
    h += '</div></section>';
    return h;
  };

  /* ------------------------------------------------------------------ ranking */
  function carregarRanking() {
    S.rank.estado = 'carregando'; renderMain(false);
    window.DB.listarRanking({ limite: 500 }).then(function (r) {
      if (r && r.ok) {
        // Ranking do Awozito: so Babalawo (ou o proprio admin). O grau vem no nome de exibicao "Nome — Grau — ODÚ".
        var rotBaba = (GR.GRAUS && GR.GRAUS.babalawo) || 'Babalawo';
        var so = (r.linhas || []).filter(function (l) { return l.uid === S.uid || String(l.nomeExibicao || '').split(' \u2014 ')[1] === rotBaba; });
        S.rank = { estado: 'ok', linhas: so, erro: '' };
      }
      else S.rank = { estado: 'erro', linhas: [], erro: erroTxt((r && r.erro) || 'erros.generico') };
      if (S.view === 'ranking') renderMain(false);
    });
  }
  function ultimaHtml(l) {
    if (!l.ultTotal) return '';
    var m = /^e(\d+)$/.exec(l.ultRotulo || ''), onde = m ? tt('quiz.etapa', { n: m[1], odu: nomeBaba(+m[1] - 1) }) : (NIVEL_ROTULO[l.ultRotulo] ? rotuloTitulo(NIVEL_ROTULO[l.ultRotulo]) : '');
    return '<span class="rank-u" lang="pt">' + esc(tt('mel.ultimaJogada', { a: l.ultAcertos, t: l.ultTotal })) + (onde ? ' \u2014 ' + esc(onde) : '') + '</span>';
  }
  VIEWS.ranking = function () {
    var h = '<h1>' + esc(window.t('ranking.titulo')) + '</h1>';
    var jogo = S.rankJogo || (podeAwozito() ? 'awo' : 'trad');
    h += '<div class="abas" role="group">' + [['awo', 'abaAwo'], ['trad', 'abaTrad']].filter(function (a) { return a[0] === 'trad' || podeAwozito(); }).map(function (a) {
      return '<button type="button" class="aba" data-act="rankJogo" data-jogo="' + a[0] + '" aria-pressed="' + (jogo === a[0]) + '">' + esc(window.Tradicao.L(a[1])) + '</button>';
    }).join('') + '</div>';
    if (jogo === 'trad') return h + window.Tradicao.rankView();
    if (S.rank.estado === 'carregando' || S.rank.estado === 'idle') return h + '<p class="carregando" role="status">' + esc(window.t('ranking.carregando')) + '</p>';
    if (S.rank.estado === 'erro') return h + '<p class="erro" role="alert">' + esc(window.t('ranking.erro')) + ' ' + esc(S.rank.erro) + '</p><button type="button" class="btn btn-sec" data-act="atualizarRanking">' + esc(window.t('ranking.atualizar')) + '</button>';
    if (!S.rank.linhas.length) return h + '<p>' + esc(window.t('ranking.vazio')) + '</p>';
    h += '<ol class="rank">';
    S.rank.linhas.forEach(function (l) {
      var eu = l.uid === S.uid;
      var det = l.titulo === 'nenhum' ? '' : l.titulo === 'awozito' ? tt('ranking.etapas', { n: l.etapas }) : tt('ranking.pontos', { n: l.pontuacao }) + (l.tempo ? ', ' + mmss(l.tempo) : '');
      h += '<li class="rank-l' + (eu ? ' eu' : '') + '"' + (eu ? ' aria-current="true"' : '') + '><span class="rank-p">' + esc(l.posicao) + '</span><span class="rank-n">' + esc(l.nomeExibicao) +
        (eu ? ' <b class="voce">' + esc(window.t('ranking.voce')) + '</b>' : '') + '</span><span class="rank-t">' + esc(l.titulo === 'nenhum' ? window.t('mel.semTituloRank') : rotuloTitulo(l.titulo)) + '</span><span class="rank-d">' + esc(det) + '</span>' + ultimaHtml(l) + '</li>';
    });
    return h + '</ol><button type="button" class="btn btn-sec" data-act="atualizarRanking">' + esc(window.t('ranking.atualizar')) + '</button>';
  };

  /* ------------------------------------------------------------------ perfil */
  VIEWS.perfil = function () {
    var p = progAtual(), per = S.perfil || {};
    var h = '<h1>' + esc(window.t('perfil.titulo')) + '</h1>' +
      '<form data-form="perfil" novalidate>' +
      campo('nome', window.t('perfil.nome'), 'text', { auto: 'name', max: 40, valor: per.nome }) +
      campo('odu', window.t('perfil.odu'), 'text', { max: 40, req: false, valor: per.odu }) +
      campo('whatsapp', window.t('mel.whats'), 'tel', { auto: 'tel', max: 20, req: false, valor: per.whatsapp, ajuda: window.t('mel.whatsAjuda') }) +
      (per.grau ? '<div class="campo"><label for="grau-ro">' + esc(window.t('mel.grau')) + '</label><input id="grau-ro" type="text" value="' + esc(rotuloGrau(per.grau)) + '" readonly><p class="ajuda">' + esc(window.t('mel.grauFixo')) + '</p></div>' : campoGrau('grau', '', false)) +
      '<div class="campo"><label for="email-ro">' + esc(window.t('perfil.email')) + '</label><input id="email-ro" type="email" value="' + esc(per.email || (S.auth && S.auth.user && S.auth.user.email) || '') + '" readonly></div>' +
      erroBox() + '<p class="ok" id="ok-form" role="status" hidden></p>' +
      '<button type="submit" class="btn btn-pri btn-bloco">' + esc(window.t('perfil.salvar')) + '</button></form>';
    h += '<section aria-labelledby="pf-t"><h2 id="pf-t">' + esc(window.t('perfil.titulos')) + '</h2><p>' +
      (p.titulos.length ? p.titulos.map(function (x) { return esc(rotuloTitulo(x)); }).join(', ') : esc(window.t('perfil.nenhum'))) + '</p>' +
      '<p class="apoio">' + esc(window.t('perfil.partidas')) + ': ' + p.partidas + '</p><h3>' + esc(window.t('perfil.melhores')) + '</h3><ul class="lista">';
    GR.CHAVES_NIVEL.forEach(function (k) {
      var v = p.melhorPontuacao[k];
      h += '<li>' + esc(v ? tt('perfil.melhorNivelLinha', { nivel: rotuloTitulo(NIVEL_ROTULO[k]), n: v }) + (p.melhorTempo[k] ? ', ' + mmss(p.melhorTempo[k]) : '') : rotuloTitulo(NIVEL_ROTULO[k]) + ': ' + window.t('perfil.semMelhor')) + '</li>';
    });
    h += '</ul></section><section aria-labelledby="md-t"><h2 id="md-t">' + esc(window.t('perfil.medalhas')) + '</h2><ul class="medalhas">';
    var ganhas = GR.medalhasConquistadas(p);
    GR.MEDALHAS_CATALOGO.forEach(function (id) {
      var tem = ganhas.indexOf(id) >= 0;
      h += '<li class="medalha" data-tem="' + tem + '" lang="' + (id.indexOf('odu-') === 0 ? 'pt' : S.lang) + '"><span>' + esc(medalhaNome(id)) + '</span><small>' + esc(window.t(tem ? 'perfil.conquistada' : 'perfil.naoConquistada')) + '</small></li>';
    });
    h += '</ul></section><button type="button" class="btn btn-sec btn-bloco" data-act="sairConta">' + esc(window.t('perfil.sair')) + '</button>';
    return h;
  };

  /* ------------------------------------------------------------------ admin */
  function contarPendentes() {
    if (!S.isAdmin || !window.DB.listarUsuarios) return;
    window.DB.listarUsuarios('pending').then(function (r) {
      S.pendentes = r && r.ok ? (r.usuarios || []).length : 0;
      if (S.view === 'lobby') renderMain(false);
      renderNav();
    }, function () { /* aviso é opcional */ });
  }
  function carregarAdmin() {
    if (!S.isAdmin) return;
    S.admin.estado = 'carregando'; renderMain(false);
    window.DB.listarUsuarios(S.admin.aba).then(function (r) {
      if (r && r.ok) S.admin = { aba: S.admin.aba, estado: 'ok', lista: r.usuarios, erro: '' };
      else S.admin = { aba: S.admin.aba, estado: 'erro', lista: [], erro: erroTxt((r && r.erro) || 'erros.generico') };
      if (S.view === 'admin') renderMain(false);
    });
  }
  function dataTxt(ts) {
    try { var d = ts && ts.toDate ? ts.toDate() : null; return d ? d.toLocaleDateString(LOCALES[S.lang]) : ''; } catch (e) { return ''; }
  }
  VIEWS.admin = function () {
    var h = '<h1>' + esc(window.t('admin.titulo')) + '</h1>';
    if (!S.isAdmin) return h + '<p class="erro" role="alert">' + esc(window.t('admin.semPermissao')) + '</p>';
    var abas = [['pending', 'admin.pendentes'], ['approved', 'admin.aprovados'], ['rejected', 'admin.recusados']];
    h += '<div class="abas" role="group">' + abas.map(function (a) {
      return '<button type="button" class="aba" data-act="abaAdmin" data-aba="' + a[0] + '" aria-pressed="' + (S.admin.aba === a[0]) + '">' + esc(window.t(a[1])) + '</button>';
    }).join('') + '</div>';
    if (S.admin.estado === 'carregando' || S.admin.estado === 'idle') return h + '<p class="carregando" role="status">' + esc(window.t('app.carregando')) + '</p>';
    if (S.admin.estado === 'erro') return h + '<p class="erro" role="alert">' + esc(S.admin.erro) + '</p>';
    if (!S.admin.lista.length) return h + '<p>' + esc(S.admin.aba === 'pending' ? window.t('admin.nenhumPendente') : window.t('admin.nenhumJogador')) + '</p>';
    h += '<ul class="usuarios">';
    S.admin.lista.forEach(function (u) {
      var nome = (u.nome || '?') + (u.grau ? ' \u2014 ' + rotuloGrau(u.grau) : '') + (u.odu ? ' \u2014 ' + u.odu : '');
      var diverge = u.nomeNorm && window.Auth.normalizarNome && window.Auth.normalizarNome(u.nome || '') !== u.nomeNorm;
      h += '<li class="usuario"><div><p class="u-nome">' + esc(nome) + '</p><p class="apoio">' + esc(u.email || '') + '</p>' +
        (u.whatsapp ? '<p class="apoio"><a href="https://wa.me/' + esc(u.whatsapp) + '" target="_blank" rel="noopener">WhatsApp: +' + esc(u.whatsapp) + '</a></p>' : '') +
        '<p class="apoio">' + esc(tt('admin.chaveNome', { chave: u.nomeNorm || '-' })) + '</p>' +
        (diverge ? '<p class="erro" role="alert">' + esc(window.t('admin.chaveDiverge')) + '</p>' : '') +
        (dataTxt(u.criadoEm) ? '<p class="apoio">' + esc(tt('admin.cadastradoEm', { data: dataTxt(u.criadoEm) })) + '</p>' : '') + '</div><div class="u-acoes">';
      var du = ' data-uid="' + esc(u.uid) + '" data-nome="' + esc(nome) + '"';
      if (S.admin.aba === 'pending') h += '<button type="button" class="btn btn-pri btn-peq" data-act="aprovar"' + du + '>' + esc(window.t('admin.aprovar')) + '</button><button type="button" class="btn btn-sec btn-peq" data-act="recusar"' + du + '>' + esc(window.t('admin.recusar')) + '</button>';
      if (S.admin.aba === 'rejected') h += '<button type="button" class="btn btn-pri btn-peq" data-act="aprovar"' + du + '>' + esc(window.t('admin.reaprovar')) + '</button>';
      if (S.admin.aba !== 'pending') h += '<button type="button" class="btn btn-perigo btn-peq" data-act="excluir"' + du + '>' + esc(window.t('admin.excluir')) + '</button>';
      h += '</div><div class="u-grau"><label>' + esc(window.t('mel.grau')) + ' <select data-grau-uid="' + esc(u.uid) + '">' +
        '<option value="">' + esc(window.t('mel.grauEscolha')) + '</option>' +
        ['awofakan', 'apetebi', 'obaoriate', 'babalawo'].map(function (g) { return '<option value="' + g + '"' + (u.grau === g ? ' selected' : '') + '>' + esc(rotuloGrau(g)) + '</option>'; }).join('') +
        '</select></label></div></li>';
    });
    return h + '</ul>';
  };
  var admin0 = VIEWS.admin;
  VIEWS.admin = function () { return admin0() + (S.isAdmin ? window.Tradicao.adminView() : ''); };

  /* ------------------------------------------------------------------ modal e aviso */
  var modalAnterior = null;
  function abrirModal(o) {
    modalAnterior = document.activeElement;
    var raiz = $('#modal-raiz');
    raiz.innerHTML = '<div class="modal-fundo" data-act="modalFundo"><div class="modal" role="alertdialog" aria-modal="true" aria-labelledby="m-t" aria-describedby="m-x">' +
      '<h2 id="m-t">' + esc(o.titulo) + '</h2><p id="m-x">' + esc(o.texto) + '</p><div class="modal-acoes">' +
      '<button type="button" class="btn btn-sec" data-act="modalCancelar">' + esc(o.cancelar) + '</button>' +
      '<button type="button" class="btn ' + (o.perigo ? 'btn-perigo' : 'btn-pri') + '" data-act="modalOk">' + esc(o.ok) + '</button></div></div></div>';
    S.modalOk = o.onOk;
    var primeiro = $('[data-act="modalCancelar"]', raiz); if (primeiro) primeiro.focus();
  }
  function retomarRelogio() {
    var p = S.play; if (!p || !p.pausadoEm) return;
    var d = Date.now() - p.pausadoEm; p.pausadoEm = 0;
    if (p.deadline) p.deadline += d; if (p.deadlineGeral) p.deadlineGeral += d; p.t0 += d;
  }
  function fecharModal() {
    retomarRelogio();
    $('#modal-raiz').innerHTML = ''; S.modalOk = null;
    if (modalAnterior && document.body.contains(modalAnterior)) { try { modalAnterior.focus(); } catch (e) { /* ok */ } }
    modalAnterior = null;
  }
  var avisoTimer = null;
  function aviso(txt) {
    var el = $('#aviso'); el.textContent = txt; el.classList.add('on');
    clearTimeout(avisoTimer); avisoTimer = setTimeout(function () { el.classList.remove('on'); }, 3500);
  }

  /* ------------------------------------------------------------------ ações (data-act) */
  var ACT = {
    ir: function (el) {
      var to = el.dataset.to;
      if (to === 'lobby' || to === 'tradicao' || to === 'ranking' || to === 'perfil' || to === 'admin') {
        if (!S.auth || S.auth.status !== 'approved') return;
      }
      go(to);
    },
    idioma: function (el) { aplicarIdioma(el.dataset.lang); render(false); },
    verSenha: function (el) {
      var mostrar = el.getAttribute('aria-pressed') !== 'true';
      el.setAttribute('aria-pressed', String(mostrar));
      el.textContent = window.t(mostrar ? 'login.ocultarSenha' : 'login.mostrarSenha');
      var inp = document.getElementById(el.dataset.alvo); if (inp) inp.type = mostrar ? 'text' : 'password';
    },
    sairConta: function () { window.Auth.sair(); },
    avisarAdmin: function () {
      var u = S.auth && S.auth.user, per = S.perfil || {};
      var msg = tt('mel.avisarMsg', { nome: per.nome || '', email: (u && u.email) || per.email || '' });
      window.open('https://wa.me/?text=' + encodeURIComponent(msg), '_blank', 'noopener');
    },
    estudo: function () { carregarDados().then(function () { S.estudoOdu = null; go('estudo'); }, function () { aviso(window.t('app.erroDados')); }); },
    estudoOdu: function (el) { S.estudoOdu = +el.dataset.i; render(true); },
    estudoLista: function () { S.estudoOdu = null; render(true); },
    verificar: function () {
      var fim = function () { if (S.view === 'espera') aviso(window.t('espera.aindaPendente')); };
      if (window.Auth.verificar) window.Auth.verificar().then(fim, fim); else fim();
    },
    recarregar: function () { window.location.reload(); },
    etapa: function (el) { comecarEtapa(+el.dataset.i); },
    nivel: function (el) { comecarNivel(el.dataset.k); },
    revisar: function () {
      carregarDados().then(function (d) {
        var sessao = GR.montarSessaoRevisao(d, S.extras.revisao, { max: 10 });
        if (!sessao.total) { aviso(window.t('gam.cadernoVazio')); return; }
        iniciarSessao(sessao);
      }, function () { aviso(window.t('app.erroDados')); });
    },
    sair: function () {
      if (S.play && !S.play.pausadoEm) S.play.pausadoEm = Date.now();
      abrirModal({ titulo: window.t('quiz.sairConfirmaTitulo'), texto: window.t('quiz.sairConfirmaTexto'), ok: window.t('quiz.sairMesmo'), cancelar: window.t('quiz.continuarJogando'), perigo: true,
        onOk: function () { pararTimer(); S.play = null; go('lobby'); } });
    },
    resp: function (el) { responder(+el.dataset.k); },
    salvarDeNovo: function () { if (S.res) salvarResultado(S.res); },
    atualizarRanking: function () { carregarRanking(); },
    rankJogo: function (el) { S.rankJogo = el.dataset.jogo; render(false); },
    abaAdmin: function (el) { S.admin.aba = el.dataset.aba; carregarAdmin(); },
    aprovar: function (el) { acaoAdmin('aprovar', el, 'admin.aprovadoMsg'); },
    recusar: function (el) { acaoAdmin('recusar', el, 'admin.recusadoMsg'); },
    excluir: function (el) {
      abrirModal({ titulo: window.t('admin.excluir'), texto: tt('admin.excluirConfirma', { nome: el.dataset.nome }), ok: window.t('admin.excluir'), cancelar: window.t('app.cancelar'), perigo: true,
        onOk: function () { acaoAdmin('excluir', el, 'admin.excluido'); } });
    },
    modalOk: function () { var f = S.modalOk; fecharModal(); if (f) f(); },
    modalCancelar: function () { fecharModal(); },
    modalFundo: function (el, ev) { if (ev.target === el) fecharModal(); }
  };
  function acaoAdmin(fn, el, msg) {
    el.disabled = true;
    window.DB[fn](el.dataset.uid).then(function (r) {
      if (r && r.ok) { aviso(window.t(msg)); carregarAdmin(); contarPendentes(); }
      else { el.disabled = false; aviso(erroTxt((r && r.erro) || 'erros.generico')); }
    });
  }
  function comecarEtapa(i) {
    carregarDados().then(function (d) {
      var sessao;
      try { sessao = GR.montarEtapaAwozito(d, i); } catch (e) { aviso(window.t('erros.generico')); return; }
      iniciarSessao(sessao);
    }, function () { aviso(window.t('app.erroDados')); });
  }
  function comecarNivel(k) {
    carregarDados().then(function (d) {
      var sessao;
      try { sessao = GR.montarSessaoNivel(d, k); } catch (e) { aviso(window.t('erros.generico')); return; }
      sessao.nivel = k;
      iniciarSessao(sessao);
    }, function () { aviso(window.t('app.erroDados')); });
  }

  /* ------------------------------------------------------------------ formulários (data-form) */
  function valores(form) {
    var v = {};
    [].forEach.call(form.elements, function (e) { if (e.name) v[e.name] = e.value; });
    return v;
  }
  function mostrarErro(form, txt) { var e = $('#erro-form', form); if (e) { e.textContent = txt; e.hidden = !txt; } var o = $('#ok-form', form); if (o) o.hidden = true; }
  function mostrarOk(form, txt) { var o = $('#ok-form', form); if (o) { o.textContent = txt; o.hidden = false; } var e = $('#erro-form', form); if (e) e.hidden = true; }
  function ocupado(form, sim) {
    var b = $('button[type="submit"]', form); if (b) b.disabled = sim;
    form.setAttribute('aria-busy', String(sim));
  }
  var FORMS = {
    login: function (f) {
      var v = valores(f); mostrarErro(f, ''); ocupado(f, true);
      window.Auth.entrar({ email: v.email, senha: v.senha }).then(function (r) {
        ocupado(f, false);
        if (!r.ok) mostrarErro(f, erroTxt(r.erro));
      });
    },
    cadastro: function (f) {
      var v = valores(f); mostrarErro(f, '');
      if (!String(v.nome).trim()) { mostrarErro(f, window.t('cadastro.nomeObrigatorio')); return; }
      if (!v.grau) { mostrarErro(f, window.t('mel.grauObrigatorio')); return; }
      if (v.senha !== v.senha2) { mostrarErro(f, window.t('cadastro.senhasDiferentes')); return; }
      ocupado(f, true);
      window.Auth.cadastrar({ nome: v.nome, odu: v.odu, grau: v.grau, whatsapp: v.whatsapp, email: v.email, senha: v.senha }).then(function (r) {
        ocupado(f, false);
        if (!r.ok) { if (!r.precisaPerfil) mostrarErro(f, erroTxt(r.erro)); else aviso(erroTxt(r.erro)); }
      });
    },
    esqueci: function (f) {
      var v = valores(f); mostrarErro(f, ''); ocupado(f, true);
      window.Auth.recuperarSenha(v.email).then(function (r) {
        ocupado(f, false);
        if (r.ok) mostrarOk(f, window.t('esqueci.enviado')); else mostrarErro(f, erroTxt(r.erro));
      });
    },
    completar: function (f) {
      var v = valores(f); mostrarErro(f, '');
      if (!v.grau) { mostrarErro(f, window.t('mel.grauObrigatorio')); return; }
      ocupado(f, true);
      window.Auth.completarPerfil({ nome: v.nome, odu: v.odu, grau: v.grau, whatsapp: v.whatsapp }).then(function (r) {
        ocupado(f, false);
        if (!r.ok) mostrarErro(f, erroTxt(r.erro));
      });
    },
    perfil: function (f) {
      var v = valores(f), per = S.perfil || {}; mostrarErro(f, '');
      if (!String(v.nome).trim()) { mostrarErro(f, window.t('cadastro.nomeObrigatorio')); return; }
      var novoGrau = !per.grau && v.grau ? v.grau : '';
      if (String(v.nome).trim() === (per.nome || '') && String(v.odu).trim() === (per.odu || '') && !novoGrau && String(v.whatsapp || '').replace(/\D/g, '') === String(per.whatsapp || '').replace(/\D/g, '')) { mostrarOk(f, window.t('perfil.semAlteracoes')); return; }
      ocupado(f, true);
      var passoGrau = novoGrau ? window.Auth.definirGrau(novoGrau) : Promise.resolve({ ok: true });
      passoGrau.then(function (g) {
        if (!g.ok) return g;
        if (novoGrau) S.perfil = Object.assign({}, S.perfil, { grau: novoGrau });
        return window.DB.editarPerfil({ nome: v.nome, odu: v.odu, whatsapp: v.whatsapp });
      }).then(function (r) {
        ocupado(f, false);
        if (r.ok) { S.perfil = Object.assign({}, S.perfil, { nome: r.nome || v.nome.trim(), odu: r.odu != null ? r.odu : v.odu.trim(), whatsapp: r.whatsapp != null ? r.whatsapp : String(v.whatsapp || '').replace(/\D/g, '') }); mostrarOk(f, window.t('perfil.salvo')); }
        else mostrarErro(f, erroTxt(r.erro));
      });
    }
  };

  /* ------------------------------------------------------------------ eventos globais */
  window.Tradicao.init({ S: S, esc: esc, t: function (k) { return window.t(k); }, render: render, go: go, registrarEstudo: function (n) { var x = window.DB.registrarSessaoExtras(S.uid, { apresentadas: n }); if (x && x.extras) S.extras = x.extras; return x; }, nomeExibicao: window.GameRules ? window.GameRules.nomeExibicao : function (n) { return n; } });
  document.addEventListener('click', function (ev) {
    var el = ev.target.closest ? ev.target.closest('[data-act]') : null;
    if (!el || el.disabled) return;
    var fn = ACT[el.dataset.act] || window.Tradicao.ACT[el.dataset.act];
    if (fn) fn(el, ev);
  });
  document.addEventListener('change', function (ev) {
    var el = ev.target;
    if (!el || !el.dataset || !el.dataset.grauUid || !el.value) return;
    el.disabled = true;
    window.Auth.definirGrauDe(el.dataset.grauUid, el.value).then(function (r) {
      el.disabled = false;
      aviso(r.ok ? window.t('mel.grauSalvo') : erroTxt(r.erro));
      if (r.ok) carregarAdmin();
    });
  });
  document.addEventListener('submit', function (ev) {
    var f = ev.target.closest ? ev.target.closest('[data-form]') : null;
    if (!f) return;
    ev.preventDefault();
    var fn = FORMS[f.dataset.form];
    if (fn) fn(f);
  });
  document.addEventListener('keydown', function (ev) {
    var raiz = $('#modal-raiz');
    if (!raiz.firstChild) return;
    if (ev.key === 'Escape') { fecharModal(); return; }
    if (ev.key === 'Tab') { // prende o foco dentro do modal
      var bs = raiz.querySelectorAll('button'); if (!bs.length) return;
      var a = bs[0], z = bs[bs.length - 1];
      if (ev.shiftKey && document.activeElement === a) { ev.preventDefault(); z.focus(); }
      else if (!ev.shiftKey && document.activeElement === z) { ev.preventDefault(); a.focus(); }
    }
  });

  /* ------------------------------------------------------------------ autenticação e roteamento */
  function limparSessaoLocal() {
    pararTimer(); S.play = null; S.res = null; S.prog = null; S.uid = null; S.perfil = null; S.isAdmin = false; S.pendentes = 0; S.estudoOdu = null;
    S.extras = { constancia: null, revisao: {} }; S.rank = { estado: 'idle', linhas: [], erro: '' };
    S.admin = { aba: 'pending', estado: 'idle', lista: [], erro: '' };
  }
  function aoMudarAuth(est) {
    S.auth = est;
    S.perfil = est.perfil; S.isAdmin = !!est.isAdmin;
    var st = est.status;
    if (st === 'signed-out') {
      limparSessaoLocal();
      if (['login', 'cadastro', 'esqueci'].indexOf(S.view) < 0) go('login'); else render(false);
      return;
    }
    if (st === 'noprofile') { if (est.erro) aviso(erroTxt(est.erro)); if (S.view !== 'noprofile') go('noprofile'); return; }
    if (st === 'pending') { if (S.view !== 'espera') go('espera'); return; }
    if (st === 'rejected') { if (S.view !== 'recusado') go('recusado'); return; }
    if (st === 'approved') {
      var uid = est.user.uid;
      if (S.uid === uid && S.prog) { // atualização do perfil em tempo real: não tira ninguém do jogo
        if (VIEWS_AUTENTICACAO.indexOf(S.view) >= 0) go('lobby'); else renderNav(); // sem redesenhar a tela (preserva formulários e mensagens)
        return;
      }
      S.uid = uid;
      var token = ++S.carregandoToken;
      if (VIEWS_AUTENTICACAO.indexOf(S.view) < 0) { /* já dentro: mantém a tela */ } else go('boot');
      Promise.all([window.DB.carregarProgresso(uid), carregarDados()]).then(function (rs) {
        if (token !== S.carregandoToken) return;
        var r = rs[0];
        if (!r || !r.ok) { S.erroTela = erroTxt((r && r.erro) || 'erros.generico'); S.uid = null; go('erro'); return; }
        S.prog = r.progresso;
        var ex = window.DB.carregarExtras(uid); S.extras = ex || S.extras;
        go('lobby'); contarPendentes();
      }, function () { if (token !== S.carregandoToken) return; S.erroTela = window.t('app.erroDados'); S.uid = null; go('erro'); });
    }
  }

  function chaveConfigValida(c) { return c && c.apiKey && c.apiKey !== 'COLE_AQUI' && c.projectId && c.projectId !== 'COLE_AQUI'; }
  function iniciar() {
    var salvo = ler('ifaori.lang');
    aplicarIdioma(salvo && window.I18N[salvo] ? salvo : 'pt');
    go('boot');
    var cfg = window.IFAORI_FIREBASE_CONFIG || FIREBASE_CONFIG;
    if (!chaveConfigValida(cfg) || !window.firebase) { go('config'); return; }
    var a = window.Auth.init(cfg);
    var d = a.ok ? window.DB.init() : a;
    if (!a.ok || !d.ok) { go('config'); return; }
    carregarDados().catch(function () { /* mostra erro só se precisar (lobby) */ });
    window.Auth.observar(aoMudarAuth);
  }

  /* Ajuda de teste/diagnóstico: lista data-act sem ação ligada. */
  function acoesFaltando() {
    var faltam = [];
    [].forEach.call(document.querySelectorAll('[data-act]'), function (el) { if (!ACT[el.dataset.act] && !window.Tradicao.ACT[el.dataset.act]) faltam.push(el.dataset.act); });
    [].forEach.call(document.querySelectorAll('[data-form]'), function (el) { if (!FORMS[el.dataset.form]) faltam.push('form:' + el.dataset.form); });
    return faltam;
  }
  window.__IFA = { S: S, ACT: ACT, FORMS: FORMS, acoesFaltando: acoesFaltando };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', iniciar); else iniciar();
})();
