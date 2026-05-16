const {
  SlashCommandBuilder,
  EmbedBuilder,
  PermissionFlagsBits
} = require('discord.js');

module.exports = {
  name: 'regras-fifa',
  aliases: ['regrasfc', 'regrascampeonato'],

  data: new SlashCommandBuilder()
    .setName('regras-fifa')
    .setDescription('📜 Envia as regras do campeonato de FIFA / EA FC 26'),

  // SLASH COMMAND
  async executeSlash(client, interaction) {
    const embed = new EmbedBuilder()
      .setColor('#2b2d31')
      .setDescription(
`# 🏆 Regras do Campeonato

Estas regras são obrigatórias para todos os participantes do campeonato. O descumprimento pode resultar em **eliminação imediata**.

1. **Uso de Bugs e Exploits**
É estritamente proibido o uso de bugs, exploits ou falhas do jogo. Caso o uso seja comprovado, a equipe será desclassificada do campeonato.


2. **Tempo de Tolerância (W.O)**
As equipes têm 10 minutos de tolerância para iniciar a partida. Após esse tempo a equipe ausente será eliminada por W.O.

3. **Desconexões**
・Quedas de conexão nos primeiros minutos podem resultar em reinício.
・Desconexões recorrentes ou suspeitas serão analisadas.
・Tentativas de desconexão proposital resultam em derrota automática.

4. **Outros**
・Não marcar repetidas vezes a equipe staff
・Proibido QQ
・Não é necessário usar uniforme do time que foi destinado a você

4. **Decisão da Staff**
A organização se reserva o direito de:
・Analisar provas
・Aplicar punições
・Tomar decisões finais em casos não previstos

-# Ao participar do campeonato, você declara estar ciente e de acordo com todas as regras acima.
`)
        .setImage('https://cdn.discordapp.com/attachments/1260683651587375286/1260683795791740978/1D194A58-3860-4A3F-B978-3F84817CDF50.png');;

    await interaction.channel.send({ embeds: [embed] });
    await interaction.reply({
      content: '✅ Regras do campeonato enviadas com sucesso.',
      ephemeral: true
    });
  },

  // PREFIX COMMAND (%regras-fifa)
  async executePrefix(client, message, args) {
    // 🔕 Ignora se não for admin
    if (!message.member.permissions.has(PermissionFlagsBits.Administrator)) return;

    const embed = new EmbedBuilder()
      .setColor('#2b2d31')
      .setDescription(
`# 📜 Regras do Campeonato ┃ EA FC 26 ⚽🏆

🚫 Uso de bugs resulta em **desclassificação imediata**.
⏱️ **10 minutos de tolerância** para iniciar a partida — após isso é **W.O**.
🤝 Respeito e fair play são obrigatórios.
🛡️ A decisão da organização é final.

Boa sorte a todos! 🍀⚽`
      );

    await message.channel.send({ embeds: [embed] });
  }
};
