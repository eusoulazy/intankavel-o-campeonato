/**
 * Calcula qualified times para mata-mata a partir dos grupos
 * Qualifica: 1º e 2º de cada grupo (16 times para oitavas)
 * @param {array} grupos - Array de grupos com times ordenados
 * @returns {array} Array de 16 times qualificados [1A, 2A, 1B, 2B, 1C, 2C, 1D, 2D, 1E, 2E, 1F, 2F, 1G, 2G, 1H, 2H]
 */
function calcularQualificados(grupos) {
  if (!Array.isArray(grupos) || grupos.length === 0) {
    return [];
  }

  const qualificados = [];

  // Ordena grupos por nome para padronizar
  const gruposOrdenados = [...grupos].sort((a, b) => 
    a.grupoNome.localeCompare(b.grupoNome)
  );

  gruposOrdenados.forEach(grupo => {
    if (grupo.times.length >= 2) {
      // Qualifica 1º colocado
      const primeiro = grupo.times[0];
      qualificados.push({
        ...primeiro,
        grupoOrigem: grupo.grupoNome,
        colocacao: 1
      });

      // Qualifica 2º colocado
      const segundo = grupo.times[1];
      qualificados.push({
        ...segundo,
        grupoOrigem: grupo.grupoNome,
        colocacao: 2
      });
    }
  });

  return qualificados;
}

/**
 * Cria o quadro de mata-mata (oitavas)
 * Segue padrão: 1º de um grupo vs 2º de outro grupo
 * @param {array} grupos - Array de grupos (A, B, C, D, E, F, G, H)
 * @returns {array} Array de confrontos para oitavas
 */
function gerarConfrontosMataMata(grupos) {
  const qualificados = calcularQualificados(grupos);

  if (qualificados.length !== 16) {
    throw new Error('Número incorreto de qualificados. Esperado 16, recebido: ' + qualificados.length);
  }

  // Separa 1ºs e 2ºs
  const primeiros = qualificados.filter(t => t.colocacao === 1);
  const segundos = qualificados.filter(t => t.colocacao === 2);

  // Cria confrontos (1A vs 2B, 1B vs 2A, etc)
  const confrontos = [
    { timeA: primeiros[0], timeB: segundos[1], ordem: 1 }, // 1A vs 2B
    { timeA: primeiros[1], timeB: segundos[0], ordem: 2 }, // 1B vs 2A
    { timeA: primeiros[2], timeB: segundos[3], ordem: 3 }, // 1C vs 2D
    { timeA: primeiros[3], timeB: segundos[2], ordem: 4 }, // 1D vs 2C
    { timeA: primeiros[4], timeB: segundos[5], ordem: 5 }, // 1E vs 2F
    { timeA: primeiros[5], timeB: segundos[4], ordem: 6 }, // 1F vs 2E
    { timeA: primeiros[6], timeB: segundos[7], ordem: 7 }, // 1G vs 2H
    { timeA: primeiros[7], timeB: segundos[6], ordem: 8 }  // 1H vs 2G
  ];

  return confrontos;
}

module.exports = {
  calcularQualificados,
  gerarConfrontosMataMata
};
