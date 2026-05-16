const { Schema, model } = require('mongoose');

const CampeonatoSchema = new Schema({
  guildId: {
    type: String,
    required: true,
    index: true
  },

  ativo: {
    type: Boolean,
    default: true
  },

  canalInscricaoId: {
    type: String,
    required: true
  },

  mensagemInscricaoId: {
    type: String
  },

  mensagemConfrontosId: { 
    type: String 
  },

  criadoPor: {
    type: String,
    required: true
  },

  atualizadoPor: {
    type: String
  },

  criadoEm: {
    type: Date,
    default: Date.now
  },

  atualizadoEm: {
    type: Date,
    default: Date.now
  },

  dados: {
    preco: String,
    data: String,
    horario: String,
    limitePlayers: {
      type: Number,
      min: 4,
      max: 128
    },
    premios: {
      campeao: String,
      vice: String,
      terceiro: String,
      artilheiro: String,
      garcom: String
    }
  },

  inscricoesEncerradas: {
    type: Boolean,
    default: false
  },
  
  gruposTravados: {
    type: Boolean,
    default: false
  },

  faseAtual: {
    type: String,
    enum: ['inscricao', 'grupos', 'mata-mata', 'finalizado'],
    default: 'inscricao'
  },

  vencedores: {
    campeao: String,
    vice: String,
    terceiro: String,
    artilheiro: String,
    garcom: String
  }
}, { timestamps: true });

CampeonatoSchema.index({ guildId: 1 });

module.exports = model('Campeonato', CampeonatoSchema);