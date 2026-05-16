const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

module.exports = {
  name: 'ping',
  aliases: ['p', 'latencia', 'ms'],

  data: new SlashCommandBuilder()
    .setName('ping')
    .setDescription('Mostra o ping do bot'),

  async executeSlash(client, interaction) {
    const embed = new EmbedBuilder()
      .setColor('Green')
      .setDescription(`🏓 **Pong!** \`${client.ws.ping}ms\``);

    await interaction.reply({ embeds: [embed] });
  },

  async executePrefix(client, message, args) {
    const embed = new EmbedBuilder()
      .setColor('Green')
      .setDescription(`🏓 **Pong!** \`${client.ws.ping}ms\``);

    await message.reply({ embeds: [embed] });
  }
};