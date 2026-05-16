const { SlashCommandBuilder } = require('discord.js');
const Campeonato = require('../database/schemas/Campeonato');

const CARGO_ARBITRAGEM_ID = '1454671066533466185';

module.exports = {
  data: new SlashCommandBuilder()
    .setName('travar-grupos')
    .setDescription('🔒 Trava definitivamente os grupos do campeonato'),

  async executeSlash(interaction) {
    if (!interaction.member.roles.cache.has(CARGO_ARBITRAGEM_ID)) {
      return interaction.reply({
        content: '❌ Apenas a arbitragem pode usar este comando.',
        ephemeral: true
      });
    }

    const campeonato = await Campeonato.findOne({ ativo: true });

    if (!campeonato) {
      return interaction.reply({
        content: '❌ Nenhum campeonato ativo encontrado.',
        ephemeral: true
      });
    }

    if (campeonato.gruposTravados) {
      return interaction.reply({
        content: '⚠️ Os grupos já estão travados.',
        ephemeral: true
      });
    }

    campeonato.gruposTravados = true;
    await campeonato.save();

    return interaction.reply({
      content: '🔒 **Grupos travados com sucesso! Agora não é mais possível alterar equipes.**'
    });
  }
};
