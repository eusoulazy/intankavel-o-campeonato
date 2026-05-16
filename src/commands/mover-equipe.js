const {
  SlashCommandBuilder,
  PermissionFlagsBits
} = require('discord.js');

const Grupos = require('../database/schemas/Grupos');
const Campeonato = require('../database/schemas/Campeonato');
const atualizarConfrontos = require('../utils/atualizarConfrontos');

const CARGO_ARBITRAGEM_ID = '1454671066533466185';

module.exports = {
  name: 'mover-equipe',

  data: new SlashCommandBuilder()
    .setName('mover-equipe')
    .setDescription('🔁 Move uma equipe entre grupos')
    .addRoleOption(opt =>
      opt.setName('time')
        .setDescription('Cargo do time')
        .setRequired(true)
    )
    .addRoleOption(opt =>
      opt.setName('grupo_origem')
        .setDescription('Grupo atual')
        .setRequired(true)
    )
    .addRoleOption(opt =>
      opt.setName('grupo_destino')
        .setDescription('Novo grupo')
        .setRequired(true)
    ),

  async executeSlash(client, interaction) {

    // Permissão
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

    const timeRole = interaction.options.getRole('time');
    const grupoOrigemRole = interaction.options.getRole('grupo_origem');
    const grupoDestinoRole = interaction.options.getRole('grupo_destino');

    if (grupoOrigemRole.id === grupoDestinoRole.id) {
      return interaction.reply({
        content: '❌ O grupo de origem e destino são iguais.',
        ephemeral: true
      });
    }

    const grupoOrigem = await Grupos.findOne({
      guildId: interaction.guild.id,
      grupoId: grupoOrigemRole.id
    });

    const grupoDestino = await Grupos.findOne({
      guildId: interaction.guild.id,
      grupoId: grupoDestinoRole.id
    });

    if (!grupoOrigem) {
      return interaction.reply({
        content: '❌ Grupo de origem não encontrado.',
        ephemeral: true
      });
    }

    const index = grupoOrigem.times.findIndex(
      t => t.timeRoleId === timeRole.id
    );

    if (index === -1) {
      return interaction.reply({
        content: '❌ Este time não está no grupo de origem.',
        ephemeral: true
      });
    }

    if (grupoDestino && grupoDestino.times.length >= 4) {
      return interaction.reply({
        content: '❌ O grupo de destino já está completo.',
        ephemeral: true
      });
    }

    const time = grupoOrigem.times.splice(index, 1)[0];

    if (!grupoDestino) {
      await Grupos.create({
        guildId: interaction.guild.id,
        grupoId: grupoDestinoRole.id,
        grupoNome: grupoDestinoRole.name,
        times: [time]
      });
    } else {
      grupoDestino.times.push(time);
      await grupoDestino.save();
    }

    await grupoOrigem.save();

    await atualizarConfrontos(client, interaction.guild);

    await interaction.reply({
      content: `🔁 **${time.nomeEquipe}** movido de **${grupoOrigemRole.name}** para **${grupoDestinoRole.name}**.`
    });
  }
};
