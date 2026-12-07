const {
  ChannelType,
  EmbedBuilder,
  MessageFlags,
  PermissionFlagsBits,
  SlashCommandBuilder,
} = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('lock')
    .setDescription('Tranca um canal de texto para @everyone.')
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageChannels)
    .addChannelOption((option) =>
      option
        .setName('canal')
        .setDescription('Canal que será trancado (padrão: canal atual).')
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
      SendMessages: false,
    });

    let noticeSent = true;
    try {
      await channel.send({
        embeds: [
          new EmbedBuilder()
            .setColor(0xe74c3c)
            .setDescription('🔒 Este canal foi trancado pela moderação.'),
        ],
      });
    } catch (error) {
      noticeSent = false;
      console.error(`O canal ${channel.id} foi trancado, mas não foi possível publicar o aviso:`, error);
    }

    await interaction.reply({
      content: noticeSent
        ? `🔒 ${channel} foi trancado.`
        : `${channel} foi trancado, mas não consegui publicar o aviso visual no canal.`,
      flags: MessageFlags.Ephemeral,
    });
  },
};
