const {
  SlashCommandBuilder,
  EmbedBuilder,
  PermissionFlagsBits
} = require('discord.js');

const Campeonato = require('../database/schemas/Campeonato');
const Grupos = require('../database/schemas/Grupos');

const CARGO_ARBITRAGEM_ID = '1454671066533466185';

module.exports = {
  name: 'listar-equipes',

  data: new SlashCommandBuilder()
    .setName('listar-equipes')
    .setDescription('📋 Listar todas as equipes inscritas no campeonato'),

  async executeSlash(client, interaction) {
    await interaction.deferReply({ ephemeral: true });

    // Buscar campeonato ativo
    const campeonato = await Campeonato.findOne({ 
      guildId: interaction.guild.id, 
      ativo: true 
    });

    if (!campeonato) {
      return interaction.editReply({
        content: '❌ Nenhum campeonato ativo encontrado.'
      });
    }

    // Buscar grupos
    const grupos = await Grupos.find({ guildId: interaction.guild.id });

    if (grupos.length === 0) {
      return interaction.editReply({
        content: '❌ Nenhuma equipe foi inscrita ainda.'
      });
    }

    // Contar total de times inscritos
    const totalTimes = grupos.reduce((acc, g) => acc + g.times.length, 0);
    const limite = campeonato.dados.limitePlayers;

    // Criar embed com equipes
    const embed = new EmbedBuilder()
      .setColor('#2b2d31')
      .setTitle(`📋 EQUIPES INSCRITAS (${totalTimes}/${limite})`)
      .setFooter({ 
        text: `Total: ${totalTimes} equipes | Fase: ${campeonato.faseAtual}`,
        iconURL: interaction.guild.iconURL()
      })
      .setTimestamp();

    // Adicionar grupos como fields
    let descricao = '';
    
    grupos
      .sort((a, b) => a.grupoNome.localeCompare(b.grupoNome))
      .forEach(grupo => {
        if (grupo.times.length > 0) {
          const timesFormatados = grupo.times
            .map((time, idx) => `${idx + 1}. **${time.nomeEquipe}** (<@${time.userId}>)`)
            .join('\n');

          embed.addFields({
            name: `${grupo.grupoNome} (${grupo.times.length}/4)`,
            value: timesFormatados || '—',
            inline: false
          });
        }
      });

    // Se não há nenhum grupo com times
    if (totalTimes === 0) {
      embed.setDescription('❌ Nenhuma equipe inscrita ainda.');
    } else {
      embed.setDescription(`✅ ${totalTimes}/${limite} equipes inscritas`);
    }

    await interaction.editReply({
      embeds: [embed]
    });
  }
};
