const {
  Client,
  GatewayIntentBits,
  SlashCommandBuilder,
  REST,
  Routes
} = require('discord.js');

const TOKEN = "MTUwMTIxMTM1MDQ2NDk5MTM2Mw.Gzo_8O.uMFG3HQhTPC5rdTtDP3uvCrvXT7jhACZhoNvek";
const CLIENT_ID = "1501211350464991363";

const client = new Client({
  intents: [GatewayIntentBits.Guilds]
});

const commands = [
  new SlashCommandBuilder()
    .setName('tiertest')
    .setDescription('Start a tier test')
].map(command => command.toJSON());

const rest = new REST({ version: '10' }).setToken(MTUwMTIxMTM1MDQ2NDk5MTM2Mw.Gzo_8O.uMFG3HQhTPC5rdTtDP3uvCrvXT7jhACZhoNvek);

(async () => {
  try {
    console.log('Registering slash commands...');

    await rest.put(
      Routes.applicationCommands(CLIENT_ID),
      { body: commands }
    );

    console.log('Slash commands registered.');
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
    await interaction.reply('Tier test started!');
  }
});

client.login(MTUwMTIxMTM1MDQ2NDk5MTM2Mw.Gzo_8O.uMFG3HQhTPC5rdTtDP3uvCrvXT7jhACZhoNvek);
