const {
  Events,
  EmbedBuilder,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle
} = require('discord.js');

const Campeonato = require('../database/schemas/Campeonato');
const Inscricao = require('../database/schemas/Inscricao');

const LOG_CHANNEL_ID = 'COLOQUE_O_ID_DO_CANAL_AQUI';
const CANAL_INSCRICAO_ID = '1454679225385877535';
const CATEGORIA_INSCRICAO_ID = '1454668424016957481';

module.exports = {
  name: Events.InteractionCreate,
  async execute(interaction) {
    const client = interaction.client;

    /* =======================
       SLASH COMMANDS
    ======================= */
    if (interaction.isChatInputCommand()) {
      const command = client.commands.get(interaction.commandName);
      if (!command) return;

      try {
        if (typeof command.executeSlash === 'function') {
          await command.executeSlash(client, interaction);
        } else if (typeof command.execute === 'function') {
          await command.execute(interaction, client);
        } else {
          console.warn(`⚠️ Comando ${interaction.commandName} não possui método de execução.`);
        }
      } catch (error) {
        console.error(error);

        const errorEmbed = new EmbedBuilder()
          .setColor('Red')
          .setDescription('❌ Ocorreu um erro ao executar este comando.');

        if (interaction.replied || interaction.deferred) {
          await interaction.followUp({ embeds: [errorEmbed], ephemeral: true });
        } else {
          await interaction.reply({ embeds: [errorEmbed], ephemeral: true });
        }
      }


      /* ===== LOG ===== */
      const logChannel = client.channels.cache.get(LOG_CHANNEL_ID);
      if (!logChannel) return;

      const options = interaction.options.data
        .map(opt => `**${opt.name}:** ${opt.value}`)
        .join('\n');

      const fullCommand = options
        ? `/${interaction.commandName}\n${options}`
        : `/${interaction.commandName}`;

      const logEmbed = new EmbedBuilder()
        .setColor('White')
        .setTitle('📄 Log de Comando')
        .addFields(
          { name: '👤 Membro', value: `${interaction.user}` },
          { name: '📌 Comando', value: `\`\`\`${fullCommand}\`\`\`` }
        )
        .setTimestamp();

      await logChannel.send({ embeds: [logEmbed] });
    }

    /* =======================
       BOTÕES — ANÚNCIO
    ======================= */
    if (interaction.isButton()) {
      const { customId, user } = interaction;

      if (customId === 'confirmar_anuncio') {

      const temp = client.tempCampeonato?.get(user.id);
      if (!temp) {
        return interaction.reply({
          content: '❌ Nenhum anúncio pendente encontrado.',
          ephemeral: true
        });
      }

      const dados = temp.dados;
      const guildId = temp.guildId;

      if (customId === 'cancelar_anuncio') {
        client.tempCampeonato.delete(user.id);
        return interaction.update({
          content: '❌ Anúncio cancelado.',
          embeds: [],
          components: []
        });
      }

      const campeonatoAtivo = await Campeonato.findOne({ ativo: true });
      if (campeonatoAtivo) {
        return interaction.reply({
          content: '⚠️ Já existe um campeonato ativo.',
          ephemeral: true
        });
      }

      const canal = await client.channels.fetch(CANAL_INSCRICAO_ID);

      const embedFinal = new EmbedBuilder()
        .setColor('#2b2d31')
        .setTitle('📢 Campeonato EA FC 26 — INSCRIÇÕES ABERTAS')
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
🎯 Garçom: ${dados.premios.garcom}

📌 Clique no botão abaixo para iniciar sua inscrição.`
        );

      const row = new ActionRowBuilder().addComponents(
        new ButtonBuilder()
          .setCustomId('inscrever_equipe')
          .setLabel('📝 Inscrever equipe')
          .setStyle(ButtonStyle.Primary)
      );

      const mensagem = await canal.send({
        embeds: [embedFinal],
        components: [row]
      });

      await Campeonato.create({
        guildId: guildId,
        canalInscricaoId: CANAL_INSCRICAO_ID,
        mensagemInscricaoId: mensagem.id,
        criadoPor: user.id,
        dados,
        ativo: true,
        faseAtual: 'inscricao'
      });

      client.tempCampeonato.delete(user.id);

      await interaction.update({
        content: '✅ Campeonato anunciado com sucesso!',
        embeds: [],
        components: []
      });
    }

      /* =======================
         CANCELAR ANÚNCIO
      ======================= */
    if (customId === 'cancelar_anuncio') {
      client.tempCampeonato.delete(user.id);
      return interaction.update({
      content: '❌ Anúncio cancelado.',
      embeds: [],
      components: []
      });
    }

      /* =======================
      BOTÃO — INSCREVER EQUIPE
      ======================= */
      if (interaction.customId === 'inscrever_equipe') {
        const guild = interaction.guild;
        const member = interaction.member;

        // Verifica se já existe inscrição aberta
        const jaInscrito = await Inscricao.findOne({
          userId: member.id,
          guildId: guild.id,
          status: 'aberta'
        });

        if (jaInscrito) {
          return interaction.reply({
            content: '❌ Você já possui uma inscrição em andamento.',
            ephemeral: true
          });
        }

        const campeonato = await Campeonato.findOne({ ativo: true });

        if (!campeonato || campeonato.inscricoesEncerradas) {
          return interaction.reply({
            content: '❌ As inscrições estão encerradas.',
            ephemeral: true
          });
        }

        // Categoria do canal (opcional, se quiser depois)
        const canal = await guild.channels.create({
          name: `inscrição-${member.user.username}`.toLowerCase(),
          type: 0, // GUILD_TEXT
          parent: CATEGORIA_INSCRICAO_ID,
          permissionOverwrites: [
            {
              id: guild.id,
              deny: ['ViewChannel']
            },
            {
              id: member.id,
              allow: ['ViewChannel', 'SendMessages', 'ReadMessageHistory']
            },
            {
              id: '1454671066533466185', // Cargo Arbitragem
              allow: ['ViewChannel', 'SendMessages', 'ReadMessageHistory']
            }
          ]
        });

        // Salva no banco
        await Inscricao.create({
          userId: member.id,
          guildId: guild.id,
          canalId: canal.id
        });

        const embed = new EmbedBuilder()
          .setColor('#2b2d31')
          .setTitle('📝 Inscrição de Equipe')
          .setDescription(
      `Olá ${member}!

      Um membro da **arbitragem** irá te atender em breve.

      📌 Envie as informações solicitadas e aguarde a confirmação do staff.

      ⚠️ Este canal é exclusivo para sua inscrição.`
          );

        const row = new ActionRowBuilder().addComponents(
          new ButtonBuilder()
            .setCustomId('apagar_inscricao')
            .setLabel('🗑️ Apagar inscrição')
            .setStyle(ButtonStyle.Danger)
        );

        await canal.send({ content: `${member}`, embeds: [embed], components: [row] });

        await interaction.reply({
          content: `✅ Canal de inscrição criado: ${canal}`,
          ephemeral: true
        });
      }

      /* =======================
      BOTÃO — APAGAR INSCRIÇÃO
      ======================= */
      if (interaction.customId === 'apagar_inscricao') {
        const member = interaction.member;

        const isStaff = member.roles.cache.has('1454671066533466185');

        if (!isStaff) {
          return interaction.reply({
            content: '❌ Apenas a arbitragem pode apagar este canal.',
            ephemeral: true
          });
        }

        const registro = await Inscricao.findOne({
          canalId: interaction.channel.id,
          status: 'aberta'
        });

        if (registro) {
          registro.status = 'cancelada';
          await registro.save();
        }

        await interaction.reply({
          content: '🗑️ Canal será apagado em 5 segundos...',
          ephemeral: true
        });

        setTimeout(() => {
          interaction.channel.delete().catch(() => {});
        }, 5000);
      }
    }
  }
};