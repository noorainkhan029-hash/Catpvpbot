const {
  Client,
  GatewayIntentBits,
  REST,
  Routes,
  SlashCommandBuilder,
  Events
} = require("discord.js");

const config = require("./config.js");

const {
  handleQueueInteraction,
  createQueuePanel
} = require("./queues.js");

const {
  handleRegisterButton,
  handleRegisterMenu,
  sendRegisterPanel
} = require("./register.js");

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.GuildMembers
  ]
});

client.once(Events.ClientReady, async () => {

  console.log(`${client.user.tag} online`);

  // REGISTER COMMANDS
  const commands = [
    new SlashCommandBuilder()
      .setName("queuepanel")
      .setDescription("Create a queue panel")
  ].map(cmd => cmd.toJSON());

  const rest = new REST({ version: "10" })
    .setToken(config.TOKEN);

  try {

    await rest.put(
      Routes.applicationCommands(
        config.CLIENT_ID
      ),
      { body: commands }
    );

    console.log("✅ Commands registered");

  } catch (err) {
    console.log(err);
  }

  // SEND REGISTER PANEL
  try {

    await sendRegisterPanel(client);

    console.log("✅ Register panel sent");

  } catch (err) {
    console.log(err);
  }

});

client.on(
  Events.InteractionCreate,
  async interaction => {

    // SLASH COMMANDS
    if (interaction.isChatInputCommand()) {

      if (
        interaction.commandName ===
        "queuepanel"
      ) {

        if (
          !interaction.member.roles.cache.has(
            config.TESTER_ROLE_ID
          )
        ) {
          return interaction.reply({
            content:
              "❌ Tester only command.",
            ephemeral: true
          });
        }

        return createQueuePanel(
          interaction
        );
      }
    }

    // REGISTER BUTTON
    if (
      interaction.isButton() &&
      interaction.customId ===
        "register"
    ) {
      return handleRegisterButton(
        interaction
      );
    }

    // REGISTER MENU
    if (
      interaction.isStringSelectMenu() &&
      interaction.customId ===
        "register_select"
    ) {
      return handleRegisterMenu(
        interaction
      );
    }

    // QUEUE SYSTEM
    if (
      interaction.isButton()
    ) {
      return handleQueueInteraction(
        interaction
      );
    }

  }
);

client.login(config.TOKEN);
