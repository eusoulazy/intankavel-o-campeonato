const { Schema, model } = require('mongoose');

const PartidaSchema = new Schema({
  guildId: { 
    type: String, 
    required: true,
    index: true
  },

  campeonatoId: { 
    type: Schema.Types.ObjectId, 
    ref: 'Campeonato'
  },

  grupoId: { 
    type: String,
    index: true
  },
  grupoNome: String,

  timeA: {
    nomeEquipe: String,
    timeRoleId: {
      type: String,
      required: true
    }
  },

  timeB: {
    nomeEquipe: String,
    timeRoleId: {
      type: String,
      required: true
    }
  },

  golsA: { 
    type: Number, 
    default: null,
    min: 0
  },
  golsB: { 
    type: Number, 
    default: null,
    min: 0
  },

  jogadores: [
    {
      jogadorId: {
        type: String,
        required: true
      },
      nomeJogador: String,
      timeId: String,
      gols: { 
        type: Number, 
        default: 0,
        min: 0
      },
      assistencias: { 
        type: Number, 
        default: 0,
        min: 0
      }
    }
  ],

  status: {
    type: String,
    enum: ['pendente', 'andamento', 'finalizada'],
    default: 'pendente',
    index: true
  },

  fase: {
    type: String,
    enum: ['grupos', 'oitavas', 'quartas', 'semi', 'final'],
    default: 'grupos',
    index: true
  },

  criadaEm: { 
    type: Date, 
    default: Date.now
  },
  finalizadaEm: { 
    type: Date 
  },
  criadoPor: String,
  atualizadoPor: String,
  atualizadoEm: {
    type: Date,
    default: Date.now
  }
}, { timestamps: true });

PartidaSchema.index({ guildId: 1, status: 1 });
PartidaSchema.index({ guildId: 1, fase: 1 });

module.exports = model('Partida', PartidaSchema);