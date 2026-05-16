const { Schema, model } = require('mongoose');

const PartidaSchema = new Schema({
  guildId: { type: String, required: true },

  // Identificação do campeonato
  campeonatoId: { type: Schema.Types.ObjectId, ref: 'Campeonato' },

  // Grupo (se for fase de grupos)
  grupoId: { type: String }, // ID do cargo do grupo
  grupoNome: { type: String }, // Ex: Grupo A

  // Times
  timeA: {
    nomeEquipe: String,        // Nome personalizado (Deu Ruim FC)
    timeRoleId: String,        // Cargo do time (Real Madrid)
  },

  timeB: {
    nomeEquipe: String,
    timeRoleId: String,
  },

  // Placar
  golsA: { type: Number, default: null },
  golsB: { type: Number, default: null },

  // Estatísticas detalhadas (IMPORTANTE pro futuro)
  jogadores: [
    {
      jogadorId: String,
      gols: { type: Number, default: 0 },
      assistencias: { type: Number, default: 0 }
    }
  ],

  // Status da partida
  status: {
    type: String,
    enum: ['pendente', 'andamento', 'finalizada'],
    default: 'pendente'
  },

  // Tipo da partida
  fase: {
    type: String,
    enum: ['grupos', 'oitavas', 'quartas', 'semi', 'final'],
    default: 'grupos'
  },

  // Controle
  criadaEm: { type: Date, default: Date.now },
  finalizadaEm: { type: Date }
});

module.exports = model('Partida', PartidaSchema);