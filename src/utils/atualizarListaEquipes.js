const { EmbedBuilder } = require('discord.js');
const Campeonato = require('../database/schemas/Campeonato');
const Grupos = require('../database/schemas/Grupos');

/**
 * Atualiza a embed de equipes inscritas
 * @param {Client} client - Cliente Discord
 * @param {Guild} guild - Guild do campeonato
 */
async function atualizarListaEquipes(client, guild) {
  try {
    const campeonato = await Campeonato.findOne({
      guildId: guild.id,
      ativo: true
    });

    if (!campeonato) return;

    const grupos = await Grupos.find({ guildId: guild.id });
    const totalTimes = grupos.reduce((acc, g) => acc + g.times.length, 0);
    const limite = campeonato.dados.limitePlayers;

    // Criar embed
    const embed = new EmbedBuilder()
      .setColor('#2b2d31')
      .setTitle(`📋 EQUIPES INSCRITAS (${totalTimes}/${limite})`)
      .setDescription(`✅ ${totalTimes}/${limite} equipes inscritas`)
      .setFooter({
        text: `Fase: ${campeonato.faseAtual}`,
        iconURL: guild.iconURL()
      })
      .setTimestamp();

    // Adicionar grupos
    grupos
      .sort((a, b) => a.grupoNome.localeCompare(b.grupoNome))
      .forEach(grupo => {
        if (grupo.times.length > 0) {
          const timesFormatados = grupo.times
            .map((time, idx) => `${idx + 1}. **${time.nomeEquipe}** (<@${time.userId}>)`)
            .join('\n');

          embed.addFields({
            name: `${grupo.grupoNome} (${grupo.times.length}/4)`,
            value: timesFormatados,
            inline: false
          });
        }
      });

    // Tentar atualizar mensagem existente
    if (campeonato.mensagemEquipesId) {
      try {
        const canal = guild.channels.cache.get(campeonato.canalInscricaoId) ||
          await guild.channels.fetch(campeonato.canalInscricaoId);

        const msg = await canal.messages.fetch(campeonato.mensagemEquipesId);
        await msg.edit({ embeds: [embed] });
        return;
      } catch (e) {
        // Mensagem foi apagada, criar nova
      }
    }

    // Criar nova mensagem
    const canal = guild.channels.cache.get(campeonato.canalInscricaoId) ||
      await guild.channels.fetch(campeonato.canalInscricaoId);

    const novaMensagem = await canal.send({ embeds: [embed] });
    campeonato.mensagemEquipesId = novaMensagem.id;
    await campeonato.save();

  } catch (erro) {
    console.error('Erro ao atualizar lista de equipes:', erro);
  }
}

module.exports = atualizarListaEquipes;
