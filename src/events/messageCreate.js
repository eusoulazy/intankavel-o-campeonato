const { Events, EmbedBuilder } = require('discord.js');

const PREFIX = '%';

module.exports = {
  name: Events.MessageCreate,
  async execute(message, client) {
    if (!message) return;
    if (message.author.bot) return;
    if (!message.content.startsWith(PREFIX)) return;

    const args = message.content.slice(PREFIX.length).trim().split(/ +/);
    const commandName = args.shift().toLowerCase();

    const command =
      client.commands.get(commandName) ||
      client.commands.find(cmd => cmd.aliases?.includes(commandName));

    if (!command || !command.executePrefix) {
      const embed = new EmbedBuilder()
        .setColor('Red')
        .setDescription('❌ Comando não encontrado.');

      return message.reply({ embeds: [embed] });
    }

    try {
      await command.executePrefix(client, message, args);
    } catch (error) {
      console.error(error);

      const errorEmbed = new EmbedBuilder()
        .setColor('Red')
        .setDescription('❌ Ocorreu um erro ao executar este comando.');

      await message.reply({ embeds: [errorEmbed] });
    }
  }
};
