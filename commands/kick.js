const {
  MessageFlags,
  PermissionFlagsBits,
  SlashCommandBuilder,
} = require('discord.js');
const { getModerationTarget } = require('../lib/moderation');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('kick')
    .setDescription('Expulsa um membro do servidor.')
    .setDefaultMemberPermissions(PermissionFlagsBits.KickMembers)
    .addUserOption((option) =>
      option
        .setName('usuario')
        .setDescription('Usuário que será expulso.')
        .setRequired(true),
    )
    .addStringOption((option) =>
      option
        .setName('motivo')
        .setDescription('Motivo da expulsão.')
        .setMaxLength(512)
        .setRequired(true),
    ),

  async execute(interaction) {
    const user = interaction.options.getUser('usuario', true);
    const motivo = interaction.options.getString('motivo', true);
    const result = await getModerationTarget(interaction, user);

    if (result.error) {
      await interaction.reply({
        content: result.error,
        flags: MessageFlags.Ephemeral,
      });
      return;
    }

    if (!result.member.kickable) {
      await interaction.reply({
        content: 'Não tenho permissão ou hierarquia suficiente para expulsar esse usuário.',
        flags: MessageFlags.Ephemeral,
      });
      return;
    }

    let dmDelivered = true;
    try {
      await user.send(`Você foi expulso de **${interaction.guild.name}**.\nMotivo: ${motivo}`);
    } catch (error) {
      dmDelivered = false;
      console.warn(`Não foi possível avisar por DM o usuário ${user.id} antes da expulsão:`, error);
    }

    await result.member.kick(motivo);

    await interaction.reply({
      content: `**${user.tag}** foi expulso. ${
        dmDelivered ? 'A DM foi entregue.' : 'Não foi possível entregar a DM.'
      }`,
      flags: MessageFlags.Ephemeral,
    });
  },
};
