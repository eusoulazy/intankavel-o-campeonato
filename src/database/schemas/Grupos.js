const { Schema, model } = require('mongoose');

const grupoSchema = new Schema({
  guildId: { 
    type: String, 
    required: true,
    index: true
  },
  grupoId: { 
    type: String, 
    required: true
  },
  grupoNome: { 
    type: String, 
    required: true
  },
  times: [
    {
      nomeEquipe: {
        type: String,
        required: true
      },
      timeRoleId: {
        type: String,
        required: true
      },
      timeNome: String,
      userId: {
        type: String,
        required: true
      },
      pontos: { 
        type: Number, 
        default: 0,
        min: 0
      },
      golsPro: { 
        type: Number, 
        default: 0,
        min: 0
      },
      golsContra: { 
        type: Number, 
        default: 0,
        min: 0
      },
      saldo: { 
        type: Number, 
        default: 0
      },
      vitorias: { 
        type: Number, 
        default: 0,
        min: 0
      },
      empates: { 
        type: Number, 
        default: 0,
        min: 0
      },
      derrotas: { 
        type: Number, 
        default: 0,
        min: 0
      },
      posicao: {
        type: Number,
        min: 1,
        max: 4
      }
    }
  ],
  gruposTravados: {
    type: Boolean,
    default: false
  },
  confrontosGerados: {
    type: Boolean,
    default: false
  },
  mensagemConfrontosId: {
    type: String,
    default: null
  },
  criadoEm: {
    type: Date,
    default: Date.now
  },
  atualizadoEm: {
    type: Date,
    default: Date.now
  }
}, { timestamps: true });

grupoSchema.index({ guildId: 1, grupoId: 1 });
grupoSchema.index({ guildId: 1 });

module.exports = model('Grupos', grupoSchema);