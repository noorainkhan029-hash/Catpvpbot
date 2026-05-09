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

const {
  sendRegisterPanel,
  handleRegisterButton,
  handleRegisterMenu
} = require("./register");

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.GuildMembers
  ]
});

client.once(
  Events.ClientReady,
  async () => {

    console.log(
      `${client.user.tag} online`
    );

    const rest = new REST({
      version: "10"
    }).setToken(TOKEN);

    await rest.put(
      Routes.applicationCommands(
        CLIENT_ID
      ),
      {
        body: [
          queueCommand.toJSON()
        ]
      }
    );

    console.log(
      "✅ Commands registered"
    );

    await sendRegisterPanel(
      client
    );
  }
);

client.on(
  Events.InteractionCreate,
  async interaction => {

    try {

      if (
        interaction.isChatInputCommand()
      ) {

        if (
          interaction.commandName ===
          "queuepanel"
        ) {
          await createQueue(
            interaction
          );
        }
      }

      if (
        interaction.isStringSelectMenu()
      ) {

        if (
          interaction.customId ===
          "gamemode_select"
        ) {
          await handleMenu(
            interaction
          );
        }

        if (
          interaction.customId ===
          "register_select"
        ) {
          await handleRegisterMenu(
            interaction
          );
        }
      }

      if (
        interaction.isButton()
      ) {

        if (
          interaction.customId ===
          "register"
        ) {
          await handleRegisterButton(
            interaction
          );
        }

        else {
          await handleButtons(
            interaction
          );
        }
      }

    } catch (err) {

      console.log(err);

      if (
        !interaction.replied
      ) {
        await interaction.reply({
          content:
            "❌ Error occurred.",
          ephemeral: true
        });
      }
    }
  }
);

client.login(TOKEN);
