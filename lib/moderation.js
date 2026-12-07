async function getModerationTarget(interaction, user) {
  if (!interaction.guild) {
    return { error: 'Este comando só pode ser usado em um servidor.' };
  }

  let target;
  try {
    target = await interaction.guild.members.fetch(user.id);
  } catch (error) {
    if (error.code === 10007) {
      return { error: 'Esse usuário não é membro deste servidor.' };
    }

    throw error;
  }

  if (target.id === interaction.guild.ownerId) {
    return { error: 'O proprietário do servidor não pode ser punido por este comando.' };
  }

  const botMember =
    interaction.guild.members.me ?? (await interaction.guild.members.fetchMe());

  if (botMember.roles.highest.comparePositionTo(target.roles.highest) <= 0) {
    return {
      error: 'Não posso punir esse usuário: o cargo dele é igual ou superior ao meu.',
    };
  }

  if (interaction.user.id !== interaction.guild.ownerId) {
    const moderator = await interaction.guild.members.fetch(interaction.user.id);

    if (moderator.roles.highest.comparePositionTo(target.roles.highest) <= 0) {
      return {
        error:
          'Você não pode punir esse usuário: o cargo dele é igual ou superior ao seu.',
      };
    }
  }

  return { member: target };
}

module.exports = { getModerationTarget };
