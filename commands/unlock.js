const {
  ChannelType,
  EmbedBuilder,
  MessageFlags,
  PermissionFlagsBits,
  SlashCommandBuilder,
} = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('unlock')
    .setDescription('Destranca um canal de texto para @everyone.')
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageChannels)
    .addChannelOption((option) =>
      option
        .setName('canal')
        .setDescription('Canal que será destrancado (padrão: canal atual).')
        .addChannelTypes(ChannelType.GuildText),
    ),

  async execute(interaction) {
    const channel = interaction.options.getChannel('canal') ?? interaction.channel;

    if (channel.type !== ChannelType.GuildText) {
      await interaction.reply({
        content: 'Este comando só pode ser usado em um canal de texto do servidor.',
        flags: MessageFlags.Ephemeral,
      });
      return;
    }

    await channel.permissionOverwrites.edit(interaction.guild.roles.everyone, {
      SendMessages: true,
    });

    let noticeSent = true;
    try {
      await channel.send({
        embeds: [
          new EmbedBuilder()
            .setColor(0x2ecc71)
            .setDescription('🔓 Este canal foi destrancado pela moderação.'),
        ],
      });
    } catch (error) {
      noticeSent = false;
      console.error(`O canal ${channel.id} foi destrancado, mas não foi possível publicar o aviso:`, error);
    }

    await interaction.reply({
      content: noticeSent
        ? `🔓 ${channel} foi destrancado.`
        : `${channel} foi destrancado, mas não consegui publicar o aviso visual no canal.`,
      flags: MessageFlags.Ephemeral,
    });
  },
};
