const { 
  SlashCommandBuilder, 
  PermissionFlagsBits, 
  EmbedBuilder, 
  ActionRowBuilder, 
  ButtonBuilder,
  ButtonStyle 
} = require('discord.js');

const Campeonato = require('../database/schemas/Campeonato');
const Grupos = require('../database/schemas/Grupos');

const CARGO_ARBITRAGEM_ID = '1454671066533466185';

module.exports = {
  name: 'encerrar-inscricoes',

  data: new SlashCommandBuilder()
    .setName('encerrar-inscricoes')
    .setDescription('🔒 Encerrar as inscrições do campeonato'),

  async executeSlash(client, interaction) {
    await interaction.deferReply({ ephemeral: true });

    // Verificar permissão
    if (!interaction.member.roles.cache.has(CARGO_ARBITRAGEM_ID)) {
      return interaction.editReply({
        content: '❌ Apenas a arbitragem pode usar este comando.'
      });
    }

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

    if (campeonato.inscricoesEncerradas) {
      return interaction.editReply({
        content: '⚠️ As inscrições já estão encerradas.'
      });
    }

    // Buscar grupos para contar times
    const grupos = await Grupos.find({ guildId: interaction.guild.id });
    const totalTimes = grupos.reduce((acc, g) => acc + g.times.length, 0);
    const gruposComTimes = grupos.filter(g => g.times.length > 0).length;

    if (totalTimes === 0) {
      return interaction.editReply({
        content: '⚠️ Nenhuma equipe foi inscrita. Não é possível encerrar inscrições vazias.'
      });
    }

    // Encerrar inscrições
    campeonato.inscricoesEncerradas = true;
    campeonato.faseAtual = 'grupos';
    await campeonato.save();

    // Desativar botão na mensagem original
    try {
      const canal = interaction.guild.channels.cache.get(campeonato.canalInscricaoId) ||
        await interaction.guild.channels.fetch(campeonato.canalInscricaoId);

      const msg = await canal.messages.fetch(campeonato.mensagemInscricaoId);

      const componentes = msg.components.map(row => {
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

      await msg.edit({ components: componentes });
    } catch (e) {
      console.warn('⚠️ Não foi possível atualizar mensagem de inscrição:', e.message);
    }

    // Enviar embed de encerramento
    try {
      const canal = interaction.guild.channels.cache.get(campeonato.canalInscricaoId) ||
        await interaction.guild.channels.fetch(campeonato.canalInscricaoId);

      const embedEncerramento = new EmbedBuilder()
        .setColor('Red')
        .setTitle('🔒 INSCRIÇÕES ENCERRADAS')
        .setDescription('As inscrições para o campeonato foram encerradas.')
        .addFields(
          { name: '📊 Resumo Final', value: `• Total de equipes: **${totalTimes}**\n• Grupos preenchidos: **${gruposComTimes}**`, inline: false },
          { name: '✅ Status', value: 'Pronto para sortear grupos e gerar confrontos!', inline: false }
        )
        .setTimestamp();

      await canal.send({ embeds: [embedEncerramento] });
    } catch (e) {
      console.warn('⚠️ Não foi possível enviar mensagem de encerramento:', e.message);
    }

    // Responder ao usuário
    const embedSucesso = new EmbedBuilder()
      .setColor('Green')
      .setTitle('✅ Inscrições Encerradas')
      .setDescription('O campeonato foi movido para a fase de grupos.')
      .addFields(
        { name: 'Total de Equipes', value: `**${totalTimes}**`, inline: true },
        { name: 'Grupos', value: `**${gruposComTimes}**`, inline: true },
        { name: 'Próximo Passo', value: 'Execute `/sortear-grupos` para continuar', inline: false }
      )
      .setTimestamp();

    await interaction.editReply({
      embeds: [embedSucesso]
    });
  }
};

