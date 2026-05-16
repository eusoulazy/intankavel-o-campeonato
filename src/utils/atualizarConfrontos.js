const { EmbedBuilder } = require('discord.js');
const Grupos = require('../database/schemas/Grupos');
const Campeonato = require('../database/schemas/Campeonato');

const CANAL_CONFRONTOS_ID = '1454669442804879462';

module.exports = async (client, guild) => {
  const canal = guild.channels.cache.get(CANAL_CONFRONTOS_ID);
  if (!canal) return;

  const campeonato = await Campeonato.findOne({ ativo: true });
  if (!campeonato) return;

  const grupos = await Grupos.find({ guildId: guild.id });

  const embed = new EmbedBuilder()
    .setColor('#2b2d31')
    .setTitle('⚔️ Grupos do Campeonato')
    .setDescription('Distribuição atual das equipes');

  if (!grupos.length) {
    embed.setDescription('❌ Nenhum grupo definido ainda.');
  } else {
    for (const grupo of grupos) {
      const lista = grupo.times.length
        ? grupo.times
            .map(t => `• ${t.nomeEquipe} (<@&${t.timeRoleId}>)`)
            .join('\n')
        : '—';

      embed.addFields({
        name: grupo.grupoNome,
        value: lista,
        inline: true
      });
    }
  }

  // 🔐 Atualiza SEMPRE a mesma mensagem
  if (campeonato.mensagemConfrontosId) {
    try {
      const msg = await canal.messages.fetch(campeonato.mensagemConfrontosId);
      await msg.edit({ embeds: [embed] });
      return;
    } catch {
      // se a mensagem foi apagada, recria
    }
  }

  const nova = await canal.send({ embeds: [embed] });
  campeonato.mensagemConfrontosId = nova.id;
  await campeonato.save();
};