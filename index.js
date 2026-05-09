const {
  Client,
  GatewayIntentBits,
  REST,
  Routes,
  SlashCommandBuilder,
  Events
} = require("discord.js");

const config =
  require("./config.js");

const {
  handleQueueInteraction,
  createQueuePanel
} = require("./queues.js");

const {
  sendRegisterPanel,
  handleRegisterButton,
  handleRegisterMenu
} = require("./register.js");

const client =
  new Client({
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

    // COMMANDS
    const commands = [

      new SlashCommandBuilder()
        .setName(
          "queuepanel"
        )
        .setDescription(
          "Create queue panel"
        )

    ].map(cmd =>
      cmd.toJSON()
    );

    const rest =
      new REST({
        version: "10"
      }).setToken(
        config.TOKEN
      );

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

    // SEND REGISTER PANEL
    await sendRegisterPanel(
      client
    );

    console.log(
      "✅ Register panel sent"
    );
  }
);

// INTERACTIONS
client.on(
  Events.InteractionCreate,
  async interaction => {

    // SLASH COMMANDS
    if (
      interaction.isChatInputCommand()
    ) {

      // /queuepanel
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

      // QUEUE BUTTONS
      if (
        interaction.customId ===
          "join_queue" ||

        interaction.customId ===
          "leave_queue" ||

        interaction.customId ===
          "next_queue" ||

        interaction.customId ===
          "close_queue"
      ) {

        return handleQueueInteraction(
          interaction
        );
      }
    }

    // SELECT MENUS
    if (
      interaction.isStringSelectMenu()
    ) {

      // REGISTER MENU
      if (
        interaction.customId ===
        "register_select"
      ) {

        return handleRegisterMenu(
          interaction
        );
      }

      // QUEUE MENU
      if (
        interaction.customId ===
        "queue_gamemode_select"
      ) {

        return handleQueueInteraction(
          interaction
        );
      }
    }
  }
);

client.login(
  config.TOKEN
);
