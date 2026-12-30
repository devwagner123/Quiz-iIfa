/* ============================================================================
 * tradicao.js — jogo "Tradição Ifá Afro-Cubana" (quiz de estudo pela Livreta Básica de Ifá).
 *
 * Etapas na ORDEM da Livreta; a etapa seguinte abre com 70% de acertos na anterior.
 * Sem relógio: depois de cada resposta aparece a explicação e a página da Livreta.
 * As perguntas ficam no Firestore (tradicaoConteudo/principal), só para aprovados.
 * Progresso: tradProgresso/{uid}. Ranking próprio: tradRanking/{uid}.
 *
 * Plug no app.js: Tradicao.init(ctx) e depois Tradicao.VIEWS / Tradicao.ACT.
 * Funções puras (testáveis em Node) em Tradicao.puro.
 * ========================================================================== */
(function (global) {
  'use strict';

  // ---------- lógica pura ----------
  var PCT_APROVACAO = 0.7;
  function minimoAprovacao(n, pct) { return Math.max(1, Math.round(n * (pct || PCT_APROVACAO))); }
  function etapaAprovada(melhor, n, pct) { return (melhor || 0) >= minimoAprovacao(n, pct); }
  function totais(conteudo, melhor) {
    var et = conteudo.etapas.length, pontos = 0, aprov = 0, i;
    for (i = 0; i < et; i++) {
      var n = qtdEtapa(conteudo, i), m = Math.min(+melhor['e' + i] || 0, n);
      pontos += m;
      if (etapaAprovada(m, n, conteudo.aprovacao)) aprov++;
    }
    return { pontos: pontos, etapas: aprov };
  }
  function qtdEtapa(conteudo, i) {
    return conteudo.perguntas.filter(function (q) { return q.etapa === i; }).length;
  }
  function desbloqueada(conteudo, melhor, i) {
    if (i === 0) return true;
    return etapaAprovada(melhor['e' + (i - 1)], qtdEtapa(conteudo, i - 1), conteudo.aprovacao);
  }
  function mesclarMelhor(antigo, i, acertos) {
    var r = {}, k;
    for (k in antigo) r[k] = antigo[k];
    r['e' + i] = Math.max(+antigo['e' + i] || 0, acertos);
    return r;
  }
  function ordenarRanking(linhas) {
    return linhas.slice().sort(function (a, b) {
      return (b.pontos - a.pontos) || (b.etapas - a.etapas) || String(a.nomeExibicao).localeCompare(String(b.nomeExibicao), 'pt');
    }).map(function (l, i) { var c = {}; for (var k in l) c[k] = l[k]; c.posicao = i + 1; return c; });
  }

  var puro = { minimoAprovacao: minimoAprovacao, etapaAprovada: etapaAprovada, totais: totais, desbloqueada: desbloqueada,
    mesclarMelhor: mesclarMelhor, ordenarRanking: ordenarRanking, qtdEtapa: qtdEtapa };

  // ---------- textos ----------
  var STR = {
    pt: {
      titulo: 'Tradição Ifá Afro-Cubana', intro: 'Quiz de estudo sobre a história, os fundamentos e os grandes sacerdotes da nossa linhagem. As etapas seguem a ordem da Livreta.',
      etapa: 'Etapa', perguntas: 'perguntas', meta: 'Para abrir a próxima etapa: {n} acertos.', bloqueada: 'Termine a etapa anterior para abrir.', aprovada: 'Concluída',
      disponivel: 'Disponível', melhor: 'Seu melhor: {a} de {t}', jogar: 'Jogar', jogarDeNovo: 'Jogar de novo', pontos: 'pontos', etapasOk: 'etapas concluídas',
      carregando: 'Carregando as perguntas...', erro: 'Não foi possível carregar as perguntas.', semConteudo: 'As perguntas desta área ainda não foram publicadas. Fale com o administrador.',
      tentar: 'Tentar novamente', comecar: 'Começar', sair: 'Sair', pergunta: 'Pergunta {n} de {t}', certo: 'Certo!', errado: 'Não foi dessa vez.', certaEra: 'A resposta certa era:', continuar: 'Continuar', verResultado: 'Ver resultado',
      fonte: 'Fonte', resAprov: 'Etapa concluída!', resReprov: 'Quase lá. Releia a explicação e tente de novo.', acertos: '{a} de {t} acertos', precisa: 'Para passar: {n} acertos.',
      salvando: 'Salvando...', erroSalvar: 'Não foi possível salvar o resultado.', proxima: 'Próxima etapa', voltar: 'Voltar às etapas', verRanking: 'Ver ranking', semFoto: '',
      rankTitulo: 'Ranking da Tradição', rankVazio: 'Ninguém jogou ainda.', rankPontos: '{n} pontos', rankEtapas: '{n} etapas', ultima: 'Última jogada: {a}/{t}', voce: 'você',
      abaAwo: 'Jogo dos ODÚs', abaTrad: 'Tradição', atualizar: 'Atualizar',
      admTitulo: 'Perguntas da Tradição', admVersao: 'No ar: versão {v}, {n} perguntas.', admNada: 'Nenhuma pergunta publicada ainda.', admArquivo: 'Arquivo de perguntas (.json)',
      admEnviar: 'Publicar perguntas', admOk: 'Perguntas publicadas.', admErro: 'Não foi possível publicar. Confira o arquivo.', admEscolha: 'Escolha o arquivo primeiro.'
    },
    es: {
      titulo: 'Tradición de Ifá Afrocubana', intro: 'Quiz de estudio sobre la historia, los fundamentos y los grandes sacerdotes de nuestro linaje. Las etapas siguen el orden de la Livreta.',
      etapa: 'Etapa', perguntas: 'preguntas', meta: 'Para abrir la siguiente etapa: {n} aciertos.', bloqueada: 'Termina la etapa anterior para abrir.', aprovada: 'Completada',
      disponivel: 'Disponible', melhor: 'Tu mejor: {a} de {t}', jogar: 'Jugar', jogarDeNovo: 'Jugar de nuevo', pontos: 'puntos', etapasOk: 'etapas completadas',
      carregando: 'Cargando las preguntas...', erro: 'No se pudieron cargar las preguntas.', semConteudo: 'Las preguntas de esta área aún no fueron publicadas. Habla con el administrador.',
      tentar: 'Intentar de nuevo', comecar: 'Empezar', sair: 'Salir', pergunta: 'Pregunta {n} de {t}', certo: '¡Correcto!', errado: 'No fue esta vez.', certaEra: 'La respuesta correcta era:', continuar: 'Continuar', verResultado: 'Ver resultado',
      fonte: 'Fuente', resAprov: '¡Etapa completada!', resReprov: 'Casi. Relee la explicación e inténtalo de nuevo.', acertos: '{a} de {t} aciertos', precisa: 'Para pasar: {n} aciertos.',
      salvando: 'Guardando...', erroSalvar: 'No se pudo guardar el resultado.', proxima: 'Siguiente etapa', voltar: 'Volver a las etapas', verRanking: 'Ver ranking', semFoto: '',
      rankTitulo: 'Ranking de la Tradición', rankVazio: 'Nadie ha jugado aún.', rankPontos: '{n} puntos', rankEtapas: '{n} etapas', ultima: 'Última jugada: {a}/{t}', voce: 'tú',
      abaAwo: 'Juego de ODÚs', abaTrad: 'Tradición', atualizar: 'Actualizar',
      admTitulo: 'Preguntas de la Tradición', admVersao: 'Publicado: versión {v}, {n} preguntas.', admNada: 'Ninguna pregunta publicada aún.', admArquivo: 'Archivo de preguntas (.json)',
      admEnviar: 'Publicar preguntas', admOk: 'Preguntas publicadas.', admErro: 'No se pudo publicar. Revisa el archivo.', admEscolha: 'Elige el archivo primero.'
    },
    en: {
      titulo: 'Afro-Cuban Ifá Tradition', intro: 'A study quiz on the history, foundations and great priests of our lineage. Stages follow the order of the Livreta.',
      etapa: 'Stage', perguntas: 'questions', meta: 'To open the next stage: {n} correct answers.', bloqueada: 'Finish the previous stage to open.', aprovada: 'Completed',
      disponivel: 'Available', melhor: 'Your best: {a} of {t}', jogar: 'Play', jogarDeNovo: 'Play again', pontos: 'points', etapasOk: 'stages completed',
      carregando: 'Loading questions...', erro: 'Could not load the questions.', semConteudo: 'The questions for this area have not been published yet. Contact the administrator.',
      tentar: 'Try again', comecar: 'Start', sair: 'Quit', pergunta: 'Question {n} of {t}', certo: 'Correct!', errado: 'Not this time.', certaEra: 'The correct answer was:', continuar: 'Continue', verResultado: 'See result',
      fonte: 'Source', resAprov: 'Stage completed!', resReprov: 'Almost there. Reread the explanation and try again.', acertos: '{a} of {t} correct', precisa: 'To pass: {n} correct.',
      salvando: 'Saving...', erroSalvar: 'Could not save the result.', proxima: 'Next stage', voltar: 'Back to stages', verRanking: 'See ranking', semFoto: '',
      rankTitulo: 'Tradition ranking', rankVazio: 'Nobody has played yet.', rankPontos: '{n} points', rankEtapas: '{n} stages', ultima: 'Last game: {a}/{t}', voce: 'you',
      abaAwo: 'ODÙ Game', abaTrad: 'Tradition', atualizar: 'Refresh',
      admTitulo: 'Tradition questions', admVersao: 'Live: version {v}, {n} questions.', admNada: 'No questions published yet.', admArquivo: 'Questions file (.json)',
      admEnviar: 'Publish questions', admOk: 'Questions published.', admErro: 'Could not publish. Check the file.', admEscolha: 'Choose the file first.'
    }
  };

  // ---------- estado e contexto ----------
  var C = null;                // contexto injetado pelo app.js
  var T = { conteudo: null, estado: 'idle', erro: '', prog: null, play: null, res: null, rank: { estado: 'idle', linhas: [], erro: '' } };

  function L(k, v) {
    var lang = (C && C.S && C.S.lang) || 'pt';
    var s = (STR[lang] && STR[lang][k]) || STR.pt[k] || k;
    if (v) Object.keys(v).forEach(function (n) { s = s.split('{' + n + '}').join(String(v[n])); });
    return s;
  }
  function esc(s) { return C.esc(s); }
  function db() { return global.firebase.firestore(); }
  function fv() { return global.firebase.firestore.FieldValue; }
  function init(ctx) { C = ctx; }
  function melhor() { return (T.prog && T.prog.melhor) || {}; }
  function mmss() { return ''; }

  // ---------- dados ----------
  function carregarConteudo() {
    if (T.conteudo || T.estado === 'carregando') return;
    T.estado = 'carregando'; T.erro = '';
    Promise.all([
      db().collection('tradicaoConteudo').doc('principal').get(),
      db().collection('tradProgresso').doc(C.S.uid).get()
    ]).then(function (r) {
      var c = r[0].exists ? r[0].data() : null;
      if (c && c.etapas && c.perguntas && c.perguntas.length) { T.conteudo = c; T.estado = 'ok'; }
      else T.estado = 'vazio';
      T.prog = r[1].exists ? r[1].data() : { melhor: {}, partidas: 0, pontos: 0, etapas: 0 };
      if (!T.prog.melhor) T.prog.melhor = {};
      if (C.S.view === 'tradicao') C.render(false);
    }, function (e) {
      T.estado = 'erro'; T.erro = (e && e.code === 'permission-denied') ? C.t('err.db.permission') : C.t('err.db.offline');
      if (C.S.view === 'tradicao') C.render(false);
    });
  }
  function entrar() { if (T.estado === 'ok' && T.conteudo) { T.estado = 'idle'; var c = T.conteudo; T.conteudo = null; T._c = c; } else if (T.estado !== 'carregando') { T.estado = 'idle'; T.conteudo = null; } carregarConteudo(); }

  function salvar(res) {
    var uid = C.S.uid, e = res.etapa, pRef = db().collection('tradProgresso').doc(uid), rRef = db().collection('tradRanking').doc(uid);
    res.salvo = 'salvando';
    return pRef.get().then(function (snap) {
      var ant = snap.exists ? snap.data() : { melhor: {}, partidas: 0, pontos: 0, etapas: 0 };
      var m = mesclarMelhor(ant.melhor || {}, e, res.acertos);
      var tot = totais(T.conteudo, m);
      var novo = { melhor: m, partidas: (ant.partidas || 0) + 1, pontos: tot.pontos, etapas: tot.etapas, atualizadoEm: fv().serverTimestamp() };
      var perfil = C.S.perfil || {};
      var rank = {
        nomeExibicao: C.nomeExibicao(perfil.nome, perfil.odu, perfil.grau), pontos: tot.pontos, etapas: tot.etapas,
        ultRotulo: 'e' + (e + 1), ultAcertos: res.acertos, ultTotal: res.total, atualizadoEm: fv().serverTimestamp()
      };
      var b = db().batch();
      b.set(pRef, novo); b.set(rRef, rank);
      return b.commit().then(function () { T.prog = { melhor: m, partidas: novo.partidas, pontos: tot.pontos, etapas: tot.etapas }; });
    }).then(function () { res.salvo = 'ok'; }, function (err) { res.salvo = 'erro'; res.erroTxt = (err && err.code === 'permission-denied') ? C.t('err.db.permission') : C.t('err.db.offline'); })
      .then(function () { if (C.S.view === 'tradres' && T.res === res) C.render(false); });
  }
  function sincronizarNome() {
    if (!C || !C.S.uid || !global.firebase) return Promise.resolve();
    var rRef = db().collection('tradRanking').doc(C.S.uid), perfil = C.S.perfil || {};
    return rRef.get().then(function (s) {
      if (!s.exists) return;
      var d = s.data();
      return rRef.set({ nomeExibicao: C.nomeExibicao(perfil.nome, perfil.odu, perfil.grau), pontos: d.pontos, etapas: d.etapas,
        ultRotulo: d.ultRotulo, ultAcertos: d.ultAcertos, ultTotal: d.ultTotal, atualizadoEm: fv().serverTimestamp() });
    }).catch(function () { /* melhor esforço */ });
  }
  function carregarRank() {
    T.rank.estado = 'carregando';
    return db().collection('tradRanking').get().then(function (qs) {
      var ls = []; qs.forEach(function (d) { var x = d.data(); x.uid = d.id; ls.push(x); });
      T.rank = { estado: 'ok', linhas: ordenarRanking(ls), erro: '' };
    }, function (e) {
      T.rank = { estado: 'erro', linhas: [], erro: (e && e.code === 'permission-denied') ? C.t('err.db.permission') : C.t('err.db.offline') };
    }).then(function () { if (C.S.view === 'ranking') C.render(false); });
  }

  // ---------- telas ----------
  var VIEWS = {};
  VIEWS.tradicao = function () {
    var h = '<h1>' + esc(L('titulo')) + '</h1><p class="lead">' + esc(L('intro')) + '</p>';
    if (T.estado === 'idle' || T.estado === 'carregando') return h + '<p class="carregando" role="status">' + esc(L('carregando')) + '</p>';
    if (T.estado === 'erro') return h + '<p class="erro" role="alert">' + esc(L('erro')) + ' ' + esc(T.erro) + '</p><button type="button" class="btn btn-sec" data-act="tradRecarregar">' + esc(L('tentar')) + '</button>';
    if (T.estado === 'vazio' || !T.conteudo) return h + '<p>' + esc(L('semConteudo')) + '</p>';
    var c = T.conteudo, m = melhor(), tot = totais(c, m);
    h += '<dl class="resumo"><div><dt>' + esc(L('pontos')) + '</dt><dd>' + tot.pontos + '</dd></div><div><dt>' + esc(L('etapasOk')) + '</dt><dd>' + tot.etapas + '/' + c.etapas.length + '</dd></div></dl>';
    h += '<ol class="trad-etapas">';
    var DX = [0, 54, 86, 54, 0, -54, -86, -54];
    var ICO = {
      concluida: '<svg viewBox="0 0 24 24" width="40" height="40" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7" fill="none" stroke="#ffd21f" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/></svg>',
      disponivel: '<svg viewBox="0 0 24 24" width="40" height="40" aria-hidden="true"><path d="M12 3l2.8 5.8 6.2.9-4.5 4.4 1.1 6.2L12 17.3 6.4 20.3l1.1-6.2L3 9.7l6.2-.9z" fill="#06281d"/></svg>',
      bloqueada: '<svg viewBox="0 0 24 24" width="36" height="36" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2.5" fill="#9aa8a1"/><path d="M8 11V8a4 4 0 0 1 8 0v3" fill="none" stroke="#9aa8a1" stroke-width="2.5"/></svg>'
    };
    c.etapas.forEach(function (et, i) {
      var n = qtdEtapa(c, i), lib = desbloqueada(c, m, i), ok = etapaAprovada(m['e' + i], n, c.aprovacao), mb = Math.min(+m['e' + i] || 0, n);
      var estado = ok ? 'concluida' : lib ? 'disponivel' : 'bloqueada';
      var rot = L('etapa') + ' ' + (i + 1) + ': ' + et.titulo + '. ' + (ok ? L('aprovada') : lib ? L('disponivel') : L('bloqueada')) + (mb ? ' \u2014 ' + L('melhor', { a: mb, t: n }) : '');
      h += '<li class="trilha-li" style="--dx:' + DX[i % DX.length] + 'px">';
      if (estado === 'disponivel') h += '<div class="balao">' + esc(L('comecar')) + '<small>' + n + ' ' + esc(L('perguntas')) + '. ' + esc(L('meta', { n: minimoAprovacao(n, c.aprovacao) })) + '</small></div>';
      h += '<button type="button" class="no-trilha" data-estado="' + estado + '" data-act="tradEtapa" data-i="' + i + '"' + (lib ? '' : ' disabled') + ' aria-label="' + esc(rot) + '" title="' + esc(et.descricao || '') + '">' + ICO[estado] + '</button>' +
        '<span class="no-tit" aria-hidden="true">' + esc(L('etapa') + ' ' + (i + 1)) + '<small>' + esc(et.titulo) + (mb ? ' \u00b7 ' + mb + '/' + n : '') + '</small></span></li>';
    });
    h += '</ol><p class="apoio rodape-pesquisa">' + esc(c.rodape || '') + '</p>';
    return h;
  };

  VIEWS.tradquiz = function () {
    var p = T.play; if (!p) return '';
    var q = p.perguntas[p.idx], c = T.conteudo, et = c.etapas[p.etapa];
    var h = '<div class="quiz-topo"><button type="button" class="btn btn-sec btn-peq" data-act="tradSair">' + esc(L('sair')) + '</button>' +
      '<div class="quiz-tit"><h1 class="quiz-h">' + esc(L('etapa') + ' ' + (p.etapa + 1) + ': ' + et.titulo) + '</h1><p class="apoio">' + esc(L('pergunta', { n: p.idx + 1, t: p.perguntas.length })) + '</p></div></div>' +
      '<div class="barra" aria-hidden="true"><i style="width:' + (p.idx / p.perguntas.length * 100) + '%"></i></div>';
    if (q.foto) h += '<p class="trad-foto"><img src="' + esc(q.foto) + '" alt="" loading="eager"></p>';
    h += '<p class="maxima' + (q.pergunta.length > 110 ? ' longa' : '') + '" lang="pt">' + esc(q.pergunta) + '</p><div class="alts" role="group">';
    q.opcoes.forEach(function (o, k) {
      var cls = 'alt', rot = '';
      if (p.resp != null) { if (k === q.correta) { cls += ' acerto'; rot = L('certo'); } else if (k === p.resp) { cls += ' erro'; rot = L('errado'); } }
      h += '<button type="button" class="' + cls + '" lang="pt" data-act="tradResp" data-k="' + k + '"' + (p.resp != null ? ' disabled' : '') + '><span class="alt-t">' + esc(o) + '</span><span class="alt-r">' + esc(k === p.resp || (p.resp != null && k === q.correta) ? rot : '') + '</span></button>';
    });
    h += '</div>';
    if (p.resp != null) {
      h += '<div class="certa-era" role="status"><p class="certa-t">' + esc(p.resp === q.correta ? L('certo') : L('certaEra')) + '</p>' +
        (p.resp === q.correta ? '' : '<p class="certa-cod" lang="pt">' + esc(q.opcoes[q.correta]) + '</p>') +
        '<p class="certa-max" lang="pt">' + esc(q.explicacao) + '</p><p class="apoio">' + esc(L('fonte') + ': ' + q.fonte) + '</p></div>' +
        '<button type="button" class="btn btn-pri btn-bloco" data-act="tradProxima">' + esc(p.idx + 1 >= p.perguntas.length ? L('verResultado') : L('continuar')) + '</button>';
    }
    return h;
  };

  VIEWS.tradres = function () {
    var r = T.res; if (!r) return '';
    var c = T.conteudo, ok = r.aprovado, ultima = r.etapa + 1 >= c.etapas.length;
    var h = '<section class="res ' + (ok ? 'res-ok' : 'res-falha') + '"><h1>' + esc(ok ? L('resAprov') : L('resReprov')) + '</h1>' +
      '<p class="res-num" aria-label="' + esc(L('acertos', { a: r.acertos, t: r.total })) + '">' + r.acertos + '<span>/' + r.total + '</span></p>';
    if (!ok) h += '<p class="res-sub">' + esc(L('precisa', { n: minimoAprovacao(r.total, c.aprovacao) })) + '</p>';
    if (r.seq && r.seq.contouHoje) h += '<p class="selo">' + esc(C.t('gam.diasSeguidos').replace('{n}', r.seq.constancia.atual)) + '</p>';
    if (r.salvo === 'salvando') h += '<p class="apoio" role="status">' + esc(L('salvando')) + '</p>';
    if (r.salvo === 'erro') h += '<p class="erro" role="alert">' + esc(L('erroSalvar')) + ' ' + esc(r.erroTxt || '') + '</p><button type="button" class="btn btn-sec" data-act="tradSalvarDeNovo">' + esc(L('tentar')) + '</button>';
    h += '<div class="acoes">';
    if (ok && !ultima) h += '<button type="button" class="btn btn-pri btn-bloco" data-act="tradEtapa" data-i="' + (r.etapa + 1) + '">' + esc(L('proxima')) + '</button>';
    if (!ok) h += '<button type="button" class="btn btn-pri btn-bloco" data-act="tradEtapa" data-i="' + r.etapa + '">' + esc(L('jogarDeNovo')) + '</button>';
    h += '<button type="button" class="btn btn-sec btn-bloco" data-act="ir" data-to="tradicao">' + esc(L('voltar')) + '</button>' +
      '<button type="button" class="btn btn-sec btn-bloco" data-act="tradVerRank">' + esc(L('verRanking')) + '</button></div></section>';
    return h;
  };

  function rankView() {
    var h = '<h2>' + esc(L('rankTitulo')) + '</h2>';
    if (T.rank.estado === 'idle' || T.rank.estado === 'carregando') return h + '<p class="carregando" role="status">' + esc(L('carregando')) + '</p>';
    if (T.rank.estado === 'erro') return h + '<p class="erro" role="alert">' + esc(T.rank.erro) + '</p><button type="button" class="btn btn-sec" data-act="tradRankAtualizar">' + esc(L('atualizar')) + '</button>';
    if (!T.rank.linhas.length) return h + '<p>' + esc(L('rankVazio')) + '</p>';
    h += '<ol class="rank">';
    T.rank.linhas.forEach(function (l) {
      var eu = l.uid === C.S.uid;
      h += '<li class="rank-l' + (eu ? ' eu' : '') + '"' + (eu ? ' aria-current="true"' : '') + '><span class="rank-p">' + l.posicao + '</span><span class="rank-n">' + esc(l.nomeExibicao) +
        (eu ? ' <b class="voce">' + esc(L('voce')) + '</b>' : '') + '</span><span class="rank-t">' + esc(L('rankPontos', { n: l.pontos })) + '</span><span class="rank-d">' + esc(L('rankEtapas', { n: l.etapas })) + '</span>' +
        (l.ultTotal ? '<span class="rank-u">' + esc(L('ultima', { a: l.ultAcertos, t: l.ultTotal })) + '</span>' : '') + '</li>';
    });
    return h + '</ol><button type="button" class="btn btn-sec" data-act="tradRankAtualizar">' + esc(L('atualizar')) + '</button>';
  }

  function adminView() {
    var c = T.conteudo;
    return '<section class="trad-admin"><h2>' + esc(L('admTitulo')) + '</h2><p class="apoio" id="trad-adm-info">' + esc(c ? L('admVersao', { v: c.versao || '?', n: c.perguntas.length }) : L('admNada')) + '</p>' +
      '<div class="campo"><label for="trad-arq">' + esc(L('admArquivo')) + '</label><input id="trad-arq" type="file" accept=".json,application/json"></div>' +
      '<button type="button" class="btn btn-sec" data-act="tradPublicar">' + esc(L('admEnviar')) + '</button><p class="ok" id="trad-adm-ok" role="status" hidden></p><p class="erro" id="trad-adm-erro" role="alert" hidden></p></section>';
  }
  function carregarAdminInfo() {
    db().collection('tradicaoConteudo').doc('principal').get().then(function (s) {
      T.conteudo = s.exists ? s.data() : null;
      var el = document.getElementById('trad-adm-info');
      if (el) el.textContent = T.conteudo ? L('admVersao', { v: T.conteudo.versao || '?', n: (T.conteudo.perguntas || []).length }) : L('admNada');
    }, function () { /* sem info */ });
  }
  function validarArquivo(j) {
    if (!j || !Array.isArray(j.etapas) || !Array.isArray(j.perguntas) || !j.perguntas.length) return false;
    return j.perguntas.every(function (q) {
      return q && typeof q.pergunta === 'string' && Array.isArray(q.opcoes) && q.opcoes.length >= 2 && q.opcoes.length <= 6 &&
        Number.isInteger(q.correta) && q.correta >= 0 && q.correta < q.opcoes.length && Number.isInteger(q.etapa) && q.etapa >= 0 && q.etapa < j.etapas.length;
    });
  }
  puro.validarArquivo = validarArquivo;

  // ---------- ações ----------
  var ACT = {
    tradRecarregar: function () { T.estado = 'idle'; T.conteudo = null; C.render(false); carregarConteudo(); },
    tradEtapa: function (el) {
      var i = +el.dataset.i, c = T.conteudo;
      if (!c || !desbloqueada(c, melhor(), i)) return;
      var qs = c.perguntas.filter(function (q) { return q.etapa === i; });
      T.play = { etapa: i, perguntas: qs, idx: 0, resp: null, acertos: 0 };
      T.res = null; C.go('tradquiz');
    },
    tradResp: function (el) {
      var p = T.play; if (!p || p.resp != null) return;
      var k = +el.dataset.k; p.resp = k;
      if (k === p.perguntas[p.idx].correta) p.acertos++;
      C.render(false);
    },
    tradProxima: function () {
      var p = T.play; if (!p || p.resp == null) return;
      p.idx++; p.resp = null;
      if (p.idx < p.perguntas.length) { C.render(false); return; }
      var c = T.conteudo, total = p.perguntas.length;
      var res = { etapa: p.etapa, acertos: p.acertos, total: total, aprovado: etapaAprovada(p.acertos, total, c.aprovacao), salvo: 'idle' };
      try { var sq = C.registrarEstudo && C.registrarEstudo(total); if (sq) res.seq = sq; } catch (e) { /* constância é opcional */ }
      T.res = res; T.play = null; C.go('tradres'); salvar(res);
    },
    tradSair: function () {
      T.play = null; C.go('tradicao');
    },
    tradSalvarDeNovo: function () { if (T.res) { C.render(false); salvar(T.res); } },
    tradVerRank: function () { C.S.rankJogo = 'trad'; C.go('ranking'); },
    tradRankAtualizar: function () { carregarRank(); C.render(false); },
    tradPublicar: function () {
      var f = document.getElementById('trad-arq'), ok = document.getElementById('trad-adm-ok'), er = document.getElementById('trad-adm-erro');
      ok.hidden = true; er.hidden = true;
      if (!f || !f.files || !f.files[0]) { er.textContent = L('admEscolha'); er.hidden = false; return; }
      var rd = new FileReader();
      rd.onload = function () {
        var j; try { j = JSON.parse(String(rd.result)); } catch (e) { j = null; }
        if (!validarArquivo(j)) { er.textContent = L('admErro'); er.hidden = false; return; }
        db().collection('tradicaoConteudo').doc('principal').set(j).then(function () {
          ok.textContent = L('admOk'); ok.hidden = false; T.conteudo = j; carregarAdminInfo();
        }, function () { er.textContent = L('admErro'); er.hidden = false; });
      };
      rd.readAsText(f.files[0]);
    }
  };

  global.Tradicao = { init: init, VIEWS: VIEWS, ACT: ACT, entrar: entrar, rankView: rankView, carregarRank: carregarRank,
    adminView: adminView, carregarAdminInfo: carregarAdminInfo, sincronizarNome: sincronizarNome, puro: puro, _T: T, L: L };
  if (typeof module !== 'undefined' && module.exports) module.exports = global.Tradicao;
})(typeof window !== 'undefined' ? window : globalThis);
