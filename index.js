const { 
  Client, 
  GatewayIntentBits, 
  SlashCommandBuilder,
  REST,
  Routes
} = require('discord.js');

const client = new Client({
  intents: [GatewayIntentBits.Guilds]
});

const commands = [
  new SlashCommandBuilder()
    .setName('tiertest')
    .setDescription('Start a tier test')
].map(command => command.toJSON());

const rest = new REST({ version: '10' }).setToken("YOUR_BOT_TOKEN");

(async () => {
  try {
    await rest.put(
      Routes.applicationCommands("YOUR_CLIENT_ID"),
      { body: commands }
    );

    console.log('Slash command registered');
  } catch (error) {
    console.error(error);
  }
})();

client.on('ready', () => {
  console.log(`Logged in as ${client.user.tag}`);
});

client.on('interactionCreate', async interaction => {
  if (!interaction.isChatInputCommand()) return;

  if (interaction.commandName === 'tiertest') {
    await interaction.reply('⚔️ Tier test started!');
  }
});

client.login("MTUwMTIxMTM1MDQ2NDk5MTM2Mw.GjuYla.zcfQ1cWikGhfzQkzxWITMMFbz1P7jEhJLuUXK8");
