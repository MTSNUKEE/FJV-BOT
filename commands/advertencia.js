const {
  EmbedBuilder,
  MessageFlags,
  PermissionFlagsBits,
  SlashCommandBuilder,
} = require('discord.js');
const { getModerationTarget } = require('../lib/moderation');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('advertencia')
    .setDescription('Envia uma advertência ao usuário por mensagem direta.')
    .setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers)
    .addUserOption((option) =>
      option
        .setName('usuario')
        .setDescription('Usuário que receberá a advertência.')
        .setRequired(true),
    )
    .addStringOption((option) =>
      option
        .setName('motivo')
        .setDescription('Motivo da advertência.')
        .setMaxLength(4000)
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

    const embed = new EmbedBuilder()
      .setColor(0xffa500)
      .setTitle('Advertência da moderação')
      .setDescription(`Motivo: ${motivo}`)
      .setFooter({ text: interaction.guild.name })
      .setTimestamp();

    let delivered = true;
    try {
      await user.send({ embeds: [embed] });
    } catch (error) {
      delivered = false;
      console.warn(`Não foi possível enviar a advertência por DM a ${user.id}:`, error);
    }

    await interaction.reply({
      content: delivered
        ? `Advertência enviada para ${user.tag}.`
        : `A advertência não pôde ser entregue por DM a ${user.tag}.`,
      flags: MessageFlags.Ephemeral,
    });
  },
};
