const { SlashCommandBuilder } = require('discord.js');

const Campeonato = require('../database/schemas/Campeonato');
const Grupos = require('../database/schemas/Grupos');
const atualizarConfrontos = require('../utils/atualizarConfrontos');

const CARGO_ARBITRAGEM_ID = '1454671066533466185';

const GRUPOS = [
  'Grupo A',
  'Grupo B',
  'Grupo C',
  'Grupo D',
  'Grupo E',
  'Grupo F',
  'Grupo G',
  'Grupo H'
];

module.exports = {
  data: new SlashCommandBuilder()
    .setName('sortear-grupos')
    .setDescription('🎲 Sorteia automaticamente as equipes nos grupos'),

  async executeSlash(client, interaction) {

    if (!interaction.member.roles.cache.has(CARGO_ARBITRAGEM_ID)) {
      return interaction.reply({
        content: '❌ Apenas arbitragem pode usar.',
        ephemeral: true
      });
    }

    const campeonato = await Campeonato.findOne({ ativo: true });

    if (!campeonato) {
      return interaction.reply({
        content: '❌ Nenhum campeonato ativo.',
        ephemeral: true
      });
    }

    if (campeonato.gruposTravados) {
      return interaction.reply({
        content: '🔒 Os grupos estão travados.',
        ephemeral: true
      });
    }

    await interaction.deferReply();

    const gruposExistentes = await Grupos.find({
      guildId: interaction.guild.id
    });

    if (!gruposExistentes.length) {
      return interaction.editReply({
        content: '❌ Nenhum grupo encontrado.'
      });
    }

    // ========================
    // PEGAR TODOS OS TIMES
    // ========================

    let todosTimes = [];

    for (const grupo of gruposExistentes) {
      todosTimes.push(...grupo.times);
    }

    // Remove duplicados
    const unique = new Map();

    todosTimes.forEach(t => {
      unique.set(t.timeRoleId, t);
    });

    todosTimes = [...unique.values()];

    if (!todosTimes.length) {
      return interaction.editReply({
        content: '❌ Não há equipes registradas.'
      });
    }

    // ========================
    // LIMPAR TODOS OS GRUPOS
    // ========================

    for (const grupo of gruposExistentes) {
      grupo.times = [];
      await grupo.save();
    }

    // ========================
    // EMBARALHAR
    // ========================

    todosTimes.sort(() => Math.random() - 0.5);

    // ========================
    // DISTRIBUIÇÃO
    // ========================

    let indexGrupo = 0;

    for (const time of todosTimes) {

      const nomeGrupo = GRUPOS[indexGrupo];

      let grupo = await Grupos.findOne({
        guildId: interaction.guild.id,
        grupoNome: nomeGrupo
      });

      if (!grupo) {
        grupo = await Grupos.create({
          guildId: interaction.guild.id,
          grupoNome: nomeGrupo,
          times: []
        });
      }

      grupo.times.push(time);
      await grupo.save();

      indexGrupo++;

      if (indexGrupo >= GRUPOS.length) {
        indexGrupo = 0;
      }
    }

    await atualizarConfrontos(client, interaction.guild);

    await interaction.editReply({
      content: '🎲 Grupos sorteados com sucesso!'
    });
  }
};