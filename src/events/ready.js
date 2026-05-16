const { Events, ActivityType } = require('discord.js');
const slashRegister = require('../handlers/slashRegister');

module.exports = {
  name: Events.ClientReady,
  once: true,
  async execute(client) {
    console.log(`🤖 Logado como ${client.user.tag}`);

    client.user.setStatus('idle');
    client.user.setActivity({
      name: 'EA FC 26',
      type: ActivityType.Playing
    });

    await slashRegister(client);
  }
};
