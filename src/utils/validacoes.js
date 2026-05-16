/**
 * Validação de dados para schemas
 */

/**
 * Valida dados de um time
 * @param {object} time - Objeto do time a validar
 * @returns {object} { valido: boolean, erros: array }
 */
function validarTime(time) {
  const erros = [];

  if (!time.nomeEquipe || typeof time.nomeEquipe !== 'string' || time.nomeEquipe.trim() === '') {
    erros.push('Nome da equipe é obrigatório e deve ser texto');
  }

  if (!time.timeRoleId || typeof time.timeRoleId !== 'string' || time.timeRoleId.trim() === '') {
    erros.push('ID do role do time é obrigatório');
  }

  if (!time.userId || typeof time.userId !== 'string' || time.userId.trim() === '') {
    erros.push('ID do usuário é obrigatório');
  }

  if (typeof time.pontos !== 'number' || time.pontos < 0) {
    erros.push('Pontos deve ser número não-negativo');
  }

  if (typeof time.golsPro !== 'number' || time.golsPro < 0) {
    erros.push('Gols pro deve ser número não-negativo');
  }

  if (typeof time.golsContra !== 'number' || time.golsContra < 0) {
    erros.push('Gols contra deve ser número não-negativo');
  }

  if (typeof time.vitorias !== 'number' || time.vitorias < 0) {
    erros.push('Vitórias deve ser número não-negativo');
  }

  if (typeof time.empates !== 'number' || time.empates < 0) {
    erros.push('Empates deve ser número não-negativo');
  }

  if (typeof time.derrotas !== 'number' || time.derrotas < 0) {
    erros.push('Derrotas deve ser número não-negativo');
  }

  return {
    valido: erros.length === 0,
    erros
  };
}

/**
 * Valida dados de uma partida
 * @param {object} partida - Objeto da partida a validar
 * @returns {object} { valido: boolean, erros: array }
 */
function validarPartida(partida) {
  const erros = [];

  if (!partida.guildId || typeof partida.guildId !== 'string') {
    erros.push('Guild ID é obrigatório');
  }

  if (!partida.timeA || !partida.timeA.timeRoleId) {
    erros.push('Time A com role ID é obrigatório');
  }

  if (!partida.timeB || !partida.timeB.timeRoleId) {
    erros.push('Time B com role ID é obrigatório');
  }

  if (partida.timeA.timeRoleId === partida.timeB.timeRoleId) {
    erros.push('Times não podem ser iguais');
  }

  if (partida.golsA !== null && partida.golsA !== undefined) {
    if (typeof partida.golsA !== 'number' || partida.golsA < 0) {
      erros.push('Gols A deve ser número não-negativo');
    }
  }

  if (partida.golsB !== null && partida.golsB !== undefined) {
    if (typeof partida.golsB !== 'number' || partida.golsB < 0) {
      erros.push('Gols B deve ser número não-negativo');
    }
  }

  if (!['pendente', 'andamento', 'finalizada'].includes(partida.status)) {
    erros.push('Status inválido: deve ser pendente, andamento ou finalizada');
  }

  if (!['grupos', 'oitavas', 'quartas', 'semi', 'final'].includes(partida.fase)) {
    erros.push('Fase inválida: deve ser grupos, oitavas, quartas, semi ou final');
  }

  return {
    valido: erros.length === 0,
    erros
  };
}

/**
 * Valida dados de um grupo
 * @param {object} grupo - Objeto do grupo a validar
 * @returns {object} { valido: boolean, erros: array }
 */
function validarGrupo(grupo) {
  const erros = [];

  if (!grupo.guildId || typeof grupo.guildId !== 'string') {
    erros.push('Guild ID é obrigatório');
  }

  if (!grupo.grupoId || typeof grupo.grupoId !== 'string') {
    erros.push('Grupo ID é obrigatório');
  }

  if (!grupo.grupoNome || typeof grupo.grupoNome !== 'string') {
    erros.push('Nome do grupo é obrigatório');
  }

  if (!Array.isArray(grupo.times)) {
    erros.push('Times deve ser um array');
  } else if (grupo.times.length > 4) {
    erros.push('Um grupo não pode ter mais de 4 times');
  } else {
    grupo.times.forEach((time, index) => {
      const validacao = validarTime(time);
      if (!validacao.valido) {
        validacao.erros.forEach(erro => {
          erros.push(`Time ${index + 1}: ${erro}`);
        });
      }
    });
  }

  return {
    valido: erros.length === 0,
    erros
  };
}

/**
 * Valida dados de inscrição
 * @param {object} inscricao - Objeto da inscrição a validar
 * @returns {object} { valido: boolean, erros: array }
 */
function validarInscricao(inscricao) {
  const erros = [];

  if (!inscricao.userId || typeof inscricao.userId !== 'string') {
    erros.push('User ID é obrigatório');
  }

  if (!inscricao.guildId || typeof inscricao.guildId !== 'string') {
    erros.push('Guild ID é obrigatório');
  }

  if (!inscricao.canalId || typeof inscricao.canalId !== 'string') {
    erros.push('Canal ID é obrigatório');
  }

  if (!['aberta', 'finalizada', 'cancelada'].includes(inscricao.status)) {
    erros.push('Status inválido: deve ser aberta, finalizada ou cancelada');
  }

  return {
    valido: erros.length === 0,
    erros
  };
}

module.exports = {
  validarTime,
  validarPartida,
  validarGrupo,
  validarInscricao
};
