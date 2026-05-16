const { SlashCommandBuilder } = require('discord.js');
const Grupos = require('../database/schemas/Grupos');
const atualizarConfrontos = require('../utils/atualizarConfrontos');

const CARGO_ARBITRAGEM_ID = '1454671066533466185';

module.exports = {
  data: new SlashCommandBuilder()
    .setName('remover-equipe')
    .setDescription('Remove uma equipe de um grupo')
    .addRoleOption(opt =>
      opt
        .setName('time')
        .setDescription('Cargo do time')
        .setRequired(true)
    )
    .addRoleOption(opt =>
      opt
        .setName('grupo')
        .setDescription('Cargo do grupo')
        .setRequired(true)
    ),

  async executeSlash(client, interaction) {
    const timeRole = interaction.options.getRole('time');
    const grupoRole = interaction.options.getRole('grupo');

    // Apenas arbitragem
    if (!interaction.member.roles.cache.has(CARGO_ARBITRAGEM_ID)) {
      return interaction.reply({
        content: '❌ Apenas a arbitragem pode usar este comando.',
        ephemeral: true
      });
    }

    const grupo = await Grupos.findOne({
      guildId: interaction.guild.id,
      grupoId: grupoRole.id
    });

    if (!grupo) {
      return interaction.reply({
        content: '❌ Este grupo não existe no banco de dados.',
        ephemeral: true
      });
    }

    const index = grupo.times.findIndex(
      t => t.timeRoleId === timeRole.id
    );

    if (index === -1) {
      return interaction.reply({
        content: `❌ O time ${timeRole.name} não está no ${grupoRole.name}.`,
        ephemeral: true
      });
    }

    const removido = grupo.times.splice(index, 1)[0];
    await grupo.save();

    await atualizarConfrontos(client, interaction.guild);

    return interaction.reply({
      content: `❌ **${removido.nomeEquipe}** removido do **${grupoRole.name}**.`
    });
  }
};