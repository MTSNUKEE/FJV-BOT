const {
  MessageFlags,
  PermissionFlagsBits,
  SlashCommandBuilder,
} = require('discord.js');
const { getModerationTarget } = require('../lib/moderation');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('timeout')
    .setDescription('Aplica um timeout temporário a um membro.')
    .setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers)
    .addUserOption((option) =>
      option
        .setName('usuario')
        .setDescription('Usuário que receberá o timeout.')
        .setRequired(true),
    )
    .addIntegerOption((option) =>
      option
        .setName('minutos')
        .setDescription('Duração do timeout em minutos (até 28 dias).')
        .setMinValue(1)
        .setMaxValue(40320)
        .setRequired(true),
    )
    .addStringOption((option) =>
      option
        .setName('motivo')
        .setDescription('Motivo do timeout.')
        .setMaxLength(512)
        .setRequired(true),
    ),

  async execute(interaction) {
    const user = interaction.options.getUser('usuario', true);
    const minutes = interaction.options.getInteger('minutos', true);
    const motivo = interaction.options.getString('motivo', true);
    const result = await getModerationTarget(interaction, user);

    if (result.error) {
      await interaction.reply({
        content: result.error,
        flags: MessageFlags.Ephemeral,
      });
      return;
    }

    if (!result.member.moderatable) {
      await interaction.reply({
        content: 'Não tenho permissão ou hierarquia suficiente para aplicar timeout nesse usuário.',
        flags: MessageFlags.Ephemeral,
      });
      return;
    }

    await result.member.timeout(minutes * 60 * 1000, motivo);

    let dmDelivered = true;
    try {
      await user.send(
        `Você recebeu timeout de ${minutes} minuto(s) em **${interaction.guild.name}**.\nMotivo: ${motivo}`,
      );
    } catch (error) {
      dmDelivered = false;
      console.warn(`Não foi possível notificar por DM o usuário ${user.id} sobre o timeout:`, error);
    }

    await interaction.reply({
      content: `**${user.tag}** recebeu timeout por ${minutes} minuto(s). ${
        dmDelivered ? 'A DM foi entregue.' : 'Não foi possível entregar a DM.'
      }`,
      flags: MessageFlags.Ephemeral,
    });
  },
};
