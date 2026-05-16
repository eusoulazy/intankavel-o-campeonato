/**
 * Script de teste para validação da Fase 1 - Fundação
 * Execute com: node testFoundation.js
 */

const calcularPontos = require('./src/utils/calcularPontos');
const ordenarTabela = require('./src/utils/ordenarTabela');
const { calcularQualificados, gerarConfrontosMataMata } = require('./src/utils/calcularMataMata');
const { calcularArtilheiros, calcularGarcom, calcularGoleiros } = require('./src/utils/calcularEstatisticas');
const {
  validarTime,
  validarPartida,
  validarGrupo,
  validarInscricao
} = require('./src/utils/validacoes');

let testes = {
  passados: 0,
  falhados: 0,
  resultados: []
};

function teste(titulo, funcao) {
  try {
    funcao();
    testes.passados++;
    console.log(`✅ ${titulo}`);
  } catch (erro) {
    testes.falhados++;
    console.error(`❌ ${titulo}`);
    console.error(`   Erro: ${erro.message}`);
    testes.resultados.push({ titulo, erro: erro.message });
  }
}

// ==================== TESTES CALCULARPONTOS ====================
console.log('\n📊 TESTES: Calcular Pontos');
console.log('─'.repeat(50));

teste('Vitória Time A', () => {
  const resultado = calcularPontos(3, 1);
  if (resultado.pontosA !== 3 || resultado.pontosB !== 0 || resultado.resultado !== 'vitoriaA') {
    throw new Error('Cálculo de vitória incorreto');
  }
});

teste('Vitória Time B', () => {
  const resultado = calcularPontos(1, 3);
  if (resultado.pontosA !== 0 || resultado.pontosB !== 3 || resultado.resultado !== 'vitoriaB') {
    throw new Error('Cálculo de vitória B incorreto');
  }
});

teste('Empate', () => {
  const resultado = calcularPontos(2, 2);
  if (resultado.pontosA !== 1 || resultado.pontosB !== 1 || resultado.resultado !== 'empate') {
    throw new Error('Cálculo de empate incorreto');
  }
});

teste('Saldo negativo', () => {
  const resultado = calcularPontos(1, 5);
  if (resultado.saldoA !== -4 || resultado.saldoB !== 4) {
    throw new Error('Cálculo de saldo incorreto');
  }
});

teste('Rejeita gols negativos', () => {
  try {
    calcularPontos(-1, 2);
    throw new Error('Deveria rejeitar gols negativos');
  } catch (e) {
    if (!e.message.includes('não podem ser negativos')) throw e;
  }
});

// ==================== TESTES ORDENAR TABELA ====================
console.log('\n📊 TESTES: Ordenar Tabela');
console.log('─'.repeat(50));

teste('Ordena por pontos', () => {
  const times = [
    { nomeEquipe: 'A', pontos: 3, vitorias: 1, golsPro: 1, golsContra: 0 },
    { nomeEquipe: 'B', pontos: 6, vitorias: 2, golsPro: 2, golsContra: 0 },
    { nomeEquipe: 'C', pontos: 1, vitorias: 0, golsPro: 0, golsContra: 1 }
  ];
  const resultado = ordenarTabela(times);
  if (resultado[0].nomeEquipe !== 'B' || resultado[1].nomeEquipe !== 'A' || resultado[2].nomeEquipe !== 'C') {
    throw new Error('Ordenação por pontos falhou');
  }
});

teste('Ordena por saldo em empate de pontos', () => {
  const times = [
    { nomeEquipe: 'A', pontos: 3, vitorias: 1, golsPro: 1, golsContra: 0 },
    { nomeEquipe: 'B', pontos: 3, vitorias: 1, golsPro: 5, golsContra: 2 }
  ];
  const resultado = ordenarTabela(times);
  if (resultado[0].nomeEquipe !== 'B') {
    throw new Error('Ordenação por saldo falhou');
  }
});

teste('Atribui posição corretamente', () => {
  const times = [
    { nomeEquipe: 'A', pontos: 3, vitorias: 1, golsPro: 1, golsContra: 0 },
    { nomeEquipe: 'B', pontos: 6, vitorias: 2, golsPro: 2, golsContra: 0 }
  ];
  const resultado = ordenarTabela(times);
  if (resultado[0].posicao !== 1 || resultado[1].posicao !== 2) {
    throw new Error('Atribuição de posição falhou');
  }
});

teste('Ordena 4 times de um grupo', () => {
  const times = [
    { nomeEquipe: 'T1', pontos: 9, vitorias: 3, golsPro: 5, golsContra: 1 },
    { nomeEquipe: 'T2', pontos: 6, vitorias: 2, golsPro: 4, golsContra: 2 },
    { nomeEquipe: 'T3', pontos: 3, vitorias: 1, golsPro: 3, golsContra: 3 },
    { nomeEquipe: 'T4', pontos: 0, vitorias: 0, golsPro: 0, golsContra: 4 }
  ];
  const resultado = ordenarTabela(times);
  if (resultado.map(t => t.nomeEquipe).join(',') !== 'T1,T2,T3,T4') {
    throw new Error('Ordenação de 4 times falhou');
  }
});

// ==================== TESTES CALCULAR MATA-MATA ====================
console.log('\n📊 TESTES: Calcular Mata-Mata');
console.log('─'.repeat(50));

teste('Qualifica 16 times (2 por grupo)', () => {
  const grupos = Array.from({ length: 8 }, (_, i) => ({
    grupoNome: String.fromCharCode(65 + i),
    times: [
      { nomeEquipe: `1º${String.fromCharCode(65 + i)}`, pontos: 9 },
      { nomeEquipe: `2º${String.fromCharCode(65 + i)}`, pontos: 6 }
    ]
  }));
  const resultado = calcularQualificados(grupos);
  if (resultado.length !== 16) {
    throw new Error(`Esperado 16 qualificados, recebido ${resultado.length}`);
  }
});

teste('Gera 8 confrontos de oitavas', () => {
  const grupos = Array.from({ length: 8 }, (_, i) => ({
    grupoNome: String.fromCharCode(65 + i),
    times: [
      { nomeEquipe: `1º${String.fromCharCode(65 + i)}`, pontos: 9, timeRoleId: `${i}a` },
      { nomeEquipe: `2º${String.fromCharCode(65 + i)}`, pontos: 6, timeRoleId: `${i}b` }
    ]
  }));
  const resultado = gerarConfrontosMataMata(grupos);
  if (resultado.length !== 8) {
    throw new Error(`Esperado 8 confrontos, recebido ${resultado.length}`);
  }
});

// ==================== TESTES ESTATÍSTICAS ====================
console.log('\n📊 TESTES: Calcular Estatísticas');
console.log('─'.repeat(50));

teste('Calcula artilheiros corretamente', () => {
  const partidas = [
    {
      status: 'finalizada',
      jogadores: [
        { jogadorId: '1', nomeJogador: 'Neymar', gols: 2 },
        { jogadorId: '2', nomeJogador: 'Mbappé', gols: 1 }
      ]
    }
  ];
  const resultado = calcularArtilheiros(partidas);
  if (resultado[0].jogadorId !== '1' || resultado[0].gols !== 2) {
    throw new Error('Cálculo de artilheiro falhou');
  }
});

teste('Calcula garçom (assistências)', () => {
  const partidas = [
    {
      status: 'finalizada',
      jogadores: [
        { jogadorId: '1', nomeJogador: 'Vinicius', assistencias: 3 },
        { jogadorId: '2', nomeJogador: 'Rodrygo', assistencias: 1 }
      ]
    }
  ];
  const resultado = calcularGarcom(partidas);
  if (resultado[0].jogadorId !== '1' || resultado[0].assistencias !== 3) {
    throw new Error('Cálculo de garçom falhou');
  }
});

teste('Calcula goleiros (menos gols contra)', () => {
  const grupos = [
    {
      grupoNome: 'A',
      times: [
        { nomeEquipe: 'T1', golsContra: 2 },
        { nomeEquipe: 'T2', golsContra: 5 }
      ]
    }
  ];
  const resultado = calcularGoleiros(grupos);
  if (resultado[0].nomeEquipe !== 'T1' || resultado[0].golsContra !== 2) {
    throw new Error('Cálculo de goleiro falhou');
  }
});

// ==================== TESTES VALIDAÇÕES ====================
console.log('\n📊 TESTES: Validações');
console.log('─'.repeat(50));

teste('Valida time corretamente', () => {
  const time = {
    nomeEquipe: 'Time Legal',
    timeRoleId: '123456',
    userId: '654321',
    pontos: 0,
    golsPro: 0,
    golsContra: 0,
    vitorias: 0,
    empates: 0,
    derrotas: 0
  };
  const resultado = validarTime(time);
  if (!resultado.valido) {
    throw new Error(`Validação falhou: ${resultado.erros.join(', ')}`);
  }
});

teste('Rejeita time inválido', () => {
  const time = {
    nomeEquipe: '',
    timeRoleId: '123456',
    userId: '654321',
    pontos: -5
  };
  const resultado = validarTime(time);
  if (resultado.valido) {
    throw new Error('Deveria rejeitar time com dados inválidos');
  }
});

teste('Valida partida corretamente', () => {
  const partida = {
    guildId: '123',
    timeA: { timeRoleId: 'a' },
    timeB: { timeRoleId: 'b' },
    golsA: 2,
    golsB: 1,
    status: 'finalizada',
    fase: 'grupos'
  };
  const resultado = validarPartida(partida);
  if (!resultado.valido) {
    throw new Error(`Validação falhou: ${resultado.erros.join(', ')}`);
  }
});

teste('Valida grupo com até 4 times', () => {
  const grupo = {
    guildId: '123',
    grupoId: 'g-a',
    grupoNome: 'Grupo A',
    times: [
      { nomeEquipe: 'T1', timeRoleId: '1', userId: '1', pontos: 0, golsPro: 0, golsContra: 0, vitorias: 0, empates: 0, derrotas: 0 },
      { nomeEquipe: 'T2', timeRoleId: '2', userId: '2', pontos: 0, golsPro: 0, golsContra: 0, vitorias: 0, empates: 0, derrotas: 0 }
    ]
  };
  const resultado = validarGrupo(grupo);
  if (!resultado.valido) {
    throw new Error(`Validação falhou: ${resultado.erros.join(', ')}`);
  }
});

// ==================== RESUMO ====================
console.log('\n' + '='.repeat(50));
console.log('📈 RESUMO DOS TESTES');
console.log('='.repeat(50));
console.log(`✅ Passados: ${testes.passados}`);
console.log(`❌ Falhados: ${testes.falhados}`);
console.log(`📊 Total: ${testes.passados + testes.falhados}`);

if (testes.falhados > 0) {
  console.log('\n❌ Testes falhados:');
  testes.resultados.forEach(r => {
    console.log(`  - ${r.titulo}: ${r.erro}`);
  });
  process.exit(1);
} else {
  console.log('\n🎉 Todos os testes passaram!');
  process.exit(0);
}
