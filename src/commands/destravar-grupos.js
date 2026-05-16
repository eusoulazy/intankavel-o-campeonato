const { SlashCommandBuilder } = require('discord.js');
const Campeonato = require('../database/schemas/Campeonato');

const CARGO_ARBITRAGEM_ID = '1454671066533466185';

module.exports = {
  data: new SlashCommandBuilder()
    .setName('destravar-grupos')
    .setDescription('🔓 Permite editar os grupos novamente'),

  async executeSlash(client, interaction) {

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

    if (!campeonato.gruposTravados) {
      return interaction.reply({
        content: '⚠️ Os grupos já estão destravados.',
        ephemeral: true
      });
    }

    campeonato.gruposTravados = false;
    await campeonato.save();

    return interaction.reply({
      content: '🔓 Os grupos foram destravados com sucesso.'
    });
  }
};