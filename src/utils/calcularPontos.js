/**
 * Calcula pontos, resultado e estatísticas de uma partida
 * @param {number} golsA - Gols do time A
 * @param {number} golsB - Gols do time B
 * @returns {object} { pontosA, pontosB, resultado }
 */
function calcularPontos(golsA, golsB) {
  if (golsA === null || golsB === null || typeof golsA !== 'number' || typeof golsB !== 'number') {
    throw new Error('Gols inválidos: devem ser números');
  }

  if (golsA < 0 || golsB < 0) {
    throw new Error('Gols não podem ser negativos');
  }

  let pontosA = 0;
  let pontosB = 0;
  let resultado = '';

  if (golsA > golsB) {
    pontosA = 3;
    resultado = 'vitoriaA';
  } else if (golsB > golsA) {
    pontosB = 3;
    resultado = 'vitoriaB';
  } else {
    pontosA = 1;
    pontosB = 1;
    resultado = 'empate';
  }

  return {
    pontosA,
    pontosB,
    resultado,
    saldoA: golsA - golsB,
    saldoB: golsB - golsA
  };
}

module.exports = calcularPontos;
