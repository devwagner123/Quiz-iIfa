/* Ifáorí v2 - textos da interface. PT-BR (principal), ES (Cuba), EN (EUA).
   As máximas NÃO passam por aqui: ficam sempre em português.
   Marcadores {x} são substituídos por quem chama (ex.: t('quiz.progresso') -> troque {n} e {total}). */
(function () {
  var pt = {
    app: { nome: 'Odù Ifá', subtitulo: 'Estude Ifá jogando', idioma: 'Idioma', carregando: 'Carregando...', voltar: 'Voltar', cancelar: 'Cancelar', salvar: 'Salvar', confirmar: 'Confirmar', fechar: 'Fechar', sim: 'Sim', nao: 'Não', sair: 'Sair', tentarNovamente: 'Tentar novamente', semConexao: 'Sem conexão. Verifique a internet e tente de novo.' },
    login: { titulo: 'Entrar', email: 'E-mail', senha: 'Senha', mostrarSenha: 'Mostrar senha', ocultarSenha: 'Ocultar senha', entrar: 'Entrar', esqueci: 'Esqueci a senha', semConta: 'Ainda não tem conta?', criarConta: 'Criar conta' },
    cadastro: { titulo: 'Criar conta', nome: 'Nome', nomeAjuda: 'Como você aparece no ranking.', odu: 'Seu ODÚ (opcional)', oduAjuda: 'Aparece como "Nome — ODÚ".', email: 'E-mail', senha: 'Senha', confirmarSenha: 'Repita a senha', criar: 'Criar conta', jaTem: 'Já tem conta?', senhasDiferentes: 'As senhas não são iguais.', nomeObrigatorio: 'Informe seu nome.' },
    esqueci: { titulo: 'Recuperar senha', instrucao: 'Informe o e-mail da conta. Enviaremos um link para criar uma nova senha.', enviar: 'Enviar link', enviado: 'Link enviado. Confira sua caixa de entrada e o spam.', voltarLogin: 'Voltar para entrar' },
    espera: { titulo: 'Aguardando aprovação', texto: 'Seu cadastro foi recebido. O administrador precisa aprová-lo antes do seu primeiro acesso.', dica: 'Volte mais tarde ou toque em verificar.', verificar: 'Verificar agora', aindaPendente: 'Ainda aguardando aprovação.', recusadoTitulo: 'Cadastro não aprovado', recusadoTexto: 'O administrador não aprovou este cadastro. Fale com ele para saber mais.' },
    lobby: { titulo: 'Escolha seu caminho', awozito: 'Jogo dos ODÚs', awozitoDesc: '16 etapas, uma por ODÚ. Acerte as 16 perguntas para avançar.', niveis: 'Níveis', niveisDesc: 'Perguntas de ODÚs variados, sem tempo por pergunta.', etapaDisponivel: 'Disponível', etapaConcluida: 'Concluída', etapaBloqueada: 'Bloqueada', etapaBloqueadaAjuda: 'Conclua a etapa anterior para abrir.', etapaProgresso: 'Etapa {n} de 16', jogarDeNovo: 'Jogar de novo', melhor: 'Melhor: {n}/16', niveisBloqueados: 'Conclua o Jogo dos ODÚs para liberar os níveis.', iniciante: 'Iniciante', intermediario: 'Intermediário', avancado: 'Avançado', sabio: 'Sábio', metaNivel: '{q} perguntas, {p}% de acertos', tituloAtual: 'Seu título', semTitulo: 'Sem título ainda', comecar: 'Começar', continuar: 'Continuar' },
    quiz: { pergunta: 'Pergunta {n} de {total}', etapa: 'Etapa {n}: {odu}', nivel: 'Nível {nome}', tempoRestante: 'Tempo restante: {s} segundos', tempoGeral: 'Tempo total', acertos: 'Acertos: {n}', sair: 'Sair', sairConfirmaTitulo: 'Sair do jogo?', sairConfirmaTexto: 'O progresso desta tentativa será perdido.', continuarJogando: 'Continuar jogando', sairMesmo: 'Sair', pergunta_enunciado: 'A que ODÚ pertence esta máxima?', correto: 'Correto', incorreto: 'Incorreto', tempoEsgotou: 'O tempo acabou', proxima: 'Próxima', finalizar: 'Finalizar', escolha: 'Escolha uma alternativa' },
    resultado: { titulo: 'Resultado', aprovado: 'Aprovado', reprovado: 'Não foi dessa vez', etapaConcluida: 'Etapa concluída', recomecar: 'A etapa recomeça do início.', acertos: 'Acertos', percentual: 'Aproveitamento', tempo: 'Tempo', pontuacao: 'Pontuação', novoRecorde: 'Novo recorde', proximaEtapa: 'Próxima etapa', tentarDeNovo: 'Tentar de novo', voltarLobby: 'Voltar ao início', verRanking: 'Ver ranking', tituloConquistado: 'Título conquistado: {titulo}', metaNaoAtingida: 'Meta: {p}%. Você fez {f}%.', erroSalvar: 'Não foi possível salvar o resultado. Tente de novo.' },
    ranking: { titulo: 'Ranking', posicao: 'Posição', jogador: 'Jogador', titulo_col: 'Título', pontuacao: 'Pontos', etapas: 'Etapa {n}/16', tempo: 'Tempo', voce: 'Você', vazio: 'Ainda não há jogadores no ranking.', atualizar: 'Atualizar' },
    titulos: { awozito: 'Jogo dos ODÚs', iniciante: 'Iniciante', intermediario: 'Intermediário', avancado: 'Avançado', sabio: 'Sábio' },
    perfil: { titulo: 'Meu perfil', nome: 'Nome', odu: 'Seu ODÚ (opcional)', email: 'E-mail', salvar: 'Salvar alterações', salvo: 'Alterações salvas.', titulos: 'Títulos conquistados', partidas: 'Partidas jogadas', melhores: 'Melhores resultados', sair: 'Sair da conta', semAlteracoes: 'Nenhuma alteração para salvar.' },
    admin: { chaveNome: 'Chave do nome: {chave}', chaveDiverge: 'Atenção: a chave do nome não bate com o nome. Confira antes de aprovar.', titulo: 'Administração', pendentes: 'Aguardando aprovação', aprovados: 'Aprovados', recusados: 'Recusados', aprovar: 'Aprovar', recusar: 'Recusar', reaprovar: 'Aprovar de novo', excluir: 'Excluir jogador', excluirConfirma: 'Excluir {nome}? Apaga o perfil, o progresso e o ranking, e não pode ser desfeito. A conta de e-mail continua existindo: a pessoa pode entrar de novo e pedir novo cadastro. Para barrar de vez, use Recusar.', excluido: 'Jogador excluído.', aprovadoMsg: 'Cadastro aprovado.', recusadoMsg: 'Cadastro recusado.', nenhumPendente: 'Nenhum cadastro aguardando.', nenhumJogador: 'Nenhum jogador nesta lista.', cadastradoEm: 'Cadastro em {data}', buscar: 'Buscar por nome ou e-mail', semPermissao: 'Você não tem permissão de administrador.', abrir: 'Administração' },
    erros: { generico: 'Algo deu errado. Tente de novo.', campoObrigatorio: 'Preencha este campo.', emailInvalido: 'Informe um e-mail válido.', permissaoNegada: 'Você não tem permissão para esta ação.', naoEncontrado: 'Não encontrado.' },
  };

  var es = {
    app: { nome: 'Odù Ifá', subtitulo: 'Estudia Ifá jugando', idioma: 'Idioma', carregando: 'Cargando...', voltar: 'Volver', cancelar: 'Cancelar', salvar: 'Guardar', confirmar: 'Confirmar', fechar: 'Cerrar', sim: 'Sí', nao: 'No', sair: 'Salir', tentarNovamente: 'Intentar de nuevo', semConexao: 'Sin conexión. Revisa el internet e intenta otra vez.' },
    login: { titulo: 'Entrar', email: 'Correo electrónico', senha: 'Contraseña', mostrarSenha: 'Mostrar contraseña', ocultarSenha: 'Ocultar contraseña', entrar: 'Entrar', esqueci: 'Olvidé mi contraseña', semConta: '¿Todavía no tienes cuenta?', criarConta: 'Crear cuenta' },
    cadastro: { titulo: 'Crear cuenta', nome: 'Nombre', nomeAjuda: 'Cómo apareces en el ranking.', odu: 'Tu ODÚ (opcional)', oduAjuda: 'Aparece como "Nombre — ODÚ".', email: 'Correo electrónico', senha: 'Contraseña', confirmarSenha: 'Repite la contraseña', criar: 'Crear cuenta', jaTem: '¿Ya tienes cuenta?', senhasDiferentes: 'Las contraseñas no coinciden.', nomeObrigatorio: 'Escribe tu nombre.' },
    esqueci: { titulo: 'Recuperar contraseña', instrucao: 'Escribe el correo de tu cuenta. Te enviaremos un enlace para crear una contraseña nueva.', enviar: 'Enviar enlace', enviado: 'Enlace enviado. Revisa tu bandeja de entrada y el spam.', voltarLogin: 'Volver a entrar' },
    espera: { titulo: 'Esperando aprobación', texto: 'Recibimos tu registro. El administrador tiene que aprobarlo antes de tu primer acceso.', dica: 'Vuelve más tarde o toca verificar.', verificar: 'Verificar ahora', aindaPendente: 'Todavía esperando aprobación.', recusadoTitulo: 'Registro no aprobado', recusadoTexto: 'El administrador no aprobó este registro. Habla con él para saber más.' },
    lobby: { titulo: 'Elige tu camino', awozito: 'Juego de los ODÚs', awozitoDesc: '16 etapas, una por ODÚ. Acierta las 16 preguntas para avanzar.', niveis: 'Niveles', niveisDesc: 'Preguntas de ODÚs variados, sin tiempo por pregunta.', etapaDisponivel: 'Disponible', etapaConcluida: 'Completada', etapaBloqueada: 'Bloqueada', etapaBloqueadaAjuda: 'Completa la etapa anterior para abrirla.', etapaProgresso: 'Etapa {n} de 16', jogarDeNovo: 'Jugar otra vez', melhor: 'Mejor: {n}/16', niveisBloqueados: 'Completa el Juego de los ODÚs para abrir los niveles.', iniciante: 'Principiante', intermediario: 'Intermedio', avancado: 'Avanzado', sabio: 'Sabio', metaNivel: '{q} preguntas, {p}% de aciertos', tituloAtual: 'Tu título', semTitulo: 'Todavía sin título', comecar: 'Empezar', continuar: 'Continuar' },
    quiz: { pergunta: 'Pregunta {n} de {total}', etapa: 'Etapa {n}: {odu}', nivel: 'Nivel {nome}', tempoRestante: 'Tiempo restante: {s} segundos', tempoGeral: 'Tiempo total', acertos: 'Aciertos: {n}', sair: 'Salir', sairConfirmaTitulo: '¿Salir del juego?', sairConfirmaTexto: 'Se perderá el progreso de este intento.', continuarJogando: 'Seguir jugando', sairMesmo: 'Salir', pergunta_enunciado: '¿A qué ODÚ pertenece esta máxima?', correto: 'Correcto', incorreto: 'Incorrecto', tempoEsgotou: 'Se acabó el tiempo', proxima: 'Siguiente', finalizar: 'Finalizar', escolha: 'Elige una alternativa' },
    resultado: { titulo: 'Resultado', aprovado: 'Aprobado', reprovado: 'No fue esta vez', etapaConcluida: 'Etapa completada', recomecar: 'La etapa empieza de nuevo desde el principio.', acertos: 'Aciertos', percentual: 'Porcentaje', tempo: 'Tiempo', pontuacao: 'Puntuación', novoRecorde: 'Nuevo récord', proximaEtapa: 'Próxima etapa', tentarDeNovo: 'Intentar de nuevo', voltarLobby: 'Volver al inicio', verRanking: 'Ver ranking', tituloConquistado: 'Título obtenido: {titulo}', metaNaoAtingida: 'Meta: {p}%. Lograste {f}%.', erroSalvar: 'No se pudo guardar el resultado. Intenta otra vez.' },
    ranking: { titulo: 'Ranking', posicao: 'Posición', jogador: 'Jugador', titulo_col: 'Título', pontuacao: 'Puntos', etapas: 'Etapa {n}/16', tempo: 'Tiempo', voce: 'Tú', vazio: 'Todavía no hay jugadores en el ranking.', atualizar: 'Actualizar' },
    titulos: { awozito: 'Juego de los ODÚs', iniciante: 'Principiante', intermediario: 'Intermedio', avancado: 'Avanzado', sabio: 'Sabio' },
    perfil: { titulo: 'Mi perfil', nome: 'Nombre', odu: 'Tu ODÚ (opcional)', email: 'Correo electrónico', salvar: 'Guardar cambios', salvo: 'Cambios guardados.', titulos: 'Títulos obtenidos', partidas: 'Partidas jugadas', melhores: 'Mejores resultados', sair: 'Cerrar sesión', semAlteracoes: 'No hay cambios para guardar.' },
    admin: { chaveNome: 'Clave del nombre: {chave}', chaveDiverge: 'Atención: la clave del nombre no coincide con el nombre. Revisa antes de aprobar.', titulo: 'Administración', pendentes: 'Esperando aprobación', aprovados: 'Aprobados', recusados: 'Rechazados', aprovar: 'Aprobar', recusar: 'Rechazar', reaprovar: 'Aprobar otra vez', excluir: 'Eliminar jugador', excluirConfirma: '¿Eliminar a {nome}? Borra el perfil, el progreso y el ranking, y no se puede deshacer. La cuenta de correo sigue existiendo: la persona puede entrar de nuevo y pedir un nuevo registro. Para bloquearla del todo, usa Rechazar.', excluido: 'Jugador eliminado.', aprovadoMsg: 'Registro aprobado.', recusadoMsg: 'Registro rechazado.', nenhumPendente: 'Ningún registro en espera.', nenhumJogador: 'Ningún jugador en esta lista.', cadastradoEm: 'Registro el {data}', buscar: 'Buscar por nombre o correo', semPermissao: 'No tienes permiso de administrador.', abrir: 'Administración' },
    erros: { generico: 'Algo salió mal. Intenta otra vez.', campoObrigatorio: 'Llena este campo.', emailInvalido: 'Escribe un correo válido.', permissaoNegada: 'No tienes permiso para esta acción.', naoEncontrado: 'No encontrado.' },
  };

  var en = {
    app: { nome: 'Odù Ifá', subtitulo: 'Study Ifá by playing', idioma: 'Language', carregando: 'Loading...', voltar: 'Back', cancelar: 'Cancel', salvar: 'Save', confirmar: 'Confirm', fechar: 'Close', sim: 'Yes', nao: 'No', sair: 'Exit', tentarNovamente: 'Try again', semConexao: 'No connection. Check your internet and try again.' },
    login: { titulo: 'Sign in', email: 'Email', senha: 'Password', mostrarSenha: 'Show password', ocultarSenha: 'Hide password', entrar: 'Sign in', esqueci: 'Forgot password', semConta: "Don't have an account yet?", criarConta: 'Create account' },
    cadastro: { titulo: 'Create account', nome: 'Name', nomeAjuda: 'How you appear in the ranking.', odu: 'Your ODÙ (optional)', oduAjuda: 'Shown as "Name — ODÙ".', email: 'Email', senha: 'Password', confirmarSenha: 'Repeat password', criar: 'Create account', jaTem: 'Already have an account?', senhasDiferentes: "The passwords don't match.", nomeObrigatorio: 'Enter your name.' },
    esqueci: { titulo: 'Reset password', instrucao: "Enter your account email. We'll send a link to set a new password.", enviar: 'Send link', enviado: 'Link sent. Check your inbox and spam folder.', voltarLogin: 'Back to sign in' },
    espera: { titulo: 'Waiting for approval', texto: 'We received your registration. The administrator must approve it before your first sign-in.', dica: 'Come back later or tap check.', verificar: 'Check now', aindaPendente: 'Still waiting for approval.', recusadoTitulo: 'Registration not approved', recusadoTexto: 'The administrator did not approve this registration. Contact them to find out more.' },
    lobby: { titulo: 'Choose your path', awozito: 'ODÙ Game', awozitoDesc: '16 stages, one per ODÙ. Get all 16 questions right to advance.', niveis: 'Levels', niveisDesc: 'Questions from mixed ODÙs, no time limit per question.', etapaDisponivel: 'Available', etapaConcluida: 'Completed', etapaBloqueada: 'Locked', etapaBloqueadaAjuda: 'Complete the previous stage to unlock.', etapaProgresso: 'Stage {n} of 16', jogarDeNovo: 'Play again', melhor: 'Best: {n}/16', niveisBloqueados: 'Complete the ODÙ Game to unlock the levels.', iniciante: 'Beginner', intermediario: 'Intermediate', avancado: 'Advanced', sabio: 'Sage', metaNivel: '{q} questions, {p}% correct', tituloAtual: 'Your title', semTitulo: 'No title yet', comecar: 'Start', continuar: 'Continue' },
    quiz: { pergunta: 'Question {n} of {total}', etapa: 'Stage {n}: {odu}', nivel: '{nome} level', tempoRestante: 'Time left: {s} seconds', tempoGeral: 'Total time', acertos: 'Correct: {n}', sair: 'Exit', sairConfirmaTitulo: 'Leave the game?', sairConfirmaTexto: 'Progress in this attempt will be lost.', continuarJogando: 'Keep playing', sairMesmo: 'Exit', pergunta_enunciado: 'Which ODÙ does this maxim belong to?', correto: 'Correct', incorreto: 'Incorrect', tempoEsgotou: "Time's up", proxima: 'Next', finalizar: 'Finish', escolha: 'Choose an answer' },
    resultado: { titulo: 'Result', aprovado: 'Passed', reprovado: 'Not this time', etapaConcluida: 'Stage completed', recomecar: 'The stage starts over from the beginning.', acertos: 'Correct', percentual: 'Score rate', tempo: 'Time', pontuacao: 'Score', novoRecorde: 'New best', proximaEtapa: 'Next stage', tentarDeNovo: 'Try again', voltarLobby: 'Back to start', verRanking: 'View ranking', tituloConquistado: 'Title earned: {titulo}', metaNaoAtingida: 'Goal: {p}%. You scored {f}%.', erroSalvar: "Couldn't save your result. Try again." },
    ranking: { titulo: 'Ranking', posicao: 'Rank', jogador: 'Player', titulo_col: 'Title', pontuacao: 'Points', etapas: 'Stage {n}/16', tempo: 'Time', voce: 'You', vazio: 'No players in the ranking yet.', atualizar: 'Refresh' },
    titulos: { awozito: 'ODÙ Game', iniciante: 'Beginner', intermediario: 'Intermediate', avancado: 'Advanced', sabio: 'Sage' },
    perfil: { titulo: 'My profile', nome: 'Name', odu: 'Your ODÙ (optional)', email: 'Email', salvar: 'Save changes', salvo: 'Changes saved.', titulos: 'Titles earned', partidas: 'Games played', melhores: 'Best results', sair: 'Sign out', semAlteracoes: 'No changes to save.' },
    admin: { chaveNome: 'Name key: {chave}', chaveDiverge: 'Warning: the name key does not match the name. Check before approving.', titulo: 'Administration', pendentes: 'Waiting for approval', aprovados: 'Approved', recusados: 'Declined', aprovar: 'Approve', recusar: 'Decline', reaprovar: 'Approve again', excluir: 'Delete player', excluirConfirma: 'Delete {nome}? This erases the profile, progress and ranking and cannot be undone. The email account still exists: the person can sign in again and request a new registration. To block them for good, use Decline.', excluido: 'Player deleted.', aprovadoMsg: 'Registration approved.', recusadoMsg: 'Registration declined.', nenhumPendente: 'No registrations waiting.', nenhumJogador: 'No players in this list.', cadastradoEm: 'Registered on {data}', buscar: 'Search by name or email', semPermissao: "You don't have administrator permission.", abrir: 'Administration' },
    erros: { generico: 'Something went wrong. Try again.', campoObrigatorio: 'Fill in this field.', emailInvalido: 'Enter a valid email.', permissaoNegada: "You don't have permission for this action.", naoEncontrado: 'Not found.' },
  };

  window.I18N = { pt: pt, es: es, en: en };
  if (!window.LANG) window.LANG = 'pt';

  /* t('grupo.chave') ou t('authErro.auth/wrong-password'); fallback: pt, depois a própria chave. */
  window.t = function (chave) {
    var partes = String(chave).split('.');
    var grupo = partes.shift(), sub = partes.join('.');
    function achar(lang) {
      var g = window.I18N[lang] && window.I18N[lang][grupo];
      return g && typeof g[sub] === 'string' ? g[sub] : null;
    }
    var r = achar(window.LANG) || achar('pt');
    return r === null ? chave : r;
  };

})();

/* ---------------------------------------------------------------------------
   Agente 5 (Front-end): chaves ADICIONADAS. Só preenche o que falta (nunca sobrescreve).
   Grupos novos: err (códigos do auth.js/db.js), nav, msg (faixas e mensagens por ODÚ), gam.
   Grupos existentes ganharam chaves extras (app, cadastro, lobby, quiz, resultado, perfil, ranking, admin).
   --------------------------------------------------------------------------- */
(function () {
  var add = {
  pt: {
    app: { configPendente: 'Configuração pendente', configPendenteTexto: 'Preencha FIREBASE_CONFIG em app.js antes de publicar.', erroDados: 'Não foi possível carregar as máximas. Verifique a conexão.', conta: 'Conta', pular: 'Ir para o conteúdo' },
    nav: { principal: 'Navegação principal', inicio: 'Início', ranking: 'Ranking', perfil: 'Perfil', admin: 'Admin' },
    cadastro: { senhaAjuda8: 'Mínimo de 8 caracteres.', completarTitulo: 'Complete seu cadastro', completarTexto: 'Sua conta existe, mas o perfil não foi salvo. Confirme seus dados.', completar: 'Salvar cadastro' },
    lobby: { heroProxima: 'Próxima etapa', todasConcluidas: 'Todas as 16 etapas concluídas', awozitoCompleto: 'Jogo dos ODÚs completo. Os níveis estão abertos.', dica: 'Toque numa etapa concluída para jogar de novo. Sua melhor pontuação não diminui.', nivelBloqueadoSeq: 'Conquiste o título {titulo} para abrir.', metaTempo: 'Tempo total: {m} min', melhorNivel: 'Melhor: {n}/{q}', conquistado: 'Conquistado', nivelDisponivel: 'Disponível', jogar: 'Jogar', etapaRotulo: 'Etapa {n}: {odu}. {estado}' },
    quiz: { enunciadoCodigo: 'Qual código corresponde a esta máxima?', tempoGeralFim: 'O tempo geral acabou.', revisao: 'Revisão', tempoGeralRotulo: 'Tempo total restante: {t}', alternativas: 'Alternativas' },
    resultado: { etapaFalhou: 'Etapa não concluída', nivelAprovadoTitulo: 'Nível concluído', acertosDe: '{a} de {t} acertos', salvando: 'Salvando resultado...', salvo: 'Resultado salvo.', novaMedalha: 'Novo marco: {nome}', revisaoTitulo: 'Revisão concluída', revisaoTexto: 'As máximas que você acertar duas vezes seguidas saem do caderno.', jogarOutra: 'Revisar de novo', tempoEsgotadoNivel: 'O tempo geral acabou antes de terminar.' },
    ranking: { carregando: 'Carregando ranking...', erro: 'Não foi possível carregar o ranking.', pontos: '{n} pontos' },
    perfil: { medalhas: 'Marcos do caminho', conquistada: 'Conquistada', naoConquistada: 'Ainda não', nenhum: 'Nenhum ainda', melhorNivelLinha: '{nivel}: {n} pontos', semMelhor: 'Sem resultado' },
    gam: { constancia: 'Constância', diasSeguidos: '{n} dias de estudo seguidos', estudouHoje: 'Você estudou hoje.', comecar: 'Estude hoje para iniciar sua sequência.', quebrada: 'Retome quando puder. Seu melhor foi {n} dias.', melhor: 'Melhor sequência: {n} dias', caderno: 'Caderno de revisão', cadernoQtd: '{n} máximas para rever', cadernoVazio: 'Nenhuma máxima para rever. As que você errar aparecem aqui.', revisar: 'Revisar agora', medalhaOdu: 'Etapa {odu}', medalhaAwozito: 'Jogo dos ODÚs completo', medalhaTitulo: 'Título {titulo}' },
    err: {
      auth: { 'invalid-email': 'E-mail inválido. Confira como foi digitado.', 'wrong-password': 'Senha incorreta.', 'invalid-credential': 'E-mail ou senha incorretos.', 'user-not-found': 'Não existe conta com este e-mail.', 'email-in-use': 'Este e-mail já tem cadastro. Use Entrar ou recupere a senha.', 'weak-password': 'Senha fraca. Use pelo menos 8 caracteres.', 'too-many-requests': 'Muitas tentativas. Aguarde alguns minutos e tente de novo.', network: 'Sem conexão. Verifique a internet.', 'user-disabled': 'Esta conta foi desativada. Fale com o administrador.', 'not-signed-in': 'Você precisa entrar para continuar.', 'requires-recent-login': 'Por segurança, entre de novo para continuar.', unknown: 'Algo deu errado. Tente de novo.', 'not-initialized': 'O aplicativo ainda não está configurado. Avise o administrador.' },
      name: { invalid: 'Nome inválido. Use de 2 a 40 caracteres com letras ou números.', taken: 'Este nome já está em uso. Escolha outro.' },
      odu: { invalid: 'O ODÚ pode ter no máximo 40 caracteres.' },
      password: { short: 'A senha precisa ter pelo menos 8 caracteres.' },
      profile: { 'save-failed': 'Sua conta foi criada, mas o perfil não foi salvo. Toque em Salvar cadastro para tentar de novo.', exists: 'Este perfil já existe.', missing: 'Perfil não encontrado. Saia e entre de novo.' },
      db: { permission: 'Você não tem permissão para esta ação.', offline: 'Sem conexão com o servidor. Tente de novo.', unknown: 'Não foi possível concluir. Tente de novo.', contention: 'O servidor está ocupado. Tente de novo.' }
    },
    msg: {
      f1: 'Perfeito! Agora volte ao início — quem tudo sabe sempre encontra algo novo.',
      f2: 'Este é o momento certo para ensinar. Compartilhe seu conhecimento.',
      f3: 'Parabéns — seus afilhados estão muito bem em suas mãos!',
      f4: 'Cabeça boa! Seus clientes estão bem amparados pelo seu conhecimento.',
      f5: 'Parabéns — os estudos estão dando efeito! Siga em frente com confiança.',
      f6: 'Está no caminho certo! Continue praticando e os resultados virão.',
      f7: 'Tenta montar uma rotina de estudos para melhorar. A consistência é a chave!',
      f8: 'Precisa estudar mais. Volte às páginas e releia cada código com atenção.',
      f9: 'Ainda há um longo caminho de estudo pela frente. Cada leitura conta — continue!',
      s1_1: 'Eji-Ogbè fala alto! Você conhece sua obrigação. Ashé!', s1_2: 'Baba Ejiogbe aprova — sua cabeça está no lugar certo!', s1_3: 'Ogbe é luz. E sua luz brilhou hoje!',
      s2_1: 'Oyekú honrado! Você encarou a morte de frente e venceu.', s2_2: 'Baba Oyekú sorri — você conhece os segredos do silêncio.', s2_3: 'Quem conhece Oyekú conhece o ciclo da vida. Parabéns!',
      s3_1: 'Baba Iwori aprovado! Sua lógica é afiada como faca.', s3_2: 'Ìwòrì pede análise — e você analisou com maestria!', s3_3: 'A mente de Iwori é sua arma. E você a usou bem!',
      s4_1: 'Odi revelado! Os segredos da casa estão em suas mãos.', s4_2: 'Baba Odi guarda o ventre da terra — e você soube guardá-lo.', s4_3: 'A sorte está em sua casa. Você provou isso hoje!',
      s5_1: 'Baba Irosun coroado! Rei conhece suas obrigações.', s5_2: 'Irosun exige cuidado — e você cuidou de cada palavra.', s5_3: 'Sua coroa brilha! Irosun está satisfeito com você.',
      s6_1: 'Owonrin testado e aprovado! O dinheiro não é tudo — mas saber Ifá vale ouro.', s6_2: 'Baba Ojuani viu sua dedicação e abençoa seus passos.', s6_3: 'Quem não olha para frente fica para trás — você olhou!',
      s7_1: 'Baba Obara orgulhoso! Um rei sabe quando aprendeu.', s7_2: 'Obara nunca para de crescer — e você cresceu hoje!', s7_3: 'Ninguém sabe o que tem até perder. Você não perdeu nada!',
      s8_1: 'Okana testado! Elewá consente aos que se preparam.', s8_2: 'Baba Okana sorri — você sabe o que sabe e não pergunta o óbvio.', s8_3: 'Com calma você chegou ao destino. Okanran aprova!',
      s9_1: 'Ogunda aberto! Você abriu o caminho com sabedoria.', s9_2: 'Baba Ogunda seleciona os melhores — e você foi selecionado!', s9_3: 'Tenha bom princípio para ter bom fim. Ogunda testemunhou!',
      s10_1: 'Baba Osá reconhece sua inteligência! A manha venceu a força.', s10_2: 'Osá testado e aprovado — você conhece os segredos mais íntimos.', s10_3: 'Todos os seres são iguais — e você honrou cada um deles!',
      s11_1: 'Baba Ika satisfeito! O bem-estar parte de você mesmo.', s11_2: 'Ika aprovado — você soube guardar seus segredos e avançar.', s11_3: 'Quando os Awós se unem, ninguém pode contra eles. Você se uniu ao conhecimento!',
      s12_1: 'Otrupon revelado! A confiança é a base de tudo.', s12_2: 'Baba Otrupon viu sua obediência e levanta você agora!', s12_3: 'Quando um Awó cai, o outro levanta. Você se levantou!',
      s13_1: 'Baba Otura impressionado! Sabedoria é sua beleza.', s13_2: 'Com respeito e mente você venceu o inimigo da ignorância!', s13_3: 'A teimosia leva à morte — mas a sabedoria leva à vida. Você escolheu certo!',
      s14_1: 'Irete honrado! As mulheres de Orunmila sorriem para você.', s14_2: 'Baba Irete viu seu espírito dedicado — Ifá te guia!', s14_3: 'O Awó é um espírito dirigido por Ifá. E o seu foi dirigido muito bem!',
      s15_1: 'Baba Oshe discreto e aprovado! Os segredos estão seguros.', s15_2: 'Oshe viu sua discrição — a arte principal do Awó está em você.', s15_3: 'Até os reis precisam ser confirmados — e você foi confirmado!',
      s16_1: 'AWOZITO COMPLETO! As sementes caídas ao pé da árvore germinaram!', s16_2: 'Baba Ofun abençoa! Você nunca mais pensará que já sabe tudo.', s16_3: 'Olofin e Orunmila são os que tudo sabem — mas você chegou perto!',
      l1: 'Baba Ejiogbe é sua obrigação! Volte e estude mais.',
      l2: 'Oyekú não perdoa quem não se prepara. Tente novamente!',
      l3: 'Ìwòrì pede análise — analise melhor da próxima vez!',
      l4: 'A sorte do Awó está em sua casa. Fique em casa e estude!',
      l5: 'Irosun exige dedicação de rei. Você ainda não chegou lá.',
      l6: 'O dinheiro não é tudo — mas saber Ojuani é obrigação!',
      l7: 'Obara caiu! Levante-se e tente novamente.',
      l8: 'Okana não aceita despreparo. Estude e volte!',
      l9: 'Ogunda fecha o caminho para quem não se prepara!',
      l10: 'Osá disse: a inteligência sempre domina. Use a sua!',
      l11: 'Ika cobrou sua falta! Volte e pague com estudo.',
      l12: 'Otrupon não levanta quem não tenta. Tente!',
      l13: 'Otura exige respeito e mente. Afie a sua!',
      l14: 'Irete viu sua falta — os Awós se unem para não perder!',
      l15: 'Oshe não revela seus segredos para quem não estuda!',
      l16: 'Ofun viu tudo e não ficou satisfeito. Volte ao início!'
    }
  },
  es: {
    app: { configPendente: 'Configuración pendiente', configPendenteTexto: 'Completa FIREBASE_CONFIG en app.js antes de publicar.', erroDados: 'No se pudieron cargar las máximas. Revisa la conexión.', conta: 'Cuenta', pular: 'Ir al contenido' },
    nav: { principal: 'Navegación principal', inicio: 'Inicio', ranking: 'Ranking', perfil: 'Perfil', admin: 'Admin' },
    cadastro: { senhaAjuda8: 'Mínimo 8 caracteres.', completarTitulo: 'Completa tu registro', completarTexto: 'Tu cuenta existe, pero el perfil no se guardó. Confirma tus datos.', completar: 'Guardar registro' },
    lobby: { heroProxima: 'Próxima etapa', todasConcluidas: 'Las 16 etapas completadas', awozitoCompleto: 'Juego de los ODÚs completo. Los niveles están abiertos.', dica: 'Toca una etapa completada para jugarla otra vez. Tu mejor puntuación no baja.', nivelBloqueadoSeq: 'Gana el título {titulo} para abrirlo.', metaTempo: 'Tiempo total: {m} min', melhorNivel: 'Mejor: {n}/{q}', conquistado: 'Obtenido', nivelDisponivel: 'Disponible', jogar: 'Jugar', etapaRotulo: 'Etapa {n}: {odu}. {estado}' },
    quiz: { enunciadoCodigo: '¿Qué código corresponde a esta máxima?', tempoGeralFim: 'Se acabó el tiempo general.', revisao: 'Repaso', tempoGeralRotulo: 'Tiempo total restante: {t}', alternativas: 'Alternativas' },
    resultado: { etapaFalhou: 'Etapa no completada', nivelAprovadoTitulo: 'Nivel completado', acertosDe: '{a} de {t} aciertos', salvando: 'Guardando resultado...', salvo: 'Resultado guardado.', novaMedalha: 'Nuevo hito: {nome}', revisaoTitulo: 'Repaso completado', revisaoTexto: 'Las máximas que aciertes dos veces seguidas salen del cuaderno.', jogarOutra: 'Repasar otra vez', tempoEsgotadoNivel: 'El tiempo general se acabó antes de terminar.' },
    ranking: { carregando: 'Cargando ranking...', erro: 'No se pudo cargar el ranking.', pontos: '{n} puntos' },
    perfil: { medalhas: 'Hitos del camino', conquistada: 'Obtenida', naoConquistada: 'Todavía no', nenhum: 'Ninguno todavía', melhorNivelLinha: '{nivel}: {n} puntos', semMelhor: 'Sin resultado' },
    gam: { constancia: 'Constancia', diasSeguidos: '{n} días de estudio seguidos', estudouHoje: 'Hoy estudiaste.', comecar: 'Estudia hoy para iniciar tu racha.', quebrada: 'Retoma cuando puedas. Tu mejor racha fue de {n} días.', melhor: 'Mejor racha: {n} días', caderno: 'Cuaderno de repaso', cadernoQtd: '{n} máximas para repasar', cadernoVazio: 'Ninguna máxima para repasar. Las que falles aparecen aquí.', revisar: 'Repasar ahora', medalhaOdu: 'Etapa {odu}', medalhaAwozito: 'Juego de los ODÚs completo', medalhaTitulo: 'Título {titulo}' },
    err: {
      auth: { 'invalid-email': 'Correo inválido. Revisa cómo lo escribiste.', 'wrong-password': 'Contraseña incorrecta.', 'invalid-credential': 'Correo o contraseña incorrectos.', 'user-not-found': 'No existe una cuenta con este correo.', 'email-in-use': 'Este correo ya está registrado. Usa Entrar o recupera la contraseña.', 'weak-password': 'Contraseña débil. Usa al menos 8 caracteres.', 'too-many-requests': 'Demasiados intentos. Espera unos minutos e intenta otra vez.', network: 'Sin conexión. Revisa el internet.', 'user-disabled': 'Esta cuenta fue desactivada. Habla con el administrador.', 'not-signed-in': 'Tienes que entrar para continuar.', 'requires-recent-login': 'Por seguridad, vuelve a entrar para continuar.', unknown: 'Algo salió mal. Intenta otra vez.', 'not-initialized': 'La aplicación todavía no está configurada. Avisa al administrador.' },
      name: { invalid: 'Nombre inválido. Usa de 2 a 40 caracteres con letras o números.', taken: 'Este nombre ya está en uso. Elige otro.' },
      odu: { invalid: 'El ODÚ puede tener como máximo 40 caracteres.' },
      password: { short: 'La contraseña debe tener al menos 8 caracteres.' },
      profile: { 'save-failed': 'Tu cuenta se creó, pero el perfil no se guardó. Toca Guardar registro para intentar otra vez.', exists: 'Este perfil ya existe.', missing: 'Perfil no encontrado. Sal y vuelve a entrar.' },
      db: { permission: 'No tienes permiso para esta acción.', offline: 'Sin conexión con el servidor. Intenta otra vez.', unknown: 'No se pudo completar. Intenta otra vez.', contention: 'El servidor está ocupado. Intenta otra vez.' }
    },
    msg: {
      f1: '¡Perfecto! Ahora vuelve al inicio: quien todo lo sabe siempre encuentra algo nuevo.',
      f2: 'Este es el momento justo para enseñar. Comparte tu conocimiento.',
      f3: '¡Felicidades: tus ahijados están muy bien en tus manos!',
      f4: '¡Buena cabeza! Tus clientes están bien amparados por tu conocimiento.',
      f5: '¡Felicidades: el estudio está dando efecto! Sigue adelante con confianza.',
      f6: '¡Vas por buen camino! Sigue practicando y los resultados llegarán.',
      f7: 'Intenta armar una rutina de estudio para mejorar. ¡La constancia es la clave!',
      f8: 'Necesitas estudiar más. Vuelve a las páginas y relee cada código con atención.',
      f9: 'Todavía queda un largo camino de estudio por delante. Cada lectura cuenta: ¡sigue!',
      s1_1: '¡Eji-Ogbè habla fuerte! Conoces tu obligación. ¡Ashé!', s1_2: 'Baba Ejiogbe aprueba: ¡tu cabeza está en su lugar!', s1_3: 'Ogbe es luz. ¡Y tu luz brilló hoy!',
      s2_1: '¡Oyekú honrado! Enfrentaste a la muerte y venciste.', s2_2: 'Baba Oyekú sonríe: conoces los secretos del silencio.', s2_3: 'Quien conoce Oyekú conoce el ciclo de la vida. ¡Felicidades!',
      s3_1: '¡Baba Iwori aprobado! Tu lógica es afilada como un cuchillo.', s3_2: 'Ìwòrì pide análisis, ¡y analizaste con maestría!', s3_3: 'La mente de Iwori es tu arma. ¡Y la usaste bien!',
      s4_1: '¡Odi revelado! Los secretos de la casa están en tus manos.', s4_2: 'Baba Odi guarda el vientre de la tierra, y supiste guardarlo.', s4_3: 'La suerte está en tu casa. ¡Lo probaste hoy!',
      s5_1: '¡Baba Irosun coronado! El rey conoce sus obligaciones.', s5_2: 'Irosun exige cuidado, y cuidaste cada palabra.', s5_3: '¡Tu corona brilla! Irosun está satisfecho contigo.',
      s6_1: '¡Owonrin probado y aprobado! El dinero no lo es todo, pero saber Ifá vale oro.', s6_2: 'Baba Ojuani vio tu dedicación y bendice tus pasos.', s6_3: 'Quien no mira hacia adelante se queda atrás. ¡Tú miraste!',
      s7_1: '¡Baba Obara orgulloso! Un rey sabe cuándo aprendió.', s7_2: 'Obara nunca deja de crecer. ¡Y hoy creciste!', s7_3: 'Nadie sabe lo que tiene hasta que lo pierde. ¡Tú no perdiste nada!',
      s8_1: '¡Okana probado! Elewá consiente a quienes se preparan.', s8_2: 'Baba Okana sonríe: sabes lo que sabes y no preguntas lo obvio.', s8_3: 'Con calma llegaste al destino. ¡Okanran aprueba!',
      s9_1: '¡Ogunda abierto! Abriste el camino con sabiduría.', s9_2: 'Baba Ogunda selecciona a los mejores, ¡y tú fuiste seleccionado!', s9_3: 'Ten buen principio para tener buen final. ¡Ogunda fue testigo!',
      s10_1: '¡Baba Osá reconoce tu inteligencia! La astucia venció a la fuerza.', s10_2: 'Osá probado y aprobado: conoces los secretos más íntimos.', s10_3: 'Todos los seres son iguales, ¡y honraste a cada uno de ellos!',
      s11_1: '¡Baba Ika satisfecho! El bienestar parte de uno mismo.', s11_2: 'Ika aprobado: supiste guardar tus secretos y avanzar.', s11_3: 'Cuando los Awós se unen, nadie puede contra ellos. ¡Te uniste al conocimiento!',
      s12_1: '¡Otrupon revelado! La confianza es la base de todo.', s12_2: 'Baba Otrupon vio tu obediencia, ¡y ahora te levanta!', s12_3: 'Cuando un Awó cae, el otro lo levanta. ¡Tú te levantaste!',
      s13_1: '¡Baba Otura impresionado! La sabiduría es tu belleza.', s13_2: 'Con respeto y mente venciste al enemigo de la ignorancia.', s13_3: 'La terquedad lleva a la muerte, pero la sabiduría lleva a la vida. ¡Elegiste bien!',
      s14_1: '¡Irete honrado! Las mujeres de Orunmila te sonríen.', s14_2: 'Baba Irete vio tu espíritu dedicado: ¡Ifá te guía!', s14_3: 'El Awó es un espíritu dirigido por Ifá. ¡Y el tuyo fue muy bien dirigido!',
      s15_1: '¡Baba Oshe discreto y aprobado! Los secretos están seguros.', s15_2: 'Oshe vio tu discreción: el arte principal del Awó está en ti.', s15_3: 'Hasta los reyes necesitan ser confirmados, ¡y tú fuiste confirmado!',
      s16_1: '¡AWOZITO COMPLETO! ¡Las semillas caídas al pie del árbol germinaron!', s16_2: '¡Baba Ofun bendice! Nunca más pensarás que ya lo sabes todo.', s16_3: 'Olofin y Orunmila son quienes todo lo saben, ¡pero tú llegaste cerca!',
      l1: '¡Baba Ejiogbe es tu obligación! Vuelve y estudia más.',
      l2: 'Oyekú no perdona a quien no se prepara. ¡Inténtalo otra vez!',
      l3: 'Ìwòrì pide análisis. ¡Analiza mejor la próxima vez!',
      l4: 'La suerte del Awó está en su casa. ¡Quédate en casa y estudia!',
      l5: 'Irosun exige dedicación de rey. Todavía no llegaste ahí.',
      l6: 'El dinero no lo es todo, ¡pero saber Ojuani es obligación!',
      l7: '¡Obara cayó! Levántate e inténtalo otra vez.',
      l8: 'Okana no acepta la falta de preparación. ¡Estudia y vuelve!',
      l9: '¡Ogunda cierra el camino a quien no se prepara!',
      l10: 'Osá dijo: la inteligencia siempre domina. ¡Usa la tuya!',
      l11: '¡Ika cobró tu falta! Vuelve y paga con estudio.',
      l12: 'Otrupon no levanta a quien no lo intenta. ¡Inténtalo!',
      l13: 'Otura exige respeto y mente. ¡Afila la tuya!',
      l14: 'Irete vio tu falta: ¡los Awós se unen para no perder!',
      l15: '¡Oshe no revela sus secretos a quien no estudia!',
      l16: 'Ofun lo vio todo y no quedó satisfecho. ¡Vuelve al inicio!'
    }
  },
  en: {
    app: { configPendente: 'Setup pending', configPendenteTexto: 'Fill in FIREBASE_CONFIG in app.js before publishing.', erroDados: "Couldn't load the maxims. Check your connection.", conta: 'Account', pular: 'Skip to content' },
    nav: { principal: 'Main navigation', inicio: 'Home', ranking: 'Ranking', perfil: 'Profile', admin: 'Admin' },
    cadastro: { senhaAjuda8: 'At least 8 characters.', completarTitulo: 'Complete your registration', completarTexto: "Your account exists, but your profile wasn't saved. Confirm your details.", completar: 'Save registration' },
    lobby: { heroProxima: 'Next stage', todasConcluidas: 'All 16 stages completed', awozitoCompleto: 'ODÙ Game complete. The levels are open.', dica: 'Tap a completed stage to play it again. Your best score never goes down.', nivelBloqueadoSeq: 'Earn the {titulo} title to unlock.', metaTempo: 'Total time: {m} min', melhorNivel: 'Best: {n}/{q}', conquistado: 'Earned', nivelDisponivel: 'Available', jogar: 'Play', etapaRotulo: 'Stage {n}: {odu}. {estado}' },
    quiz: { enunciadoCodigo: 'Which code matches this maxim?', tempoGeralFim: 'The total time is up.', revisao: 'Review', tempoGeralRotulo: 'Total time left: {t}', alternativas: 'Answers' },
    resultado: { etapaFalhou: 'Stage not completed', nivelAprovadoTitulo: 'Level completed', acertosDe: '{a} of {t} correct', salvando: 'Saving result...', salvo: 'Result saved.', novaMedalha: 'New milestone: {nome}', revisaoTitulo: 'Review complete', revisaoTexto: 'Maxims you get right twice in a row leave the notebook.', jogarOutra: 'Review again', tempoEsgotadoNivel: 'The total time ran out before you finished.' },
    ranking: { carregando: 'Loading ranking...', erro: "Couldn't load the ranking.", pontos: '{n} points' },
    perfil: { medalhas: 'Path milestones', conquistada: 'Earned', naoConquistada: 'Not yet', nenhum: 'None yet', melhorNivelLinha: '{nivel}: {n} points', semMelhor: 'No result' },
    gam: { constancia: 'Consistency', diasSeguidos: '{n} days of study in a row', estudouHoje: 'You studied today.', comecar: 'Study today to start your streak.', quebrada: 'Pick it up when you can. Your best was {n} days.', melhor: 'Best streak: {n} days', caderno: 'Review notebook', cadernoQtd: '{n} maxims to review', cadernoVazio: 'No maxims to review. The ones you miss appear here.', revisar: 'Review now', medalhaOdu: 'Stage {odu}', medalhaAwozito: 'ODÙ Game complete', medalhaTitulo: '{titulo} title' },
    err: {
      auth: { 'invalid-email': 'Invalid email. Check how it was typed.', 'wrong-password': 'Wrong password.', 'invalid-credential': 'Incorrect email or password.', 'user-not-found': 'No account exists with this email.', 'email-in-use': 'This email is already registered. Sign in or reset your password.', 'weak-password': 'Weak password. Use at least 8 characters.', 'too-many-requests': 'Too many attempts. Wait a few minutes and try again.', network: 'No connection. Check your internet.', 'user-disabled': 'This account has been disabled. Contact the administrator.', 'not-signed-in': 'You need to sign in to continue.', 'requires-recent-login': 'For security, sign in again to continue.', unknown: 'Something went wrong. Try again.', 'not-initialized': "The app isn't set up yet. Let the administrator know." },
      name: { invalid: 'Invalid name. Use 2 to 40 characters with letters or numbers.', taken: 'This name is already taken. Choose another.' },
      odu: { invalid: 'The ODÙ can have at most 40 characters.' },
      password: { short: 'The password must have at least 8 characters.' },
      profile: { 'save-failed': "Your account was created, but your profile wasn't saved. Tap Save registration to try again.", exists: 'This profile already exists.', missing: 'Profile not found. Sign out and back in.' },
      db: { permission: "You don't have permission for this action.", offline: 'No connection to the server. Try again.', unknown: "Couldn't finish. Try again.", contention: 'The server is busy. Try again.' }
    },
    msg: {
      f1: 'Perfect! Now go back to the start: whoever knows everything always finds something new.',
      f2: 'This is the right moment to teach. Share your knowledge.',
      f3: 'Congratulations: your godchildren are in very good hands!',
      f4: 'Good head! Your clients are well looked after by your knowledge.',
      f5: 'Congratulations: the study is paying off! Move forward with confidence.',
      f6: 'You are on the right track! Keep practicing and the results will come.',
      f7: 'Try to build a study routine to improve. Consistency is the key!',
      f8: 'You need to study more. Go back to the pages and reread each code carefully.',
      f9: 'There is still a long road of study ahead. Every reading counts: keep going!',
      s1_1: 'Eji-Ogbè speaks loud! You know your obligation. Ashé!', s1_2: 'Baba Ejiogbe approves: your head is in the right place!', s1_3: 'Ogbe is light. And your light shone today!',
      s2_1: 'Oyekú honored! You faced death head-on and won.', s2_2: 'Baba Oyekú smiles: you know the secrets of silence.', s2_3: 'Whoever knows Oyekú knows the cycle of life. Congratulations!',
      s3_1: 'Baba Iwori approved! Your logic is sharp as a knife.', s3_2: 'Ìwòrì asks for analysis, and you analyzed with mastery!', s3_3: 'The mind of Iwori is your weapon. And you used it well!',
      s4_1: 'Odi revealed! The secrets of the house are in your hands.', s4_2: 'Baba Odi guards the belly of the earth, and you knew how to guard it.', s4_3: 'Luck is in your house. You proved it today!',
      s5_1: 'Baba Irosun crowned! A king knows his obligations.', s5_2: 'Irosun demands care, and you cared for every word.', s5_3: 'Your crown shines! Irosun is pleased with you.',
      s6_1: 'Owonrin tested and approved! Money is not everything, but knowing Ifá is worth gold.', s6_2: 'Baba Ojuani saw your dedication and blesses your steps.', s6_3: 'Whoever does not look ahead falls behind. You looked ahead!',
      s7_1: 'Baba Obara is proud! A king knows when he has learned.', s7_2: 'Obara never stops growing, and you grew today!', s7_3: 'No one knows what they have until they lose it. You lost nothing!',
      s8_1: 'Okana tested! Elewá consents to those who prepare.', s8_2: 'Baba Okana smiles: you know what you know and do not ask the obvious.', s8_3: 'With calm you reached the destination. Okanran approves!',
      s9_1: 'Ogunda opened! You opened the way with wisdom.', s9_2: 'Baba Ogunda selects the best, and you were selected!', s9_3: 'Have a good beginning to have a good end. Ogunda bore witness!',
      s10_1: 'Baba Osá recognizes your intelligence! Cunning beat strength.', s10_2: 'Osá tested and approved: you know the most intimate secrets.', s10_3: 'All beings are equal, and you honored each one of them!',
      s11_1: 'Baba Ika is satisfied! Well-being starts from oneself.', s11_2: 'Ika approved: you knew how to keep your secrets and move on.', s11_3: 'When the Awós unite, no one can stand against them. You united with knowledge!',
      s12_1: 'Otrupon revealed! Trust is the foundation of everything.', s12_2: 'Baba Otrupon saw your obedience and lifts you up now!', s12_3: 'When one Awó falls, another lifts him. You rose!',
      s13_1: 'Baba Otura impressed! Wisdom is your beauty.', s13_2: 'With respect and mind you defeated the enemy of ignorance!', s13_3: 'Stubbornness leads to death, but wisdom leads to life. You chose right!',
      s14_1: 'Irete honored! The wives of Orunmila smile at you.', s14_2: 'Baba Irete saw your dedicated spirit: Ifá guides you!', s14_3: 'The Awó is a spirit directed by Ifá. And yours was directed very well!',
      s15_1: 'Baba Oshe discreet and approved! The secrets are safe.', s15_2: 'Oshe saw your discretion: the main art of the Awó is in you.', s15_3: 'Even kings need to be confirmed, and you were confirmed!',
      s16_1: 'AWOZITO COMPLETE! The seeds fallen at the foot of the tree have sprouted!', s16_2: 'Baba Ofun blesses you! You will never again think you already know everything.', s16_3: 'Olofin and Orunmila are the ones who know everything, but you came close!',
      l1: 'Baba Ejiogbe is your obligation! Go back and study more.',
      l2: 'Oyekú does not forgive those who do not prepare. Try again!',
      l3: 'Ìwòrì asks for analysis. Analyze better next time!',
      l4: 'The Awó\'s luck is in his home. Stay home and study!',
      l5: 'Irosun demands a king\'s dedication. You are not there yet.',
      l6: 'Money is not everything, but knowing Ojuani is an obligation!',
      l7: 'Obara has fallen! Get up and try again.',
      l8: 'Okana does not accept lack of preparation. Study and come back!',
      l9: 'Ogunda closes the way to those who do not prepare!',
      l10: 'Osá said: intelligence always prevails. Use yours!',
      l11: 'Ika charged you for your absence! Go back and pay with study.',
      l12: 'Otrupon does not lift those who do not try. Try!',
      l13: 'Otura demands respect and mind. Sharpen yours!',
      l14: 'Irete saw your failing: the Awós unite so as not to lose!',
      l15: 'Oshe does not reveal his secrets to those who do not study!',
      l16: 'Ofun saw everything and was not satisfied. Go back to the start!'
    }
  }};
  ['pt', 'es', 'en'].forEach(function (lang) {
    var alvo = window.I18N[lang];
    Object.keys(add[lang]).forEach(function (g) {
      var src = add[lang][g];
      if (g === 'err') {
        /* err.auth.xxx -> grupo 'err', chave 'auth.xxx' (o t() separa só no primeiro ponto) */
        alvo.err = alvo.err || {};
        Object.keys(src).forEach(function (sub) {
          Object.keys(src[sub]).forEach(function (k) { if (!(sub + '.' + k in alvo.err)) alvo.err[sub + '.' + k] = src[sub][k]; });
        });
        return;
      }
      alvo[g] = alvo[g] || {};
      Object.keys(src).forEach(function (k) { if (!(k in alvo[g])) alvo[g][k] = src[k]; });
    });
  });
})();

/* Melhorias (rodada 2): aviso de pendentes, modo estudo, erro didático, cadastro mais claro. Grupo novo: mel. */
(function () {
  var mel = {
    pt: {
      semTituloRank: 'Sem título ainda', ultimaJogada: 'Última jogada: {a}/{t} acertos',
      certaEra: 'A resposta certa era:', pendentesAviso: '{n} cadastro(s) aguardando sua aprovação', pendentesVer: 'Ver cadastros',
      avisarAdmin: 'Avisar o administrador', avisarMsg: 'Olá! Criei minha conta no Odù Ifá com o nome {nome} e o e-mail {email}. Pode aprovar, por favor?',
      avisarAjuda: 'Abre o WhatsApp com uma mensagem pronta. Escolha o contato do administrador.',
      estudo: 'Modo estudo', estudoDesc: 'Leia as 16 máximas de cada ODÚ, sem tempo e sem pontuação.', estudoTitulo: 'Estudar', estudoEscolha: 'Escolha um ODÚ para ler',
      estudoVoltar: 'Voltar à lista', estudoJogar: 'Jogar esta etapa', estudoQtd: '16 máximas', estudoCodigo: 'Código: {codigo}',
      nomeExemplo: 'Ex.: Wagner', nomeRanking: 'Este nome aparece para todos no ranking. Use o nome pelo qual os irmãos te conhecem.',
      emailReal: 'Use um e-mail real: é nele que chega o link para recuperar a senha.', aprovacao: 'Depois de criar a conta, o administrador precisa aprovar seu acesso.'
    },
    es: {
      semTituloRank: 'Todavía sin título', ultimaJogada: 'Última jugada: {a}/{t} aciertos',
      certaEra: 'La respuesta correcta era:', pendentesAviso: '{n} registro(s) esperando tu aprobación', pendentesVer: 'Ver registros',
      avisarAdmin: 'Avisar al administrador', avisarMsg: '¡Hola! Creé mi cuenta en Odù Ifá con el nombre {nome} y el correo {email}. ¿Puedes aprobarla, por favor?',
      avisarAjuda: 'Abre WhatsApp con un mensaje listo. Elige el contacto del administrador.',
      estudo: 'Modo estudio', estudoDesc: 'Lee las 16 máximas de cada ODÚ, sin tiempo y sin puntuación.', estudoTitulo: 'Estudiar', estudoEscolha: 'Elige un ODÚ para leer',
      estudoVoltar: 'Volver a la lista', estudoJogar: 'Jugar esta etapa', estudoQtd: '16 máximas', estudoCodigo: 'Código: {codigo}',
      nomeExemplo: 'Ej.: Wagner', nomeRanking: 'Este nombre lo ven todos en el ranking. Usa el nombre con el que te conocen los hermanos.',
      emailReal: 'Usa un correo real: ahí llega el enlace para recuperar la contraseña.', aprovacao: 'Después de crear la cuenta, el administrador debe aprobar tu acceso.'
    },
    en: {
      semTituloRank: 'No title yet', ultimaJogada: 'Last game: {a}/{t} correct',
      certaEra: 'The correct answer was:', pendentesAviso: '{n} registration(s) waiting for your approval', pendentesVer: 'View registrations',
      avisarAdmin: 'Notify the administrator', avisarMsg: 'Hi! I created my Odù Ifá account with the name {nome} and the email {email}. Could you approve it, please?',
      avisarAjuda: 'Opens WhatsApp with a ready message. Pick the administrator\'s contact.',
      estudo: 'Study mode', estudoDesc: 'Read the 16 maxims of each ODÙ, with no timer and no score.', estudoTitulo: 'Study', estudoEscolha: 'Choose an ODÙ to read',
      estudoVoltar: 'Back to the list', estudoJogar: 'Play this stage', estudoQtd: '16 maxims', estudoCodigo: 'Code: {codigo}',
      nomeExemplo: 'E.g.: Wagner', nomeRanking: 'Everyone sees this name in the ranking. Use the name your brothers know you by.',
      emailReal: 'Use a real email: the password reset link is sent there.', aprovacao: 'After you create the account, the administrator must approve your access.'
    }
  };
  ['pt', 'es', 'en'].forEach(function (l) { window.I18N[l].mel = mel[l]; });
})();

/* Rodada 3: grau (Àwòfákán, Apètèbí, Oba Oriaté, Babalawo) no cadastro, perfil, admin e ranking. */
(function () {
  var t = {
    pt: { grau: 'Quem você é na religião', grauEscolha: 'Escolha uma opção', grauAjuda: 'Aparece no ranking ao lado do seu nome. Depois de salvo, só o administrador altera.', grauObrigatorio: 'Escolha quem você é: Àwòfákán, Apètèbí, Oba Oriaté ou Babalawo.', grauFixo: 'Só o administrador altera.', grauSalvo: 'Grau atualizado.', erroGrau: 'Grau inválido.' },
    es: { grau: 'Quién eres en la religión', grauEscolha: 'Elige una opción', grauAjuda: 'Aparece en el ranking junto a tu nombre. Una vez guardado, solo el administrador lo cambia.', grauObrigatorio: 'Elige quién eres: Àwòfákán, Apètèbí, Oba Oriaté o Babalawo.', grauFixo: 'Solo el administrador lo cambia.', grauSalvo: 'Grado actualizado.', erroGrau: 'Grado inválido.' },
    en: { grau: 'Who you are in the religion', grauEscolha: 'Choose an option', grauAjuda: 'Shown in the ranking next to your name. Once saved, only the administrator can change it.', grauObrigatorio: 'Choose who you are: Àwòfákán, Apètèbí, Oba Oriaté or Babalawo.', grauFixo: 'Only the administrator can change it.', grauSalvo: 'Rank updated.', erroGrau: 'Invalid rank.' }
  };
  ['pt', 'es', 'en'].forEach(function (l) {
    var m = window.I18N[l].mel;
    ['grau', 'grauEscolha', 'grauAjuda', 'grauObrigatorio', 'grauFixo', 'grauSalvo'].forEach(function (k) { m[k] = t[l][k]; });
    var e = window.I18N[l].err = window.I18N[l].err || {};
    e.grau = { invalid: t[l].erroGrau };
  });
})();

(function () {
  var t = {
    pt: ['WhatsApp (opcional)', 'Só o administrador vê. Serve para avisar da aprovação. Com DDD, ex.: 16 99999-9999.', 'WhatsApp inválido. Use DDD + número.'],
    es: ['WhatsApp (opcional)', 'Solo lo ve el administrador. Sirve para avisar de la aprobación. Con código de área.', 'WhatsApp inválido. Usa código de área + número.'],
    en: ['WhatsApp (optional)', 'Only the administrator sees it. Used to notify you of approval. Include area code.', 'Invalid WhatsApp. Use area code + number.']
  };
  ['pt', 'es', 'en'].forEach(function (l) {
    window.I18N[l].mel.whats = t[l][0]; window.I18N[l].mel.whatsAjuda = t[l][1];
    window.I18N[l].err.whats = { invalid: t[l][2] };
  });
})();

(function () {
  var t = {
    pt: { navAwozito: 'Jogo dos ODÚs', navTradicao: 'Tradição', tradTitulo: 'Tradição Ifá Afro-Cubana', tradDesc: 'Quiz de estudo sobre a história, os fundamentos e os grandes sacerdotes da nossa linhagem. Para toda a família de iniciados.', tradEmBreve: 'Em preparação', tradEmBreveDesc: 'As perguntas estão sendo revisadas. Em breve você joga aqui.', tradRodape: 'Base de pesquisa: Livreta Básica de Ifá, Egbé Ifáorí.' },
    es: { navAwozito: 'Juego de ODÚs', navTradicao: 'Tradición', tradTitulo: 'Tradición de Ifá Afrocubana', tradDesc: 'Quiz de estudio sobre la historia, los fundamentos y los grandes sacerdotes de nuestro linaje. Para toda la familia de iniciados.', tradEmBreve: 'En preparación', tradEmBreveDesc: 'Las preguntas se están revisando. Pronto podrás jugar aquí.', tradRodape: 'Base de investigación: Livreta Básica de Ifá, Egbé Ifáorí.' },
    en: { navAwozito: 'ODÙ Game', navTradicao: 'Tradition', tradTitulo: 'Afro-Cuban Ifá Tradition', tradDesc: 'A study quiz on the history, foundations and great priests of our lineage. For the whole family of initiates.', tradEmBreve: 'Coming soon', tradEmBreveDesc: 'The questions are being reviewed. You will be able to play here soon.', tradRodape: 'Research base: Livreta Básica de Ifá, Egbé Ifáorí.' }
  };
  ['pt', 'es', 'en'].forEach(function (l) { Object.keys(t[l]).forEach(function (k) { window.I18N[l].mel[k] = t[l][k]; }); });
})();
