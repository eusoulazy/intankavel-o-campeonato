const {
  SlashCommandBuilder,
  EmbedBuilder,
  PermissionFlagsBits,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle
} = require('discord.js');

const Campeonato = require('../database/schemas/Campeonato');

const CANAL_INSCRICAO_ID = '1454679225385877535';

module.exports = {
  name: 'anunciar-campeonato',

  data: new SlashCommandBuilder()
    .setName('anunciar-campeonato')
    .setDescription('📢 Anunciar um novo campeonato')
    .addStringOption(opt =>
      opt.setName('preco').setDescription('Valor da inscrição').setRequired(true)
    )
    .addStringOption(opt =>
      opt.setName('data').setDescription('Data do campeonato').setRequired(true)
    )
    .addStringOption(opt =>
      opt.setName('horario').setDescription('Horário').setRequired(true)
    )
    .addStringOption(opt =>
      opt.setName('limite').setDescription('Limite de jogadores').setRequired(true)
    )
    .addStringOption(opt =>
      opt.setName('campeao').setDescription('Premiação do campeão').setRequired(true)
    )
    .addStringOption(opt =>
      opt.setName('vice').setDescription('Premiação do vice').setRequired(true)
    )
    .addStringOption(opt =>
      opt.setName('terceiro').setDescription('Premiação do 3º lugar').setRequired(true)
    )
    .addStringOption(opt =>
      opt.setName('artilheiro').setDescription('Premiação do artilheiro').setRequired(true)
    )
    .addStringOption(opt =>
      opt.setName('garcom').setDescription('Premiação do garçom').setRequired(true)
    ),

  async executeSlash(client, interaction) {
    const dados = {
      preco: interaction.options.getString('preco'),
      data: interaction.options.getString('data'),
      horario: interaction.options.getString('horario'),
      limitePlayers: interaction.options.getString('limite'),
      premios: {
        campeao: interaction.options.getString('campeao'),
        vice: interaction.options.getString('vice'),
        terceiro: interaction.options.getString('terceiro'),
        artilheiro: interaction.options.getString('artilheiro'),
        garcom: interaction.options.getString('garcom')
      }
    };

    const previewEmbed = new EmbedBuilder()
      .setColor('#2b2d31')
      .setTitle('📢 Campeonato EA FC 26')
      .setDescription(
        `💰 **Inscrição:** ${dados.preco}
📅 **Data:** ${dados.data}
⏰ **Horário:** ${dados.horario}
👥 **Limite:** ${dados.limitePlayers}

🏆 **Premiações**
🥇 Campeão: ${dados.premios.campeao}
🥈 Vice: ${dados.premios.vice}
🥉 3º Lugar: ${dados.premios.terceiro}
⚽ Artilheiro: ${dados.premios.artilheiro}
🎯 Garçom: ${dados.premios.garcom}`
      )
      .setFooter({ text: 'Confirme para enviar no canal de inscrição' });

    const row = new ActionRowBuilder().addComponents(
      new ButtonBuilder()
        .setCustomId('confirmar_anuncio')
        .setLabel('Confirmar envio')
        .setStyle(ButtonStyle.Success),
      new ButtonBuilder()
        .setCustomId('cancelar_anuncio')
        .setLabel('Cancelar')
        .setStyle(ButtonStyle.Danger)
    );

    await interaction.reply({
      embeds: [previewEmbed],
      components: [row],
      ephemeral: true
    });

    // Salva temporariamente no client para confirmar depois
    client.tempCampeonato ??= new Map();
    client.tempCampeonato.set(interaction.user.id, dados);
  }
};