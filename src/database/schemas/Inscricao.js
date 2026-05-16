const { Schema, model } = require('mongoose');

const InscricaoSchema = new Schema({
  userId: { 
    type: String, 
    required: true,
    index: true
  },
  guildId: { 
    type: String, 
    required: true,
    index: true
  },

  canalId: { 
    type: String, 
    required: true
  },
  criadaEm: { 
    type: Date, 
    default: Date.now
  },

  status: {
    type: String,
    enum: ['aberta', 'finalizada', 'cancelada'],
    default: 'aberta',
    index: true
  },

  atualizadoEm: {
    type: Date,
    default: Date.now
  }
}, { timestamps: true });

InscricaoSchema.index({ guildId: 1, status: 1 });

module.exports = model('Inscricao', InscricaoSchema);