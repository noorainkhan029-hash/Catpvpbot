const {
  Client,
  GatewayIntentBits,
  REST,
  Routes,
  Events
} = require("discord.js");

const {
  TOKEN,
  CLIENT_ID
} = require("./config");

const {
  queueCommand,
  createQueue,
  handleMenu,
  handleButtons
} = require("./queues");

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages
  ]
});

client.once(Events.ClientReady, async () => {
  console.log(`${client.user.tag} online`);

  const rest = new REST({
    version: "10"
  }).setToken(TOKEN);

  await rest.put(
    Routes.applicationCommands(CLIENT_ID),
    {
      body: [queueCommand.toJSON()]
    }
  );

  console.log("✅ Commands registered");
});

client.on(
  Events.InteractionCreate,
  async interaction => {

    if (
      interaction.isChatInputCommand()
    ) {
      if (
        interaction.commandName ===
        "queuepanel"
      ) {
        await createQueue(interaction);
      }
    }

    if (
      interaction.isStringSelectMenu()
    ) {
      if (
        interaction.customId ===
        "gamemode_select"
      ) {
        await handleMenu(interaction);
      }
    }

    if (interaction.isButton()) {
      await handleButtons(interaction);
    }
  }
);

client.login(TOKEN);
