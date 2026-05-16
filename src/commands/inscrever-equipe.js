const {
  SlashCommandBuilder,
  PermissionFlagsBits,
  EmbedBuilder
} = require('discord.js');

const Grupos = require('../database/schemas/Grupos');
const atualizarEmbedConfrontos = require('../utils/atualizarConfrontos');
const Inscricao = require('../database/schemas/Inscricao');
const gerarConfrontosGrupo = require('../utils/gerarConfrontosGrupo');

const CANAL_CONFRONTOS_ID = '1454669442804879462';
const CARGO_ARBITRAGEM_ID = '1454671066533466185';

module.exports = {
  name: 'inscrever-equipe',

  data: new SlashCommandBuilder()
    .setName('inscrever-equipe')
    .setDescription('📋 Inscreve uma equipe em um grupo')
    .addUserOption(opt =>
      opt.setName('jogador')
        .setDescription('Jogador responsável')
        .setRequired(true)
    )
    .addStringOption(opt =>
      opt.setName('nome-equipe')
        .setDescription('Nome da equipe (ex: Deu Ruim FC)')
        .setRequired(true)
    )
    .addRoleOption(opt =>
      opt.setName('time')
        .setDescription('Cargo do time')
        .setRequired(true)
    )
    .addRoleOption(opt =>
      opt.setName('grupo')
        .setDescription('Cargo do grupo')
        .setRequired(true)
    ),

  async executeSlash(client, interaction) {
    const nomeEquipe = interaction.options.getString('nome-equipe');
    const jogador = interaction.options.getUser('jogador');
    const timeRole = interaction.options.getRole('time');
    const grupoRole = interaction.options.getRole('grupo');

    // Apenas Arbitragem
    if (!interaction.member.roles.cache.has(CARGO_ARBITRAGEM_ID)) {
      return interaction.reply({
        content: '❌ Apenas a arbitragem pode usar este comando.',
        ephemeral: true
      });
    }

    // Busca grupo
    let grupo = await Grupos.findOne({
      guildId: interaction.guild.id,
      grupoId: grupoRole.id
    });

    if (!grupo) {
      grupo = await Grupos.create({
        guildId: interaction.guild.id,
        grupoId: grupoRole.id,
        grupoNome: grupoRole.name,
        times: []
      });
    }

    // Valida limite
    if (grupo.times.length >= 4) {
      return interaction.reply({
        content: '❌ Este grupo já está completo.',
        ephemeral: true
      });
    }

    // Verifica duplicidade
    const timeJaUsado = await Grupos.findOne({
      'times.timeRoleId': timeRole.id
    });

    if (timeJaUsado) {
      return interaction.reply({
        content: '❌ Este time já foi inscrito.',
        ephemeral: true
      });
    }

    const jogadorJaTemTime = await Grupos.findOne({
      'times.userId': jogador.id
    });

    if (jogadorJaTemTime) {
      return interaction.reply({
        content: '❌ Este jogador já possui uma equipe inscrita.',
        ephemeral: true
      });
    }

    // Salva
    grupo.times.push({
      nomeEquipe,
      timeRoleId: timeRole.id,
      timeNome: timeRole.name,
      userId: jogador.id
    });

    await grupo.save();

    await interaction.reply({
      content: `✅ **${nomeEquipe}** (${timeRole.name}) inscrito no **${grupoRole.name}**.`
    });

    await Inscricao.findOneAndUpdate({ userId: jogador.id, status: 'aberta' }, { status: 'finalizada' });


    // Atualiza embed
    await atualizarEmbedConfrontos(client, interaction.guild);
    await gerarConfrontosGrupo(client, interaction.guild, grupo);
  }
};