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

// BOT READY
client.once(
  Events.ClientReady,
  async () => {

    console.log(
      `${client.user.tag} online`
    );

    // SLASH COMMANDS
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

    const rest = new REST({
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
    try {

      await sendRegisterPanel(
        client
      );

      console.log(
        "✅ Register panel sent"
      );

    } catch (err) {

      console.log(err);

    }
  }
);

// INTERACTIONS
client.on(
  Events.InteractionCreate,
  async interaction => {

    try {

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
        interaction.isButton() &&
        interaction.customId ===
          "register"
      ) {

        return handleRegisterButton(
          interaction
        );
      }

      // REGISTER DROPDOWN
      if (
        interaction.isStringSelectMenu() &&
        interaction.customId ===
          "register_select"
      ) {

        return handleRegisterMenu(
          interaction
        );
      }

      // REGISTER MODAL
      if (
        interaction.isModalSubmit() &&
        interaction.customId ===
          "register_modal"
      ) {

        return handleRegisterModal(
          interaction
        );
      }

      // QUEUE SYSTEM
      if (

        interaction.customId ===
          "queue_gamemode_select" ||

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

    } catch (err) {

      console.log(err);

      try {

        if (
          !interaction.replied &&
          !interaction.deferred
        ) {

          await interaction.reply({

            content:
              "❌ Error happened.",

            ephemeral: true

          });

        }

      } catch {}

    }
  }
);

client.login(
  config.TOKEN
);
