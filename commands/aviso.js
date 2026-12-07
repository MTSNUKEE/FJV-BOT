const {
  EmbedBuilder,
  MessageFlags,
  PermissionFlagsBits,
  SlashCommandBuilder,
} = require('discord.js');
const { getModerationTarget } = require('../lib/moderation');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('aviso')
    .setDescription('Envia um aviso de moderação por mensagem direta.')
    .setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers)
    .addUserOption((option) =>
      option
        .setName('usuario')
        .setDescription('Usuário que receberá o aviso.')
        .setRequired(true),
    )
    .addStringOption((option) =>
      option
        .setName('motivo')
        .setDescription('Motivo do aviso.')
        .setMaxLength(4000)
        .setRequired(true),
    ),

  async execute(interaction) {
    if (!interaction.guild) {
      await interaction.reply({
        content: 'Este comando só pode ser usado em um servidor.',
        flags: MessageFlags.Ephemeral,
      });
      return;
    }

    const usuario = interaction.options.getUser('usuario', true);
    const motivo = interaction.options.getString('motivo', true);
    const result = await getModerationTarget(interaction, usuario);

    if (result.error) {
      await interaction.reply({
        content: result.error,
        flags: MessageFlags.Ephemeral,
      });
      return;
    }

    const embed = new EmbedBuilder()
      .setColor(0xffa500)
      .setTitle('Aviso da moderação')
      .setDescription(motivo)
      .setFooter({ text: interaction.guild.name })
      .setTimestamp();

    try {
      await usuario.send({ embeds: [embed] });
      await interaction.reply({
        content: `Aviso enviado para ${usuario.tag}.`,
        flags: MessageFlags.Ephemeral,
      });
    } catch (error) {
      if (error.code === 50007) {
        await interaction.reply({
          content: `Não foi possível enviar o aviso para ${usuario.tag}: a DM está bloqueada ou indisponível.`,
          flags: MessageFlags.Ephemeral,
        });
        return;
      }

      throw error;
    }
  },
};
