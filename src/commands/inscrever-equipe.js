const {
  SlashCommandBuilder,
  PermissionFlagsBits,
  EmbedBuilder
} = require('discord.js');

const Grupos = require('../database/schemas/Grupos');
const Campeonato = require('../database/schemas/Campeonato');
const atualizarConfrontos = require('../utils/atualizarConfrontos');
const atualizarListaEquipes = require('../utils/atualizarListaEquipes');
const Inscricao = require('../database/schemas/Inscricao');
const gerarConfrontosGrupo = require('../utils/gerarConfrontosGrupo');
const { validarTime, validarGrupo } = require('../utils/validacoes');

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
    await interaction.deferReply({ ephemeral: true });

    // Apenas Arbitragem
    if (!interaction.member.roles.cache.has(CARGO_ARBITRAGEM_ID)) {
      return interaction.editReply({
        content: '❌ Apenas a arbitragem pode usar este comando.'
      });
    }

    const nomeEquipe = interaction.options.getString('nome-equipe');
    const jogador = interaction.options.getUser('jogador');
    const timeRole = interaction.options.getRole('time');
    const grupoRole = interaction.options.getRole('grupo');

    // Validar nome da equipe
    if (!nomeEquipe || nomeEquipe.trim().length === 0 || nomeEquipe.length > 50) {
      return interaction.editReply({
        content: '❌ Nome da equipe inválido (máximo 50 caracteres).'
      });
    }

    // Buscar ou criar grupo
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
      return interaction.editReply({
        content: `❌ Este grupo já está completo (4/4 times).`
      });
    }

    // Verifica duplicidade de time
    const timeJaUsado = await Grupos.findOne({
      guildId: interaction.guild.id,
      'times.timeRoleId': timeRole.id
    });

    if (timeJaUsado) {
      return interaction.editReply({
        content: `❌ O time **${timeRole.name}** já foi inscrito no **${timeJaUsado.grupoNome}**.`
      });
    }

    // Verifica se jogador já tem equipe
    const jogadorJaTemTime = await Grupos.findOne({
      guildId: interaction.guild.id,
      'times.userId': jogador.id
    });

    if (jogadorJaTemTime) {
      return interaction.editReply({
        content: `❌ O jogador **${jogador.username}** já possui uma equipe inscrita.`
      });
    }

    // Criar objeto do novo time
    const novoTime = {
      nomeEquipe,
      timeRoleId: timeRole.id,
      timeNome: timeRole.name,
      userId: jogador.id,
      pontos: 0,
      golsPro: 0,
      golsContra: 0,
      saldo: 0,
      vitorias: 0,
      empates: 0,
      derrotas: 0
    };

    // Validar time
    const validacao = validarTime(novoTime);
    if (!validacao.valido) {
      return interaction.editReply({
        content: `❌ Dados inválidos: ${validacao.erros.join(', ')}`
      });
    }

    // Salvar time
    grupo.times.push(novoTime);
    await grupo.save();

    // Atualizar lista de equipes inscrita
    await atualizarListaEquipes(client, interaction.guild);

    // Marcar inscrição como finalizada
    if (jogador.id) {
      await Inscricao.findOneAndUpdate(
        { userId: jogador.id, guildId: interaction.guild.id, status: 'aberta' },
        { status: 'finalizada' }
      );
    }

    // Gerar confrontos se grupo completo
    await gerarConfrontosGrupo(client, interaction.guild, grupo);

    // Atualizar embed de confrontos
    await atualizarConfrontos(client, interaction.guild);

    // Responder com sucesso
    const embed = new EmbedBuilder()
      .setColor('Green')
      .setTitle('✅ Equipe Inscrita')
      .setDescription(`**${nomeEquipe}** foi inscrito com sucesso!`)
      .addFields(
        { name: 'Equipe', value: `<@&${timeRole.id}>`, inline: true },
        { name: 'Grupo', value: grupoRole.name, inline: true },
        { name: 'Proprietário', value: `<@${jogador.id}>`, inline: true },
        { name: 'Times no Grupo', value: `${grupo.times.length}/4`, inline: true }
      )
      .setTimestamp();

    await interaction.editReply({
      embeds: [embed]
    });
  }
};
