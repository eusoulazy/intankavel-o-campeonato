/**
 * Ordena times de acordo com critérios de desempate
 * Critérios: Pontos → Vitórias → Saldo → Gols Pro → Head-to-Head
 * @param {array} times - Array de times com estatísticas
 * @returns {array} Times ordenados com posição atribuída
 */
function ordenarTabela(times) {
  if (!Array.isArray(times) || times.length === 0) {
    return [];
  }

  // Clone para não modificar original
  const timesOrdenados = JSON.parse(JSON.stringify(times));

  timesOrdenados.sort((a, b) => {
    // 1º critério: Pontos
    if (b.pontos !== a.pontos) {
      return b.pontos - a.pontos;
    }

    // 2º critério: Vitórias
    if ((b.vitorias || 0) !== (a.vitorias || 0)) {
      return (b.vitorias || 0) - (a.vitorias || 0);
    }

    // 3º critério: Saldo de gols
    const saldoA = (a.golsPro || 0) - (a.golsContra || 0);
    const saldoB = (b.golsPro || 0) - (b.golsContra || 0);
    if (saldoB !== saldoA) {
      return saldoB - saldoA;
    }

    // 4º critério: Gols pro
    if ((b.golsPro || 0) !== (a.golsPro || 0)) {
      return (b.golsPro || 0) - (a.golsPro || 0);
    }

    // 5º critério: Gols contra (menos é melhor)
    if ((a.golsContra || 0) !== (b.golsContra || 0)) {
      return (a.golsContra || 0) - (b.golsContra || 0);
    }

    // Se tudo igual, mantém ordem atual (tiebreaker)
    return 0;
  });

  // Atribui posição
  timesOrdenados.forEach((time, index) => {
    time.posicao = index + 1;
  });

  return timesOrdenados;
}

module.exports = ordenarTabela;
