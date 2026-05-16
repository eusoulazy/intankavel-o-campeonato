const { Schema, model } = require('mongoose');

const grupoSchema = new Schema({
  guildId: { type: String, required: true },
  grupoId: { type: String, required: true }, // ID do cargo do grupo
  grupoNome: { type: String, required: true }, // Ex: Grupo A
  times: [
    {
      nomeEquipe: String,
      timeRoleId: String,
      timeNome: String,
      userId: String,
      pontos: { type: Number, default: 0 },
      golsPro: { type: Number, default: 0 },
      golsContra: { type: Number, default: 0 },
      saldo: { type: Number, default: 0 },

      vitorias: { type: Number, default: 0 },
      empates: { type: Number, default: 0 },
      derrotas: { type: Number, default: 0 }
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
  }
});

module.exports = model('Grupos', grupoSchema);