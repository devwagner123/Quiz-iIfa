/* =============================================================================
 * Ifáorí v2 — game-rules.js  (agente 4: back-end, regras PURAS)
 * Sem DOM, sem Firebase, sem relógio global (datas entram como parâmetro).
 * Dual: window.GameRules no navegador; module.exports no Node.
 * Estilo ES5 (celulares antigos). Contrato de dados: BRIEFING.md + firestore.rules.
 *
 * Convenções:
 *  - rng: função () => número em [0,1). Padrão Math.random. Use criarRng(seed) nos testes.
 *  - Datas de estudo: string 'YYYY-MM-DD' no fuso America/Sao_Paulo (hojeSP()).
 *  - Respostas: array de índices (0..3). null = tempo estourado (errada).
 *    undefined/ausente = pergunta NÃO apresentada (conta como não acertada,
 *    mas não entra no caderno de revisão).
 * ========================================================================== */
(function (root, factory) {
  var api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.GameRules = api;
})(typeof window !== 'undefined' ? window : this, function () {
  'use strict';

  // ---------------------------------------------------------------- constantes
  var ODUS = 16;
  var PERGUNTAS_ETAPA = 16;          // Awozito: 16 perguntas por etapa
  var PONTOS_ETAPA = 16;             // Awozito no ranking: 16 pontos por etapa concluída
  var SEGUNDOS_POR_PERGUNTA = 20;    // Awozito
  var ALERTA_SEGUNDOS = 3;           // anel vermelho nos últimos 3 s
  var ALTERNATIVAS = 4;
  var TEMPO_MAX = 86400;             // limite das regras (segundos)

  // Ordem crescente de prestígio. Índice+1 = peso do título (0 = sem título).
  var TITULOS = ['awozito', 'iniciante', 'intermediario', 'avancado', 'sabio'];

  // Níveis pós-Awozito. 'chave' é a chave usada em melhorPontuacao/melhorTempo.
  var NIVEIS = {
    init:     { chave: 'init',     titulo: 'iniciante',     perguntas: 50,  pct: 80  },
    medio:    { chave: 'medio',    titulo: 'intermediario', perguntas: 100, pct: 90  },
    avancado: { chave: 'avancado', titulo: 'avancado',      perguntas: 150, pct: 95  },
    sabio:    { chave: 'sabio',    titulo: 'sabio',         perguntas: 200, pct: 100 }
  };
  var CHAVES_NIVEL = ['init', 'medio', 'avancado', 'sabio'];

  var CONSTANCIA_MIN_RESPOSTAS = 8;  // doc 07: >= 8 respostas no dia contam como dia de estudo
  var CONSTANCIA_FOLGA_DIAS = 2;     // 1 folga grátis: só quebra com 3+ dias de distância entre estudos
  var REVISAO_MAX_ITENS = 60;
  var REVISAO_SESSAO = 10;
  var REVISAO_SAIDA_ACERTOS = 2;

  // ---------------------------------------------------------------- utilidades
  function limpar(s) { return String(s == null ? '' : s).replace(/\s+/g, ' ').trim(); }
  function isInt(n) { return typeof n === 'number' && isFinite(n) && Math.floor(n) === n; }
  function clampInt(n, min, max) {
    n = Number(n);
    if (!isFinite(n)) return min;
    n = Math.floor(n);
    return n < min ? min : (n > max ? max : n);
  }
  function clampNum(n, min, max) {
    n = Number(n);
    if (!isFinite(n)) return min;
    return n < min ? min : (n > max ? max : n);
  }
  function copiaJSON(o) { return JSON.parse(JSON.stringify(o)); }

  /** PRNG determinístico (mulberry32) para testes e sessões reproduzíveis. */
  function criarRng(seed) {
    var a = (seed >>> 0) || 1;
    return function () {
      a = (a + 0x6D2B79F5) >>> 0;
      var t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function embaralhar(arr, rng) {
    rng = rng || Math.random;
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(rng() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  /** Aceita o JSON inteiro ({odus, questoes}) ou só o array de questões. */
  function listaQuestoes(x) {
    var l = x && x.questoes ? x.questoes : x;
    if (!l || typeof l.length !== 'number') throw new Error('questoes invalidas');
    return l;
  }

  function agruparPorOdu(questoes) {
    var por = {};
    for (var i = 0; i < questoes.length; i++) {
      var q = questoes[i];
      (por[q.odu] = por[q.odu] || []).push(q);
    }
    return por;
  }

  // ------------------------------------------ posição da resposta certa (4 slots)
  // Equilibra as posições (cada slot aparece ~n/4 vezes) e proíbe 3 iguais seguidas.
  function maiorSequencia(a) {
    var m = 1, c = 1;
    for (var i = 1; i < a.length; i++) { c = a[i] === a[i - 1] ? c + 1 : 1; if (c > m) m = c; }
    return a.length ? m : 0;
  }
  function posicoesCorretas(n, rng) {
    var base = [], i;
    for (i = 0; i < n; i++) base.push(i % ALTERNATIVAS);
    for (var t = 0; t < 300; t++) {
      var p = embaralhar(base, rng);
      if (maiorSequencia(p) <= 2) return p;
    }
    // Plano B garantido: blocos de permutações de [0,1,2,3] (sequência máx. 2).
    var out = [];
    while (out.length < n) out = out.concat(embaralhar([0, 1, 2, 3], rng));
    return out.slice(0, n);
  }

  function montarAlternativas(codigoCorreto, distratores, posCorreta, rng) {
    var alt = embaralhar(distratores, rng);
    alt.splice(posCorreta, 0, codigoCorreto);
    return alt;
  }

  // ---------------------------------------------------------------- Awozito
  /** Etapa do Awozito: 16 perguntas do ODÚ `oduIndice`; as 4 alternativas de cada
   *  pergunta são `codigo` de máximas do MESMO ODÚ. */
  function montarEtapaAwozito(dados, oduIndice, opts) {
    opts = opts || {};
    var rng = opts.rng || Math.random;
    var itens = listaQuestoes(dados).filter(function (q) { return q.odu === oduIndice; });
    if (itens.length !== PERGUNTAS_ETAPA) throw new Error('ODU ' + oduIndice + ' deve ter 16 questoes, tem ' + itens.length);
    var codigos = [];
    itens.forEach(function (q) { if (codigos.indexOf(q.codigo) < 0) codigos.push(q.codigo); });
    if (codigos.length < ALTERNATIVAS) throw new Error('ODU ' + oduIndice + ' sem 4 codigos distintos');

    var ordem = embaralhar(itens, rng);
    var pos = posicoesCorretas(ordem.length, rng);
    var perguntas = ordem.map(function (q, i) {
      var outros = codigos.filter(function (c) { return c !== q.codigo; });
      var dist = embaralhar(outros, rng).slice(0, ALTERNATIVAS - 1);
      return {
        id: q.id, odu: q.odu, texto: q.texto,
        alternativas: montarAlternativas(q.codigo, dist, pos[i], rng),
        correta: pos[i], codigoCorreto: q.codigo
      };
    });
    return {
      tipo: 'awozito', odu: oduIndice, etapa: oduIndice, total: perguntas.length,
      segundosPorPergunta: SEGUNDOS_POR_PERGUNTA, alertaSegundos: ALERTA_SEGUNDOS,
      minAcertos: PERGUNTAS_ETAPA, perguntas: perguntas
    };
  }

  // ---------------------------------------------------------------- níveis
  function distratoresVariados(q, porOdu, rng) {
    var odus = [];
    for (var k in porOdu) if (Number(k) !== q.odu && porOdu[k].length) odus.push(Number(k));
    odus = embaralhar(odus, rng);
    var usados = {}; usados[q.codigo] = true;
    var out = [];
    for (var i = 0; i < odus.length && out.length < ALTERNATIVAS - 1; i++) {
      var lista = embaralhar(porOdu[odus[i]], rng);
      for (var j = 0; j < lista.length; j++) {
        if (!usados[lista[j].codigo]) { usados[lista[j].codigo] = true; out.push(lista[j].codigo); break; }
      }
    }
    if (out.length < ALTERNATIVAS - 1) throw new Error('sem distratores suficientes');
    return out;
  }

  function montarPerguntasVariadas(sorteadas, todas, rng) {
    var porOdu = agruparPorOdu(todas);
    var pos = posicoesCorretas(sorteadas.length, rng);
    return sorteadas.map(function (q, i) {
      return {
        id: q.id, odu: q.odu, texto: q.texto,
        alternativas: montarAlternativas(q.codigo, distratoresVariados(q, porOdu, rng), pos[i], rng),
        correta: pos[i], codigoCorreto: q.codigo
      };
    });
  }

  function minAcertos(perguntas, pct) { return Math.floor((perguntas * pct + 99) / 100); } // ceil sem float

  /** Sessão de nível: N perguntas sorteadas das 256 (sem repetir), alternativas de ODÚs variados. */
  function montarSessaoNivel(dados, nivelChave, opts) {
    opts = opts || {};
    var rng = opts.rng || Math.random;
    var nv = NIVEIS[nivelChave];
    if (!nv) throw new Error('nivel invalido: ' + nivelChave);
    var todas = listaQuestoes(dados);
    if (todas.length < nv.perguntas) throw new Error('questoes insuficientes');
    var sorteadas = embaralhar(todas, rng).slice(0, nv.perguntas);
    return {
      tipo: 'nivel', nivel: nv.chave, titulo: nv.titulo, total: nv.perguntas, pct: nv.pct,
      minAcertos: minAcertos(nv.perguntas, nv.pct),
      perguntas: montarPerguntasVariadas(sorteadas, todas, rng)
    };
  }

  // ---------------------------------------------------------------- correção
  /** corrigir(sessao, respostas) -> { total, acertos, apresentadas, percentual,
   *  aprovado, minAcertos, itens:[{qid,indice,escolhida,correta,acertou,apresentada}], erradas:[qid] }
   *  `aprovado`: Awozito = 16/16; nível = acertos >= minAcertos; revisão = null. */
  function corrigir(sessao, respostas) {
    respostas = respostas || [];
    var itens = [], acertos = 0, apresentadas = 0, erradas = [];
    for (var i = 0; i < sessao.perguntas.length; i++) {
      var p = sessao.perguntas[i], r = respostas[i];
      var apres = r !== undefined;
      var escolhida = typeof r === 'number' ? r : null;
      var ok = escolhida !== null && escolhida === p.correta;
      if (apres) apresentadas++;
      if (ok) acertos++; else erradas.push(p.id);
      itens.push({ qid: p.id, indice: i, escolhida: escolhida, correta: p.correta, acertou: ok, apresentada: apres });
    }
    var total = sessao.perguntas.length;
    var aprovado = null;
    if (sessao.tipo === 'awozito') aprovado = acertos === total && total === PERGUNTAS_ETAPA;
    else if (sessao.tipo === 'nivel') aprovado = acertos >= sessao.minAcertos;
    return {
      total: total, acertos: acertos, apresentadas: apresentadas,
      percentual: total ? Math.round(acertos * 10000 / total) / 100 : 0,
      aprovado: aprovado, minAcertos: sessao.minAcertos, itens: itens, erradas: erradas
    };
  }

  function aprovadoNivel(nivelChave, acertos) {
    var nv = NIVEIS[nivelChave];
    return !!nv && acertos >= minAcertos(nv.perguntas, nv.pct);
  }
  function aprovadoAwozito(acertos) { return acertos === PERGUNTAS_ETAPA; }

  // ---------------------------------------------------------------- progresso
  function progressoPadrao() {
    return {
      awoEtapasConcluidas: [],
      titulos: [],
      melhorPontuacao: { init: 0, medio: 0, avancado: 0, sabio: 0 },
      melhorTempo: { init: 0, medio: 0, avancado: 0, sabio: 0 },
      partidas: 0
    };
  }

  function pesoTitulo(id) { return TITULOS.indexOf(id) + 1; }

  /** Lê QUALQUER coisa (undefined, doc antigo, doc com campos faltando) e devolve
   *  um progresso válido segundo as firestore.rules. Nunca lança. */
  function normalizarProgresso(raw) {
    var p = progressoPadrao();
    if (!raw || typeof raw !== 'object') return p;

    var et = {};
    (Array.isArray(raw.awoEtapasConcluidas) ? raw.awoEtapasConcluidas : []).forEach(function (n) {
      if (isInt(n) && n >= 0 && n < ODUS) et[n] = true;
    });
    p.awoEtapasConcluidas = Object.keys(et).map(Number).sort(function (a, b) { return a - b; });

    var tt = {};
    (Array.isArray(raw.titulos) ? raw.titulos : []).forEach(function (t) { if (TITULOS.indexOf(t) >= 0) tt[t] = true; });
    if (p.awoEtapasConcluidas.length > 0) tt.awozito = true; // as regras exigem o título para entrar no ranking
    p.titulos = TITULOS.filter(function (t) { return tt[t]; });

    var mp = raw.melhorPontuacao || {}, mt = raw.melhorTempo || {};
    CHAVES_NIVEL.forEach(function (k) {
      p.melhorPontuacao[k] = clampInt(mp[k], 0, NIVEIS[k].perguntas);
      p.melhorTempo[k] = Math.round(clampNum(mt[k], 0, TEMPO_MAX));
    });
    p.partidas = clampInt(raw.partidas, 0, 100000);
    return p;
  }

  function tituloAtual(prog) {
    var p = normalizarProgresso(prog), melhor = null, w = 0;
    p.titulos.forEach(function (t) { if (pesoTitulo(t) > w) { w = pesoTitulo(t); melhor = t; } });
    return melhor;
  }

  function nivelLiberado(prog, nivelChave) {
    // DECISÃO PENDENTE (ver docs/04-backend.md): hoje, todos os níveis abrem com o Awozito 16/16.
    var p = normalizarProgresso(prog);
    return !!NIVEIS[nivelChave] && p.awoEtapasConcluidas.length === ODUS;
  }

  /** Etapa liberada: a 0 sempre; a N quando a N-1 foi concluída. */
  function etapaLiberada(prog, etapa) {
    var p = normalizarProgresso(prog);
    if (!isInt(etapa) || etapa < 0 || etapa >= ODUS) return false;
    return etapa === 0 || p.awoEtapasConcluidas.indexOf(etapa - 1) >= 0;
  }

  /** Registra o fim de uma tentativa do Awozito. Só ganha: etapa nova e título. */
  function aplicarResultadoAwozito(prog, etapa, acertos, tempoSeg) {
    var p = normalizarProgresso(prog);
    var antes = p.awoEtapasConcluidas.length;
    var jaTinha = p.awoEtapasConcluidas.indexOf(etapa) >= 0;
    var concluiu = isInt(etapa) && etapa >= 0 && etapa < ODUS && aprovadoAwozito(acertos);
    p.partidas = Math.min(100000, p.partidas + 1);
    if (concluiu && !jaTinha) p.awoEtapasConcluidas.push(etapa);
    p = normalizarProgresso(p);
    return {
      progresso: p,
      concluiu: concluiu,
      etapaNova: concluiu && !jaTinha,
      awozitoCompleto: concluiu && !jaTinha && antes < ODUS && p.awoEtapasConcluidas.length === ODUS,
      tituloNovo: antes === 0 && p.awoEtapasConcluidas.length > 0 ? 'awozito' : null
    };
  }

  /** Registra o fim de uma sessão de nível. Melhor pontuação só sobe; em empate de
   *  pontuação guarda o menor tempo; título só é ganho, nunca perdido. */
  function aplicarResultadoNivel(prog, nivelChave, acertos, tempoSeg) {
    var nv = NIVEIS[nivelChave];
    if (!nv) throw new Error('nivel invalido: ' + nivelChave);
    var p = normalizarProgresso(prog);
    var a = clampInt(acertos, 0, nv.perguntas);
    var t = Math.round(clampNum(tempoSeg, 0, TEMPO_MAX));
    var recorde = false, tempoRecorde = false;
    if (a > p.melhorPontuacao[nv.chave]) {
      p.melhorPontuacao[nv.chave] = a; p.melhorTempo[nv.chave] = t; recorde = true;
    } else if (a === p.melhorPontuacao[nv.chave] && t > 0) {
      var tAtual = p.melhorTempo[nv.chave];
      if (tAtual === 0 || t < tAtual) { p.melhorTempo[nv.chave] = t; tempoRecorde = true; }
    }
    var aprovado = aprovadoNivel(nivelChave, a);
    var tituloNovo = null;
    if (aprovado && p.titulos.indexOf(nv.titulo) < 0) { p.titulos.push(nv.titulo); tituloNovo = nv.titulo; }
    p.partidas = Math.min(100000, p.partidas + 1);
    return { progresso: normalizarProgresso(p), aprovado: aprovado, recorde: recorde, tempoRecorde: tempoRecorde, tituloNovo: tituloNovo };
  }

  /** União monotônica de dois progressos (ex.: dois aparelhos). Nunca diminui nada. */
  function mesclarProgresso(a, b) {
    var x = normalizarProgresso(a), y = normalizarProgresso(b), r = progressoPadrao();
    r.awoEtapasConcluidas = x.awoEtapasConcluidas.concat(y.awoEtapasConcluidas);
    r.titulos = x.titulos.concat(y.titulos);
    CHAVES_NIVEL.forEach(function (k) {
      if (x.melhorPontuacao[k] > y.melhorPontuacao[k]) { r.melhorPontuacao[k] = x.melhorPontuacao[k]; r.melhorTempo[k] = x.melhorTempo[k]; }
      else if (y.melhorPontuacao[k] > x.melhorPontuacao[k]) { r.melhorPontuacao[k] = y.melhorPontuacao[k]; r.melhorTempo[k] = y.melhorTempo[k]; }
      else {
        r.melhorPontuacao[k] = x.melhorPontuacao[k];
        var tx = x.melhorTempo[k], ty = y.melhorTempo[k];
        r.melhorTempo[k] = tx && ty ? Math.min(tx, ty) : (tx || ty);
      }
    });
    r.partidas = Math.max(x.partidas, y.partidas);
    return normalizarProgresso(r);
  }

  // ---------------------------------------------------------------- título, pontuação, ranking
  var GRAUS = { awofakan: '\u00c0w\u00f2f\u00e1k\u00e1n', apetebi: 'Ap\u00e8t\u00e8b\u00ed', obaoriate: 'Oba Oriat\u00e9', babalawo: 'Babalawo' };
  function nomeExibicao(nome, odu, grau) {
    var n = limpar(nome), o = limpar(odu), g = GRAUS[grau] || '';
    // "Nome — Grau — ODÚ" (travessão, igual às firestore.rules); sem grau/ODÚ, omite a parte
    return n + (g ? ' \u2014 ' + g : '') + (o ? ' \u2014 ' + o : '');
  }

  /** Pontuação do jogador = melhor resultado do NÍVEL MAIS ALTO conquistado (nunca soma).
   *  Awozito: etapas concluídas x 16 (mostrar "etapa X/16" na tela). */
  function calcularPontuacao(prog) {
    var p = normalizarProgresso(prog);
    var titulo = tituloAtual(p);
    var etapas = p.awoEtapasConcluidas.length;
    if (!titulo) return { titulo: null, pontuacao: 0, etapas: etapas, tempo: 0 };
    if (titulo === 'awozito') return { titulo: titulo, pontuacao: etapas * PONTOS_ETAPA, etapas: etapas, tempo: 0 };
    var k = null;
    CHAVES_NIVEL.forEach(function (c) { if (NIVEIS[c].titulo === titulo) k = c; });
    return { titulo: titulo, pontuacao: p.melhorPontuacao[k], etapas: etapas, tempo: p.melhorTempo[k] };
  }
  function calcularTitulo(prog) { return tituloAtual(prog); }

  /** Documento de ranking/{uid} (sem atualizadoEm, que é do servidor). null se ainda sem título. */
  function linhaRanking(prog, perfil) {
    var c = calcularPontuacao(prog);
    if (!c.titulo) return null;
    perfil = perfil || {};
    return {
      nomeExibicao: nomeExibicao(perfil.nome, perfil.odu, perfil.grau),
      titulo: c.titulo, pontuacao: c.pontuacao, etapas: c.etapas, tempo: c.tempo
    };
  }

  function tempoParaOrdem(t) { return typeof t === 'number' && t > 0 ? t : Infinity; } // 0 = sem registro: por último

  function compararRanking(a, b) {
    var d = pesoTitulo(b.titulo) - pesoTitulo(a.titulo);
    if (d) return d;
    d = (b.pontuacao || 0) - (a.pontuacao || 0);
    if (d) return d;
    var ta = tempoParaOrdem(a.tempo), tb = tempoParaOrdem(b.tempo);
    if (ta !== tb) return ta < tb ? -1 : 1;
    return 0;
  }

  /** Ordena o ranking: título (Sábio primeiro), pontuação, menor tempo. Empate total
   *  compartilha a posição (1,2,2,4). Estável e determinístico (desempate visual por nome). */
  function ordenarRanking(linhas) {
    var l = (linhas || []).map(function (x, i) { var c = {}; for (var k in x) c[k] = x[k]; c._i = i; return c; });
    l.sort(function (a, b) {
      var d = compararRanking(a, b);
      if (d) return d;
      var na = String(a.nomeExibicao || ''), nb = String(b.nomeExibicao || '');
      var c = na.localeCompare(nb, 'pt-BR');
      return c || a._i - b._i;
    });
    var pos = 0;
    l.forEach(function (x, i) {
      if (i === 0 || compararRanking(l[i - 1], x) !== 0) pos = i + 1;
      x.posicao = pos;
      delete x._i;
    });
    return l;
  }

  // ---------------------------------------------------------------- datas (fuso de São Paulo)
  function hojeSP(d) {
    d = d || new Date();
    try {
      var s = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Sao_Paulo', year: 'numeric', month: '2-digit', day: '2-digit' }).format(d);
      if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return s;
    } catch (e) { /* cai no plano B */ }
    return new Date(d.getTime() - 3 * 3600 * 1000).toISOString().slice(0, 10); // Brasil sem horário de verão desde 2019
  }
  function diasEntre(a, b) {
    var re = /^(\d{4})-(\d{2})-(\d{2})$/, x = re.exec(a), y = re.exec(b);
    if (!x || !y) return null;
    return Math.round((Date.UTC(+y[1], +y[2] - 1, +y[3]) - Date.UTC(+x[1], +x[2] - 1, +x[3])) / 86400000);
  }

  // ---------------------------------------------------------------- MVP gamificação (doc 07)
  // 1) Constância gentil -----------------------------------------------------
  function constanciaPadrao() {
    return { atual: 0, melhor: 0, ultimoDia: '', diasTotal: 0, respondidasHoje: 0, diaContagem: '' };
  }
  function normalizarConstancia(raw) {
    var c = constanciaPadrao();
    if (!raw || typeof raw !== 'object') return c;
    c.atual = clampInt(raw.atual, 0, 3650);
    c.melhor = clampInt(raw.melhor, 0, 3650);
    if (c.atual > c.melhor) c.melhor = c.atual;
    c.ultimoDia = /^\d{4}-\d{2}-\d{2}$/.test(raw.ultimoDia) ? raw.ultimoDia : '';
    c.diasTotal = clampInt(raw.diasTotal, 0, 100000);
    c.respondidasHoje = clampInt(raw.respondidasHoje, 0, 100000);
    c.diaContagem = /^\d{4}-\d{2}-\d{2}$/.test(raw.diaContagem) ? raw.diaContagem : '';
    return c;
  }

  /** Soma `n` perguntas apresentadas hoje. Ao chegar a 8 no dia, conta o dia de estudo.
   *  Distância entre dois dias de estudo: 1-2 dias mantém a sequência (1 folga grátis);
   *  3 ou mais recomeça em 1. Retorna { constancia, contouHoje, recomecou }. */
  function registrarEstudo(constancia, n, hoje) {
    var c = normalizarConstancia(constancia);
    if (c.diaContagem !== hoje) { c.diaContagem = hoje; c.respondidasHoje = 0; }
    c.respondidasHoje = Math.min(100000, c.respondidasHoje + clampInt(n, 0, 1000));
    var contou = false, recomecou = false;
    if (c.respondidasHoje >= CONSTANCIA_MIN_RESPOSTAS && c.ultimoDia !== hoje) {
      var gap = c.ultimoDia ? diasEntre(c.ultimoDia, hoje) : null;
      if (gap === null) c.atual = 1;                                  // primeiro dia
      else if (gap <= 0) { /* relógio voltou: não mexe */ }
      else if (gap <= CONSTANCIA_FOLGA_DIAS) c.atual += 1;
      else { c.atual = 1; recomecou = true; }
      if (gap === null || gap > 0) {
        c.ultimoDia = hoje; c.diasTotal += 1; contou = true;
        c.atual = Math.min(c.atual, 3650);
        if (c.atual > c.melhor) c.melhor = c.atual;
      }
    }
    return { constancia: c, contouHoje: contou, recomecou: recomecou };
  }

  /** Para exibir: sequência efetiva hoje (0 se já passou da folga) sem alterar dados. */
  function statusConstancia(constancia, hoje) {
    var c = normalizarConstancia(constancia);
    var gap = c.ultimoDia ? diasEntre(c.ultimoDia, hoje) : null;
    var quebrada = gap !== null && gap > CONSTANCIA_FOLGA_DIAS;
    return {
      atual: quebrada || gap === null ? 0 : c.atual,
      melhor: c.melhor, diasTotal: c.diasTotal,
      estudouHoje: c.ultimoDia === hoje,
      quebrada: quebrada
    };
  }

  // 2) Caderno de revisão ----------------------------------------------------
  function normalizarRevisao(raw) {
    var r = {};
    if (!raw || typeof raw !== 'object') return r;
    Object.keys(raw).forEach(function (k) {
      var v = raw[k];
      if (!/^\d{1,4}$/.test(k) || !v || typeof v !== 'object') return;
      r[k] = {
        erros: clampInt(v.erros, 0, 999),
        seguidos: clampInt(v.seguidos, 0, REVISAO_SAIDA_ACERTOS),
        ultimo: /^\d{4}-\d{2}-\d{2}$/.test(v.ultimo) ? v.ultimo : ''
      };
    });
    return podarRevisao(r);
  }
  function podarRevisao(r) {
    var chaves = Object.keys(r);
    if (chaves.length <= REVISAO_MAX_ITENS) return r;
    // fica com as mais recentes; em empate, as com mais erros
    chaves.sort(function (a, b) {
      if (r[a].ultimo !== r[b].ultimo) return r[a].ultimo < r[b].ultimo ? 1 : -1;
      if (r[a].erros !== r[b].erros) return r[b].erros - r[a].erros;
      return Number(a) - Number(b);
    });
    var out = {};
    chaves.slice(0, REVISAO_MAX_ITENS).forEach(function (k) { out[k] = r[k]; });
    return out;
  }

  /** Aplica uma sessão ao caderno. `itens` = [{qid, acertou, apresentada?}] (use corrigir().itens).
   *  Erro: entra/atualiza (erros+1, seguidos=0). Acerto de item do caderno: seguidos+1;
   *  ao chegar a 2 acertos (sessões diferentes, pois conta 1 por sessão) o item sai.
   *  Itens não apresentados são ignorados. */
  function aplicarSessaoRevisao(revisao, itens, hoje) {
    var r = normalizarRevisao(revisao), visto = {};
    (itens || []).forEach(function (it) {
      if (!it || it.apresentada === false) return;
      var k = String(it.qid);
      if (visto[k]) return; visto[k] = true;
      if (it.acertou) {
        if (r[k]) {
          r[k].seguidos += 1; r[k].ultimo = hoje;
          if (r[k].seguidos >= REVISAO_SAIDA_ACERTOS) delete r[k];
        }
      } else {
        var e = r[k] || { erros: 0, seguidos: 0, ultimo: hoje };
        e.erros = Math.min(999, e.erros + 1); e.seguidos = 0; e.ultimo = hoje;
        r[k] = e;
      }
    });
    return podarRevisao(r);
  }

  /** Sessão "Revisar": até 10 itens do caderno (mais erros primeiro), sem timer, sem pontuação. */
  function montarSessaoRevisao(dados, revisao, opts) {
    opts = opts || {};
    var rng = opts.rng || Math.random, max = opts.max || REVISAO_SESSAO;
    var todas = listaQuestoes(dados), r = normalizarRevisao(revisao);
    var porId = {}; todas.forEach(function (q) { porId[String(q.id)] = q; });
    var chaves = Object.keys(r).filter(function (k) { return porId[k]; });
    chaves.sort(function (a, b) {
      if (r[a].erros !== r[b].erros) return r[b].erros - r[a].erros;
      if (r[a].ultimo !== r[b].ultimo) return r[a].ultimo < r[b].ultimo ? -1 : 1;
      return Number(a) - Number(b);
    });
    var sorteadas = embaralhar(chaves.slice(0, max).map(function (k) { return porId[k]; }), rng);
    return { tipo: 'revisao', total: sorteadas.length, minAcertos: null, semTimer: true,
             perguntas: montarPerguntasVariadas(sorteadas, todas, rng) };
  }

  // 3) Medalhas de caminho (MVP = só as DERIVADAS do progresso: nada novo a gravar) ----
  var MEDALHAS_CATALOGO = (function () {
    var l = [], i;
    for (i = 0; i < ODUS; i++) l.push('odu-' + i);
    l.push('awozito-completo');
    CHAVES_NIVEL.forEach(function (k) { l.push('titulo-' + NIVEIS[k].titulo); });
    return l;
  })();

  function medalhasConquistadas(prog) {
    var p = normalizarProgresso(prog), ids = [];
    p.awoEtapasConcluidas.forEach(function (e) { ids.push('odu-' + e); });
    if (p.awoEtapasConcluidas.length === ODUS) ids.push('awozito-completo');
    CHAVES_NIVEL.forEach(function (k) { if (p.titulos.indexOf(NIVEIS[k].titulo) >= 0) ids.push('titulo-' + NIVEIS[k].titulo); });
    return ids;
  }
  function medalhasNovas(antes, depois) {
    var a = medalhasConquistadas(antes);
    return medalhasConquistadas(depois).filter(function (id) { return a.indexOf(id) < 0; });
  }

  return {
    // constantes
    ODUS: ODUS, PERGUNTAS_ETAPA: PERGUNTAS_ETAPA, PONTOS_ETAPA: PONTOS_ETAPA,
    SEGUNDOS_POR_PERGUNTA: SEGUNDOS_POR_PERGUNTA, ALERTA_SEGUNDOS: ALERTA_SEGUNDOS,
    TITULOS: TITULOS, NIVEIS: NIVEIS, CHAVES_NIVEL: CHAVES_NIVEL,
    MEDALHAS_CATALOGO: MEDALHAS_CATALOGO, REVISAO_MAX_ITENS: REVISAO_MAX_ITENS,
    // util
    criarRng: criarRng, embaralhar: embaralhar,
    // sessões e correção
    montarEtapaAwozito: montarEtapaAwozito, montarSessaoNivel: montarSessaoNivel,
    corrigir: corrigir, aprovadoNivel: aprovadoNivel, aprovadoAwozito: aprovadoAwozito,
    minAcertos: minAcertos,
    // progresso
    progressoPadrao: progressoPadrao, normalizarProgresso: normalizarProgresso,
    aplicarResultadoAwozito: aplicarResultadoAwozito, aplicarResultadoNivel: aplicarResultadoNivel,
    mesclarProgresso: mesclarProgresso, etapaLiberada: etapaLiberada, nivelLiberado: nivelLiberado,
    // título, pontuação, ranking
    calcularTitulo: calcularTitulo, calcularPontuacao: calcularPontuacao,
    linhaRanking: linhaRanking, ordenarRanking: ordenarRanking, nomeExibicao: nomeExibicao, GRAUS: GRAUS,
    pesoTitulo: pesoTitulo,
    // gamificação MVP
    hojeSP: hojeSP, diasEntre: diasEntre,
    constanciaPadrao: constanciaPadrao, normalizarConstancia: normalizarConstancia,
    registrarEstudo: registrarEstudo, statusConstancia: statusConstancia,
    normalizarRevisao: normalizarRevisao, aplicarSessaoRevisao: aplicarSessaoRevisao,
    montarSessaoRevisao: montarSessaoRevisao,
    medalhasConquistadas: medalhasConquistadas, medalhasNovas: medalhasNovas
  };
});
