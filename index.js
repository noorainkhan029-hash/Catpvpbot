const {
  Client,
  GatewayIntentBits,
  SlashCommandBuilder,
  REST,
  Routes
} = require('discord.js');

const TOKEN = "MTUwMTIxMTM1MDQ2NDk5MTM2Mw.Gp5LhP.VN5z_WWa87egLWKZ_hiRdMGEm2R_DcomkOLP9g";
const CLIENT_ID = "1501211350464991363";

const client = new Client({
  intents: [GatewayIntentBits.Guilds]
});

const commands = [
  new SlashCommandBuilder()
    .setName('tiertest')
    .setDescription('Start a Minecraft tier test')
].map(command => command.toJSON());

const rest = new REST({ version: '10' }).setToken(MTUwMTIxMTM1MDQ2NDk5MTM2Mw.Gp5LhP.VN5z_WWa87egLWKZ_hiRdMGEm2R_DcomkOLP9g);

(async () => {
  try {
    console.log('Registering slash commands...');

    await rest.put(
      Routes.applicationCommands(1501211350464991363),
      { body: commands }
    );

    console.log('Slash commands registered!');
  } catch (error) {
    console.error(error);
  }
})();

client.once('ready', () => {
  console.log(`Logged in as ${client.user.tag}`);
});

client.on('interactionCreate', async interaction => {
  if (!interaction.isChatInputCommand()) return;

  if (interaction.commandName === 'tiertest') {
    await interaction.reply('🔥 Tier test started! Good luck.');
  }
});

client.login(MTUwMTIxMTM1MDQ2NDk5MTM2Mw.Gp5LhP.VN5z_WWa87egLWKZ_hiRdMGEm2R_DcomkOLP9g);
