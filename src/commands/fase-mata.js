const {
  SlashCommandBuilder,
  EmbedBuilder,
  PermissionFlagsBits
} = require('discord.js');

module.exports = {
  name: 'fase-mata',
  aliases: ['regrascamp', 'regrasfifa'],

  data: new SlashCommandBuilder()
    .setName('fase-mata')
    .setDescription('📜 Envia as regras do campeonato EA FC 26'),

  // SLASH COMMAND
  async executeSlash(client, interaction) {
    const embed = new EmbedBuilder()
      .setDescription(
`# 📕 Informações
 
**Fase de Grupos**:
・8 grupos com 4 equipes, classificam 2 equipes por grupo. 
・Vitória: 3 pontos | Empate: 1 ponto | Derrota: 0 pts  
・Não há prorrogação.  
・Desempate: saldo de gols.  

**Mata-mata**
・16 equipes em jogo único  
・Oitavas, Quartas, Semifinal e Final  
・Empate leva à prorrogação (120 min)  
・Persistindo empate: pênaltis

**Resultados e Estatísticas**
Cada grupo terá seu chat de mídias para os participantes enviarem o print do resultado da partida e as estatísticas dos jogadores (G/A).
`)
      .setFooter({ text: 'Organização do Campeonato' })
      .setTimestamp();

    await interaction.channel.send({ embeds: [embed] });
    await interaction.reply({
      content: '✅ Regras do campeonato enviadas.',
      ephemeral: true
    });
  },

  // PREFIX COMMAND (%)
  async executePrefix(client, message) {
    // ignora se não for admin
    if (!message.member.permissions.has(PermissionFlagsBits.Administrator)) {
      return;
    }

    const embed = new EmbedBuilder()
      .setColor('#2b2d31')
      .setTitle('📜 Regras do Campeonato ┃ EA FC 26 ⚽')
      .setDescription(
`## 🅰️ FASE DE GRUPOS
• 8 grupos com 4 equipes  
• Classificam **2 por grupo**  
• Sem prorrogação  
• Desempate por saldo de gols  

## 🔥 MATA-MATA
• Jogo único  
• Prorrogação + pênaltis  

## 🚨 REGRAS
• Bugs = desclassificação  
• 10 min de tolerância  
• W.O em ausência`
      )
      .setFooter({ text: 'Organização do Campeonato' })
      .setTimestamp();

    await message.channel.send({ embeds: [embed] });
  }
};
