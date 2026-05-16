const {
  SlashCommandBuilder,
  EmbedBuilder,
  PermissionFlagsBits
} = require('discord.js');

module.exports = {
  name: 'regras',
  aliases: ['rules'],

  data: new SlashCommandBuilder()
    .setName('regras')
    .setDescription('📜 Envia a mensagem de regras do servidor'),

  // =========================
  // SLASH COMMAND
  // =========================
  async executeSlash(client, interaction) {
    const embed = new EmbedBuilder()
      .setColor('#2b2d31')
      .setDescription(`# Regras ┃ INTANKAVEL 🏆

A moderação se reserva o direito de aplicar penalidades a qualquer usuário que violar as seguintes regras:

1. **Respeito às Diretrizes do Discord**\nEste servidor deve seguir as [Diretrizes da Comunidade](https://discord.com/guidelines) e os [Termos de Serviço do Discord](https://discord.com/terms). A violação pode resultar em ações disciplinares.\n
2. **Comportamento Respeitoso**\nTodos os membros devem tratar uns aos outros com respeito. Comentários ofensivos, ameaças ou assédio não serão tolerados. Lembre-se: somos uma comunidade inclusiva!\n
3. **Proibição de Conteúdo NSFW**\nNão é permitido compartilhar conteúdo NSFW ou NSFL. O descumprimento desta regra poderá resultar em expulsão imediata.\n
4. **Proibição de Discurso de Ódio**\nDisseminar ódio, violência ou apologia a ideologias extremistas é estritamente proibido. Isso se aplica a mensagens privadas e públicas.\n
5. **Uso Adequado dos Canais**\nCada canal tem um propósito específico. Evite spam e siga as regras de cada canal para manter a ordem e a clareza nas conversas.\n
6. **Divulgação Não Autorizada**\nÉ proibido compartilhar links ou conteúdo de outras comunidades sem autorização. Respeite a privacidade dos outros e evite doxxing.\n
7. **Respeito à Equipe de Moderação**\nA equipe de moderação é composta por membros dedicados. Qualquer desrespeito à equipe não será tolerado e pode resultar em penalidades.\n
8. **Denúncias e Problemas**\nCaso você enfrente problemas ou testemunhe comportamentos inadequados, entre em contato com um membro da equipe de moderação.

-# Estas regras são orientações e podem ser complementadas pela administração. O bom senso deve ser sempre aplicado em qualquer situação.`)
      .setImage('https://cdn.discordapp.com/attachments/1260683651587375286/1260683795791740978/1D194A58-3860-4A3F-B978-3F84817CDF50.png');

    await interaction.channel.send({ embeds: [embed] });
    await interaction.reply({
      content: '✅ Mensagem de regras enviada com sucesso.',
      ephemeral: true
    });
  },

  // =========================
  // PREFIX COMMAND
  // =========================
  async executePrefix(client, message) {

    if (!message.member.permissions.has(PermissionFlagsBits.Administrator)) return;

    const embed = new EmbedBuilder()
      .setColor('#2b2d31')
      .setDescription(`# Regras ┃ OS BRABISSIMOS🏆

A moderação se reserva o direito de aplicar penalidades a qualquer usuário que violar as seguintes regras:

1. **Respeito às Diretrizes do Discord**
2. **Comportamento Respeitoso**
3. **Proibição de Conteúdo NSFW**
4. **Proibição de Discurso de Ódio**
5. **Uso Adequado dos Canais**
6. **Divulgação Não Autorizada**
7. **Respeito à Equipe de Moderação**
8. **Denúncias e Problemas**

-# Estas regras podem ser atualizadas a qualquer momento.`)
      .setImage('https://cdn.discordapp.com/attachments/1260683651587375286/1260683795791740978/1D194A58-3860-4A3F-B978-3F84817CDF50.png');

    await message.channel.send({ embeds: [embed] });
  }
};
