const { Schema, model } = require('mongoose');

const InscricaoSchema = new Schema({
  userId: { type: String, required: true },
  guildId: { type: String, required: true },

  canalId: { type: String, required: true },
  criadaEm: { type: Date, default: Date.now },

  status: {
    type: String,
    enum: ['aberta', 'finalizada', 'cancelada'],
    default: 'aberta'
  }
});

module.exports = model('Inscricao', InscricaoSchema);