const { Schema, model } = require('mongoose');

const CampeonatoSchema = new Schema({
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
    type: String, // userId do staff
    required: true
  },

  criadoEm: {
    type: Date,
    default: Date.now
  },

  dados: {
    preco: String,
    data: String,
    horario: String,
    limitePlayers: String,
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
  }
});

module.exports = model('Campeonato', CampeonatoSchema);