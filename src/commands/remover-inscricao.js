const {
  SlashCommandBuilder,
  EmbedBuilder
} = require('discord.js');

const Grupos = require('../database/schemas/Grupos');
const atualizarListaEquipes = require('../utils/atualizarListaEquipes');

const CARGO_ARBITRAGEM_ID = '1454671066533466185';

module.exports = {
  name: 'remover-inscricao',

  data: new SlashCommandBuilder()
    .setName('remover-inscricao')
    .setDescription('❌ Remover uma equipe inscrita')
    .addRoleOption(opt =>
      opt
        .setName('time')
        .setDescription('Cargo do time a remover')
        .setRequired(true)
    ),

  async executeSlash(client, interaction) {
    await interaction.deferReply({ ephemeral: true });

    // Verificar permissão
    if (!interaction.member.roles.cache.has(CARGO_ARBITRAGEM_ID)) {
      return interaction.editReply({
        content: '❌ Apenas a arbitragem pode remover equipes.',
        ephemeral: true
      });
    }

    const timeRole = interaction.options.getRole('time');

    // Buscar o time em qualquer grupo
    const grupo = await Grupos.findOne({
      guildId: interaction.guild.id,
      'times.timeRoleId': timeRole.id
    });

    if (!grupo) {
      return interaction.editReply({
        content: `❌ O time **${timeRole.name}** não foi encontrado em nenhum grupo.`
      });
    }

    // Encontrar e remover o time
    const index = grupo.times.findIndex(t => t.timeRoleId === timeRole.id);
    const timeRemovido = grupo.times[index];

    grupo.times.splice(index, 1);
    await grupo.save();

    // Atualizar lista de equipes
    await atualizarListaEquipes(client, interaction.guild);

    const embed = new EmbedBuilder()
      .setColor('Red')
      .setTitle('❌ Equipe Removida')
      .setDescription(
        `**${timeRemovido.nomeEquipe}** foi removido do **${grupo.grupoNome}**.`
      )
      .addFields(
        { name: 'Grupo', value: grupo.grupoNome, inline: true },
        { name: 'Times Restantes', value: `${grupo.times.length}/4`, inline: true }
      )
      .setTimestamp();

    await interaction.editReply({
      embeds: [embed]
    });
  }
};
