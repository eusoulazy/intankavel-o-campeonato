const { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder, ActionRowBuilder, ButtonBuilder } = require('discord.js');
const Campeonato = require('../database/schemas/Campeonato');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('encerrar-inscricoes')
    .setDescription('🔒 Encerra as inscrições do campeonato'),

  async execute(interaction, client) {
    const campeonato = await Campeonato.findOne({ ativo: true });

    await interaction.deferReply({ ephemeral: true });

    if (!campeonato) {
      return interaction.editReply({
        content: '❌ Nenhum campeonato ativo encontrado.',
      });
    }

    if (campeonato.inscricoesEncerradas) {
      return interaction.editReply({
        content: '⚠️ As inscrições já estão encerradas.',
      });
    }

    campeonato.inscricoesEncerradas = true;
    await campeonato.save();

    // Buscar mensagem original
    const canal = await client.channels.fetch(campeonato.canalInscricaoId);
    const mensagem = await canal.messages.fetch(campeonato.mensagemInscricaoId);

    const componentes = mensagem.components.map(row => {
      const newRow = new ActionRowBuilder();

      row.components.forEach(component => {
        if (component.type === 2) { // BUTTON
          const newButton = ButtonBuilder.from(component)
            .setDisabled(true);

          newRow.addComponents(newButton);
        }
      });

      return newRow;
    });

    await mensagem.edit({ components: componentes });

    const embed = new EmbedBuilder()
      .setColor('Red')
      .setDescription('🔒 **As inscrições para o campeonato foram encerradas!**');

    await canal.send({ embeds: [embed] });

    await interaction.editReply({
      content: '✅ Inscrições encerradas com sucesso.'
    });
  }
};
