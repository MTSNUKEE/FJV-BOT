const {
  EmbedBuilder,
  MessageFlags,
  PermissionFlagsBits,
  SlashCommandBuilder,
} = require('discord.js');

const DEFAULT_ANNOUNCEMENTS_CHANNEL_ID = '1560070534753161237';

module.exports = {
  data: new SlashCommandBuilder()
    .setName('anuncio')
    .setDescription('Publica um anúncio no canal de avisos.')
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageMessages)
    .addStringOption((option) =>
      option
        .setName('titulo')
        .setDescription('Título do anúncio.')
        .setMaxLength(256)
        .setRequired(true),
    )
    .addStringOption((option) =>
      option
        .setName('mensagem')
        .setDescription('Conteúdo do anúncio.')
        .setMaxLength(4000)
        .setRequired(true),
    )
    .addStringOption((option) =>
      option
        .setName('mencionar')
        .setDescription('Quem deve ser notificado.')
        .addChoices(
          { name: 'Ninguém', value: 'none' },
          { name: '@everyone', value: 'everyone' },
          { name: '@here', value: 'here' },
        ),
    ),

  async execute(interaction) {
    const titulo = interaction.options.getString('titulo', true);
    const mensagem = interaction.options.getString('mensagem', true);
    const mention = interaction.options.getString('mencionar');
    const channelId =
      process.env.CANAL_AVISOS_ID || DEFAULT_ANNOUNCEMENTS_CHANNEL_ID;
    const channel = await interaction.client.channels.fetch(channelId);

    if (!channel?.isTextBased() || typeof channel.send !== 'function') {
      await interaction.reply({
        content: 'O canal de avisos configurado não é um canal de texto válido.',
        flags: MessageFlags.Ephemeral,
      });
      return;
    }

    const embed = new EmbedBuilder()
      .setColor(0x3498db)
      .setTitle(titulo)
      .setDescription(mensagem)
      .setFooter({ text: `Anúncio de ${interaction.user.tag}` })
      .setTimestamp();
    const mentionText =
      mention === 'everyone'
        ? '@everyone'
        : mention === 'here'
          ? '@here'
          : undefined;

    await channel.send({
      content: mentionText,
      embeds: [embed],
      allowedMentions: { parse: mentionText ? ['everyone'] : [] },
    });

    await interaction.reply({
      content: 'Anúncio publicado com sucesso.',
      flags: MessageFlags.Ephemeral,
    });
  },
};
