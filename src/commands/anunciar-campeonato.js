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
      opt.setName('preco').setDescription('Valor da inscrição (ex: R$ 50)').setRequired(true)
    )
    .addStringOption(opt =>
      opt.setName('data').setDescription('Data do campeonato (DD/MM/YYYY)').setRequired(true)
    )
    .addStringOption(opt =>
      opt.setName('horario').setDescription('Horário (HH:MM)').setRequired(true)
    )
    .addIntegerOption(opt =>
      opt.setName('limite').setDescription('Limite de equipes').setRequired(true).setMinValue(2).setMaxValue(128)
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
    await interaction.deferReply({ ephemeral: true });

    // Validações
    const preco = interaction.options.getString('preco');
    const data = interaction.options.getString('data');
    const horario = interaction.options.getString('horario');
    const limite = interaction.options.getInteger('limite');

    // Validar formato de data (DD/MM/YYYY)
    const regexData = /^(\d{2})\/(\d{2})\/(\d{4})$/;
    if (!regexData.test(data)) {
      return interaction.editReply({
        content: '❌ Formato de data inválido. Use DD/MM/YYYY (ex: 23/05/2026)'
      });
    }

    // Validar formato de horário (HH:MM)
    const regexHorario = /^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/;
    if (!regexHorario.test(horario)) {
      return interaction.editReply({
        content: '❌ Formato de horário inválido. Use HH:MM (ex: 19:00)'
      });
    }

    // Validar que já não existe campeonato ativo
    const jaExiste = await Campeonato.findOne({ ativo: true });
    if (jaExiste) {
      return interaction.editReply({
        content: '⚠️ Já existe um campeonato ativo. Encerre-o antes de criar novo.'
      });
    }

    const dados = {
      preco,
      data,
      horario,
      limitePlayers: limite,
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
👥 **Limite:** ${dados.limitePlayers} equipes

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
        .setLabel('✅ Confirmar envio')
        .setStyle(ButtonStyle.Success),
      new ButtonBuilder()
        .setCustomId('cancelar_anuncio')
        .setLabel('❌ Cancelar')
        .setStyle(ButtonStyle.Danger)
    );

    await interaction.editReply({
      embeds: [previewEmbed],
      components: [row]
    });

    // Salva temporariamente no client para confirmar depois
    client.tempCampeonato ??= new Map();
    client.tempCampeonato.set(interaction.user.id, {
      dados,
      guildId: interaction.guild.id,
      criadoPor: interaction.user.id
    });
  }
};