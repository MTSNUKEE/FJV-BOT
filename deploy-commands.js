const fs = require('node:fs');
const path = require('node:path');
require('dotenv').config({ path: path.join(__dirname, '.env') });

const { REST, Routes } = require('discord.js');

const { DISCORD_TOKEN, CLIENT_ID, GUILD_ID } = process.env;
const missingEnvironmentVariables = [
  ['DISCORD_TOKEN', DISCORD_TOKEN],
  ['CLIENT_ID', CLIENT_ID],
  ['GUILD_ID', GUILD_ID],
]
  .filter(([, value]) => !value)
  .map(([name]) => name);

if (missingEnvironmentVariables.length > 0) {
  throw new Error(
    `Variáveis ausentes no .env: ${missingEnvironmentVariables.join(', ')}`,
  );
}

const commandsPath = path.join(__dirname, 'commands');
const commandFiles = fs
  .readdirSync(commandsPath)
  .filter((file) => file.endsWith('.js'));
const commands = commandFiles.map((file) => {
  const command = require(path.join(commandsPath, file));

  if (!command.data || !command.execute) {
    throw new Error(`O comando ${file} precisa exportar data e execute.`);
  }

  return command.data.toJSON();
});

const rest = new REST({ version: '10' }).setToken(DISCORD_TOKEN);

async function deployCommands() {
  await rest.put(Routes.applicationGuildCommands(CLIENT_ID, GUILD_ID), {
    body: commands,
  });

  console.log(`${commands.length} comandos registrados no servidor ${GUILD_ID}.`);
}

deployCommands().catch((error) => {
  console.error('Não foi possível registrar os comandos:', error);
  process.exitCode = 1;
});
