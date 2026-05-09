const {
  Client,
  GatewayIntentBits,
  REST,
  Routes,
  SlashCommandBuilder,
  Events
} = require("discord.js");

const config = require("./config.js");
const { handleQueueInteraction, createQueuePanel } = require("./queues.js");
const { handleRegisterInteraction, sendRegisterPanel } = require("./register.js");

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.GuildMembers
  ]
});

client.once(Events.ClientReady, async () => {
  console.log(`${client.user.tag} online`);

  const commands = [
    new SlashCommandBuilder()
      .setName("queuepanel")
      .setDescription("Create a queue panel")
  ].map(cmd => cmd.toJSON());

  const rest = new REST({ version: "10" }).setToken(config.TOKEN);

  try {
    await rest.put(
      Routes.applicationCommands(config.CLIENT_ID),
      { body: commands }
    );

    console.log("✅ Commands registered");
  } catch (err) {
    console.log(err);
  }

  // SEND REGISTER PANEL
  const registerChannel = client.channels.cache.get(config.REQUEST_CHANNEL_ID);

  if (registerChannel) {
    const messages = await registerChannel.messages.fetch({ limit: 20 });

    const alreadyExists = messages.find(
      m =>
        m.author.id === client.user.id &&
        m.embeds.length > 0 &&
        m.embeds[0].title?.includes("PrimeTiers Registration")
    );

    if (!alreadyExists) {
      await sendRegisterPanel(registerChannel);
      console.log("✅ Register panel sent");
    } else {
      console.log("register panel already exists");
    }
  }
});

client.on(Events.InteractionCreate, async interaction => {

  // SLASH COMMAND
  if (interaction.isChatInputCommand()) {

    if (interaction.commandName === "queuepanel") {

      if (
        !interaction.member.roles.cache.has(config.TESTER_ROLE_ID)
      ) {
        return interaction.reply({
          content: "❌ Tester only command.",
          ephemeral: true
        });
      }

      await createQueuePanel(interaction);
    }
  }

  // BUTTONS + SELECT MENUS
  if (
    interaction.isButton() ||
    interaction.isStringSelectMenu()
  ) {

    // REGISTER SYSTEM
    if (
      interaction.customId === "register" ||
      interaction.customId === "gamemode_select"
    ) {
      return handleRegisterInteraction(interaction);
    }

    // QUEUE SYSTEM
    return handleQueueInteraction(interaction);
  }
});

client.login(config.TOKEN);
