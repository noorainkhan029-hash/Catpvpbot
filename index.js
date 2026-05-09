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
  sendRegisterPanel,
  handleRegisterButton,
  handleRegisterMenu,
  handleRegisterModal
} = require("./register.js");

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.GuildMembers
  ]
});

client.once(Events.ClientReady, async () => {

  console.log(
    `${client.user.tag} online`
  );

  const commands = [

    new SlashCommandBuilder()

      .setName("queuepanel")

      .setDescription(
        "Create queue panel"
      )

  ].map(cmd => cmd.toJSON());

  const rest =
    new REST({
      version: "10"
    }).setToken(config.TOKEN);

  try {

    await rest.put(

      Routes.applicationCommands(
        config.CLIENT_ID
      ),

      {
        body: commands
      }

    );

    console.log(
      "✅ Commands registered"
    );

  } catch (err) {

    console.log(err);

  }

  // AUTO REGISTER PANEL
  await sendRegisterPanel(client);

  console.log(
    "✅ Register panel sent"
  );

});

// INTERACTIONS
client.on(
  Events.InteractionCreate,

  async interaction => {

    // SLASH COMMAND
    if (
      interaction.isChatInputCommand()
    ) {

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
      interaction.isButton()
    ) {

      if (
        interaction.customId ===
        "register"
      ) {

        return handleRegisterButton(
          interaction
        );
      }

      return handleQueueInteraction(
        interaction
      );
    }

    // REGISTER SELECT MENU
    if (
      interaction.isStringSelectMenu()
    ) {

      if (
        interaction.customId ===
        "register_select"
      ) {

        return handleRegisterMenu(
          interaction
        );
      }

      return handleQueueInteraction(
        interaction
      );
    }

    // REGISTER MODAL
    if (
      interaction.isModalSubmit()
    ) {

      if (
        interaction.customId ===
        "register_modal"
      ) {

        return handleRegisterModal(
          interaction
        );
      }
    }

  }
);

client.login(config.TOKEN);
