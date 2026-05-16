const {
  SlashCommandBuilder,
  PermissionFlagsBits,
  EmbedBuilder
} = require('discord.js');

const Partida = require('../database/schemas/Partida');
const Grupos = require('../database/schemas/Grupos');

const atualizarConfrontos = require('../utils/atualizarConfrontos');

const CARGO_ARBITRAGEM_ID = '1454671066533466185';

module.exports = {
  name: 'resultado-partida',

  data: new SlashCommandBuilder()
    .setName('resultado-partida')
    .setDescription('⚽ Registrar resultado de partida')

    .addRoleOption(opt =>
      opt.setName('time1')
        .setDescription('Primeiro time')
        .setRequired(true)
    )

    .addIntegerOption(opt =>
      opt.setName('gols1')
        .setDescription('Gols do time 1')
        .setRequired(true)
    )

    .addRoleOption(opt =>
      opt.setName('time2')
        .setDescription('Segundo time')
        .setRequired(true)
    )

    .addIntegerOption(opt =>
      opt.setName('gols2')
        .setDescription('Gols do time 2')
        .setRequired(true)
    ),

  async executeSlash(client, interaction) {

    if (!interaction.member.roles.cache.has(CARGO_ARBITRAGEM_ID)) {
      return interaction.reply({
        content: '❌ Apenas arbitragem.',
        ephemeral: true
      });
    }

    await interaction.deferReply();

    const time1 = interaction.options.getRole('time1');
    const gols1 = interaction.options.getInteger('gols1');

    const time2 = interaction.options.getRole('time2');
    const gols2 = interaction.options.getInteger('gols2');

    const partida = await Partida.findOne({
      $or: [
        {
          'timeA.timeRoleId': time1.id,
          'timeB.timeRoleId': time2.id
        },
        {
          'timeA.timeRoleId': time2.id,
          'timeB.timeRoleId': time1.id
        }
      ],
      status: 'pendente'
    });

    if (!partida) {
      return interaction.editReply({
        content: '❌ Partida não encontrada.'
      });
    }

    partida.golsA = partida.timeA.timeRoleId === time1.id ? gols1 : gols2;
    partida.golsB = partida.timeB.timeRoleId === time2.id ? gols2 : gols1;

    partida.status = 'finalizada';
    partida.finalizadaEm = new Date();

    await partida.save();

    const grupo = await Grupos.findOne({
      grupoId: partida.grupoId
    });

    const equipeA = grupo.times.find(
      t => t.timeRoleId === partida.timeA.timeRoleId
    );

    const equipeB = grupo.times.find(
      t => t.timeRoleId === partida.timeB.timeRoleId
    );

    const golsA = partida.golsA;
    const golsB = partida.golsB;

    equipeA.golsPro += golsA;
    equipeA.golsContra += golsB;
    equipeA.saldo = equipeA.golsPro - equipeA.golsContra;

    equipeB.golsPro += golsB;
    equipeB.golsContra += golsA;
    equipeB.saldo = equipeB.golsPro - equipeB.golsContra;

    if (golsA > golsB) {
      equipeA.pontos += 3;
      equipeA.vitorias += 1;
      equipeB.derrotas += 1;
    }

    else if (golsB > golsA) {
      equipeB.pontos += 3;
      equipeB.vitorias += 1;
      equipeA.derrotas += 1;
    }

    else {
      equipeA.pontos += 1;
      equipeB.pontos += 1;

      equipeA.empates += 1;
      equipeB.empates += 1;
    }

    grupo.times.sort((a, b) => {
      if (b.pontos !== a.pontos) return b.pontos - a.pontos;
      if (b.saldo !== a.saldo) return b.saldo - a.saldo;
      return b.golsPro - a.golsPro;
    });

    await grupo.save();

    await atualizarConfrontos(client, interaction.guild);

    const embed = new EmbedBuilder()
      .setColor('Green')
      .setTitle('⚽ Resultado Registrado')
      .setDescription(
        `**${partida.timeA.nomeEquipe}** ${golsA} x ${golsB} **${partida.timeB.nomeEquipe}**`
      );

    await interaction.editReply({
      embeds: [embed]
    });
  }
};