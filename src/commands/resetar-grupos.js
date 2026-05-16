const {
  SlashCommandBuilder,
  EmbedBuilder
} = require('discord.js');

const Grupos = require('../database/schemas/Grupos');
const Campeonato = require('../database/schemas/Campeonato');
const atualizarConfrontos = require('../utils/atualizarConfrontos');

const CARGO_ARBITRAGEM_ID = '1454671066533466185';

module.exports = {
  data: new SlashCommandBuilder()
    .setName('resetar-grupos')
    .setDescription('🧹 Remove todas as equipes dos grupos'),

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
        content: '❌ Nenhum campeonato ativo.',
        ephemeral: true
      });
    }

    if (campeonato.gruposTravados) {
      return interaction.reply({
        content: '🔒 Os grupos estão travados.',
        ephemeral: true
      });
    }

    await interaction.deferReply({ ephemeral: true });

    const grupos = await Grupos.find({
      guildId: interaction.guild.id
    });

    if (!grupos.length) {
      return interaction.editReply({
        content: '❌ Nenhum grupo encontrado.'
      });
    }

    for (const grupo of grupos) {
      grupo.times = [];
      await grupo.save();
    }

    await atualizarConfrontos(client, interaction.guild);

    const embed = new EmbedBuilder()
      .setColor('Orange')
      .setTitle('🧹 Reset de Grupos')
      .setDescription('Todos os grupos foram limpos com sucesso.');

    await interaction.editReply({
      embeds: [embed]
    });
  }
};