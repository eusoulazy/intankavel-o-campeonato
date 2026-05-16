const { EmbedBuilder } = require('discord.js');

const Partida = require('../database/schemas/Partida');
const Campeonato = require('../database/schemas/Campeonato');

module.exports = async (client, guild, grupo) => {

  if (grupo.times.length < 4) return;
  if (grupo.confrontosGerados) return;

  const campeonato = await Campeonato.findOne({ ativo: true });

  const times = grupo.times;

  const confrontos = [
    [times[0], times[1]],
    [times[0], times[2]],
    [times[0], times[3]],
    [times[1], times[2]],
    [times[1], times[3]],
    [times[2], times[3]]
  ];

  let descricao = '';

  for (const [timeA, timeB] of confrontos) {

    await Partida.create({
      guildId: guild.id,
      campeonatoId: campeonato?._id,

      grupoId: grupo.grupoId,
      grupoNome: grupo.grupoNome,

      timeA: {
        nomeEquipe: timeA.nomeEquipe,
        timeRoleId: timeA.timeRoleId
      },

      timeB: {
        nomeEquipe: timeB.nomeEquipe,
        timeRoleId: timeB.timeRoleId
      },

      fase: 'grupos'
    });

    descricao += `⚔️ **${timeA.nomeEquipe}** vs **${timeB.nomeEquipe}**\n`;
  }

  const grupoCanal = guild.channels.cache.find(c =>
    c.name.toLowerCase().includes(grupo.grupoNome.toLowerCase())
  );

  if (!grupoCanal) return;

  const embed = new EmbedBuilder()
    .setColor('#2b2d31')
    .setTitle(`📅 Confrontos — ${grupo.grupoNome}`)
    .setDescription(descricao)
    .setFooter({
      text: 'Todos os jogos são ida única.'
    });

  const mensagem = await grupoCanal.send({
    embeds: [embed]
  });

  await mensagem.pin();

  grupo.confrontosGerados = true;
  grupo.mensagemConfrontosId = mensagem.id;

  await grupo.save();
};