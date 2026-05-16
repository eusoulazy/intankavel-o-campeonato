/**
 * Utilitários de estatísticas para artilheiro e garçom
 */

/**
 * Calcula artilheiros (top goleadores)
 * @param {array} partidas - Array de partidas finalizadas
 * @returns {array} Array de jogadores com gols ordenado
 */
function calcularArtilheiros(partidas) {
  if (!Array.isArray(partidas) || partidas.length === 0) {
    return [];
  }

  const jogadoresMap = new Map();

  partidas.forEach(partida => {
    if (partida.status !== 'finalizada' || !partida.jogadores) {
      return;
    }

    partida.jogadores.forEach(jogador => {
      if (jogador.gols > 0) {
        const chave = jogador.jogadorId;
        if (jogadoresMap.has(chave)) {
          const existente = jogadoresMap.get(chave);
          existente.gols += jogador.gols;
          existente.partidas += 1;
        } else {
          jogadoresMap.set(chave, {
            jogadorId: jogador.jogadorId,
            nomeJogador: jogador.nomeJogador || 'Desconhecido',
            timeId: jogador.timeId,
            gols: jogador.gols,
            partidas: 1
          });
        }
      }
    });
  });

  return Array.from(jogadoresMap.values())
    .sort((a, b) => b.gols - a.gols || b.partidas - a.partidas);
}

/**
 * Calcula garçom (mais assistências - ou mais gols contra defensivamente)
 * @param {array} partidas - Array de partidas finalizadas
 * @returns {array} Array de jogadores com assistências ordenado
 */
function calcularGarcom(partidas) {
  if (!Array.isArray(partidas) || partidas.length === 0) {
    return [];
  }

  const jogadoresMap = new Map();

  partidas.forEach(partida => {
    if (partida.status !== 'finalizada' || !partida.jogadores) {
      return;
    }

    partida.jogadores.forEach(jogador => {
      if (jogador.assistencias > 0) {
        const chave = jogador.jogadorId;
        if (jogadoresMap.has(chave)) {
          const existente = jogadoresMap.get(chave);
          existente.assistencias += jogador.assistencias;
          existente.partidas += 1;
        } else {
          jogadoresMap.set(chave, {
            jogadorId: jogador.jogadorId,
            nomeJogador: jogador.nomeJogador || 'Desconhecido',
            timeId: jogador.timeId,
            assistencias: jogador.assistencias,
            partidas: 1
          });
        }
      }
    });
  });

  return Array.from(jogadoresMap.values())
    .sort((a, b) => b.assistencias - a.assistencias || b.partidas - a.partidas);
}

/**
 * Calcula "goleiros" (times com menos gols contra) por grupo
 * @param {array} grupos - Array de grupos
 * @returns {array} Array de times com golsContra ordenado
 */
function calcularGoleiros(grupos) {
  if (!Array.isArray(grupos) || grupos.length === 0) {
    return [];
  }

  const times = [];

  grupos.forEach(grupo => {
    if (grupo.times && Array.isArray(grupo.times)) {
      grupo.times.forEach(time => {
        times.push({
          nomeEquipe: time.nomeEquipe,
          timeRoleId: time.timeRoleId,
          grupoNome: grupo.grupoNome,
          golsContra: time.golsContra || 0
        });
      });
    }
  });

  // Ordena por menos gols contra
  return times.sort((a, b) => a.golsContra - b.golsContra);
}

module.exports = {
  calcularArtilheiros,
  calcularGarcom,
  calcularGoleiros
};
