const {
  MessageFlags,
  PermissionFlagsBits,
  SlashCommandBuilder,
} = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('clear')
    .setDescription('Apaga mensagens recentes deste canal.')
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageMessages)
    .addIntegerOption((option) =>
      option
        .setName('quantidade')
        .setDescription('Quantidade de mensagens a apagar (1 a 100).')
        .setMinValue(1)
        .setMaxValue(100)
        .setRequired(true),
    ),

  async execute(interaction) {
    const quantity = interaction.options.getInteger('quantidade', true);
    const channel = interaction.channel;

    if (typeof channel?.bulkDelete !== 'function') {
      await interaction.reply({
        content: 'Este comando só pode ser usado em um canal que permita apagar mensagens em lote.',
        flags: MessageFlags.Ephemeral,
      });
      return;
    }

    const deleted = await channel.bulkDelete(quantity, true);

    await interaction.reply({
      content: `${deleted.size} mensagem(ns) removida(s). Mensagens com mais de 14 dias não podem ser apagadas em lote.`,
      flags: MessageFlags.Ephemeral,
    });
  },
};
