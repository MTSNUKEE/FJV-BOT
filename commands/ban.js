const {
  MessageFlags,
  PermissionFlagsBits,
  SlashCommandBuilder,
} = require('discord.js');
const { getModerationTarget } = require('../lib/moderation');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('ban')
    .setDescription('Bane um membro do servidor.')
    .setDefaultMemberPermissions(PermissionFlagsBits.BanMembers)
    .addUserOption((option) =>
      option
        .setName('usuario')
        .setDescription('Usuário que será banido.')
        .setRequired(true),
    )
    .addStringOption((option) =>
      option
        .setName('motivo')
        .setDescription('Motivo do banimento.')
        .setMaxLength(512)
        .setRequired(true),
    )
    .addIntegerOption((option) =>
      option
        .setName('dias_mensagens')
        .setDescription('Dias de mensagens recentes a apagar (0 a 7).')
        .setMinValue(0)
        .setMaxValue(7),
    ),

  async execute(interaction) {
    const user = interaction.options.getUser('usuario', true);
    const motivo = interaction.options.getString('motivo', true);
    const days = interaction.options.getInteger('dias_mensagens') ?? 0;
    const result = await getModerationTarget(interaction, user);

    if (result.error) {
      await interaction.reply({
        content: result.error,
        flags: MessageFlags.Ephemeral,
      });
      return;
    }

    if (!result.member.bannable) {
      await interaction.reply({
        content: 'Não tenho permissão ou hierarquia suficiente para banir esse usuário.',
        flags: MessageFlags.Ephemeral,
      });
      return;
    }

    let dmDelivered = true;
    try {
      await user.send(`Você foi banido de **${interaction.guild.name}**.\nMotivo: ${motivo}`);
    } catch (error) {
      dmDelivered = false;
      console.warn(`Não foi possível avisar por DM o usuário ${user.id} antes do ban:`, error);
    }

    await interaction.guild.members.ban(user, {
      deleteMessageSeconds: days * 24 * 60 * 60,
      reason: motivo,
    });

    await interaction.reply({
      content: `**${user.tag}** foi banido. ${
        dmDelivered ? 'A DM foi entregue.' : 'Não foi possível entregar a DM.'
      }`,
      flags: MessageFlags.Ephemeral,
    });
  },
};
