const {
  Client,
  GatewayIntentBits,
  REST,
  Routes,
  SlashCommandBuilder,
  EmbedBuilder,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  StringSelectMenuBuilder,
  Events
} = require("discord.js");

const TOKEN = "PMTUwMTIxMTM1MDQ2NDk5MTM2Mw.Gb75Mh.RZnipt5aISPqmfoV7xRguLd6Jmtd-Sj8jbopME";
const CLIENT_ID = "1501211350464991363";

const TESTER_ROLE_ID = "1501510241928609863";
const REQUEST_CHANNEL_ID = "1501860819611422801";

const client = new Client({
  intents: [GatewayIntentBits.Guilds]
});

let queue = [];
let activeTester = null;
let queueMessage = null;
let queueClosed = false;

const commands = [
  new SlashCommandBuilder()
    .setName("panel")
    .setDescription("Send register panel"),

  new SlashCommandBuilder()
    .setName("queuepanel")
    .setDescription("Create queue panel")
].map(cmd => cmd.toJSON());

async function registerCommands() {
  const rest = new REST({ version: "10" }).setToken(TOKEN);

  try {
    await rest.put(
      Routes.applicationCommands(CLIENT_ID),
      { body: commands }
    );

    console.log("✅ Commands registered");
  } catch (err) {
    console.log(err);
  }
}

function buildQueueEmbed(mode = "Sword") {
  return new EmbedBuilder()
    .setColor("Green")
    .setTitle(`✅ ${mode} Tester Available!`)
    .setDescription("The queue is now open and updates in real-time.")
    .addFields(
      {
        name: "📋 Queue",
        value:
          queue.length > 0
            ? queue.map((u, i) => `${i + 1}. <@${u}>`).join("\n")
            : "No players yet."
      },
      {
        name: "🧑‍💻 Active Tester",
        value: activeTester ? `<@${activeTester}>` : "None"
      },
      {
        name: "🕒 Last Refresh",
        value: `<t:${Math.floor(Date.now() / 1000)}:T>`
      }
    )
    .setFooter({
      text: `PrimeTiers Queue | ${queue.length} Players`
    });
}

function buildQueueButtons() {
  return new ActionRowBuilder().addComponents(
    new ButtonBuilder()
      .setCustomId("join_queue")
      .setLabel("Join")
      .setStyle(ButtonStyle.Success),

    new ButtonBuilder()
      .setCustomId("leave_queue")
      .setLabel("Leave")
      .setStyle(ButtonStyle.Secondary),

    new ButtonBuilder()
      .setCustomId("next_player")
      .setLabel("Next")
      .setStyle(ButtonStyle.Primary),

    new ButtonBuilder()
      .setCustomId("close_queue")
      .setLabel("Close")
      .setStyle(ButtonStyle.Danger)
  );
}

async function updateQueueMessage(mode = "Sword") {
  if (!queueMessage) return;

  await queueMessage.edit({
    embeds: [buildQueueEmbed(mode)],
    components: [buildQueueButtons()]
  });
}

client.once(Events.ClientReady, async () => {
  console.log(`${client.user.tag} online`);

  await registerCommands();

  try {
    const channel = await client.channels.fetch(REQUEST_CHANNEL_ID);

    const messages = await channel.messages.fetch({ limit: 10 });

    const alreadyExists = messages.find(
      m =>
        m.author.id === client.user.id &&
        m.embeds.length > 0 &&
        m.embeds[0].title?.includes("PrimeTiers Testing Network")
    );

    if (!alreadyExists) {
      const embed = new EmbedBuilder()
        .setColor("Blue")
        .setTitle("📋 PrimeTiers Testing Network")
        .setDescription(
          "✅ Register Profile\n\n✅ Select Gamemode\n\n✅ Wait for testers"
        );

      const buttons = new ActionRowBuilder().addComponents(
        new ButtonBuilder()
          .setCustomId("register")
          .setLabel("Register")
          .setStyle(ButtonStyle.Success)
      );

      const menu = new ActionRowBuilder().addComponents(
        new StringSelectMenuBuilder()
          .setCustomId("gamemode")
          .setPlaceholder("Select Gamemode")
          .addOptions([
            {
              label: "Sword",
              value: "Sword"
            },
            {
              label: "Crystal",
              value: "Crystal"
            },
            {
              label: "Mace",
              value: "Mace"
            }
          ])
      );

      await channel.send({
        embeds: [embed],
        components: [buttons, menu]
      });

      console.log("✅ Register panel sent");
    } else {
      console.log("register panel already exists");
    }
  } catch (err) {
    console.log(err);
  }
});

client.on(Events.InteractionCreate, async interaction => {

  if (interaction.isChatInputCommand()) {

    if (interaction.commandName === "panel") {

      const embed = new EmbedBuilder()
        .setColor("Blue")
        .setTitle("📋 PrimeTiers Testing Network")
        .setDescription(
          "✅ Register Profile\n\n✅ Select Gamemode\n\n✅ Wait for testers"
        );

      const buttons = new ActionRowBuilder().addComponents(
        new ButtonBuilder()
          .setCustomId("register")
          .setLabel("Register")
          .setStyle(ButtonStyle.Success)
      );

      const menu = new ActionRowBuilder().addComponents(
        new StringSelectMenuBuilder()
          .setCustomId("gamemode")
          .setPlaceholder("Select Gamemode")
          .addOptions([
            {
              label: "Sword",
              value: "Sword"
            },
            {
              label: "Crystal",
              value: "Crystal"
            },
            {
              label: "Mace",
              value: "Mace"
            }
          ])
      );

      await interaction.reply({
        embeds: [embed],
        components: [buttons, menu]
      });
    }

    if (interaction.commandName === "queuepanel") {

      queue = [];
      queueClosed = false;

      activeTester = interaction.user.id;

      const msg = await interaction.reply({
        embeds: [buildQueueEmbed()],
        components: [buildQueueButtons()],
        fetchReply: true
      });

      queueMessage = msg;
    }
  }

  if (interaction.isButton()) {

    if (interaction.customId === "register") {
      return interaction.reply({
        content: "✅ Register button works.",
        ephemeral: true
      });
    }

    if (interaction.customId === "join_queue") {

      if (queueClosed) {
        return interaction.reply({
          content: "❌ Queue closed.",
          ephemeral: true
        });
      }

      if (interaction.member.roles.cache.has(TESTER_ROLE_ID)) {
        return interaction.reply({
          content: "❌ Testers cannot join queue.",
          ephemeral: true
        });
      }

      if (queue.includes(interaction.user.id)) {
        return interaction.reply({
          content: "❌ Already in queue.",
          ephemeral: true
        });
      }

      queue.push(interaction.user.id);

      await updateQueueMessage();

      return interaction.reply({
        content: "✅ Joined queue",
        ephemeral: true
      });
    }

    if (interaction.customId === "leave_queue") {

      queue = queue.filter(id => id !== interaction.user.id);

      await updateQueueMessage();

      return interaction.reply({
        content: "✅ Left queue",
        ephemeral: true
      });
    }

    if (
      interaction.customId === "next_player" ||
      interaction.customId === "close_queue"
    ) {

      if (!interaction.member.roles.cache.has(TESTER_ROLE_ID)) {
        return interaction.reply({
          content: "❌ Only testers can use this.",
          ephemeral: true
        });
      }
    }

    if (interaction.customId === "next_player") {

      if (queue.length === 0) {
        return interaction.reply({
          content: "❌ Queue empty",
          ephemeral: true
        });
      }

      const next = queue.shift();

      await updateQueueMessage();

      return interaction.reply({
        content: `✅ Next player: <@${next}>`
      });
    }

    if (interaction.customId === "close_queue") {

      queueClosed = true;

      const closedEmbed = new EmbedBuilder()
        .setColor("Red")
        .setTitle("🔒 Queue Closed")
        .setDescription(
          "This testing session has ended.\nYou will be notified when a new queue opens."
        )
        .addFields(
          {
            name: "📋 Reason",
            value: "Queue manually ended by tester"
          },
          {
            name: "⏰ Session Ended",
            value: `<t:${Math.floor(Date.now() / 1000)}:F>`
          }
        )
        .setFooter({
          text: "Thank you for testing!"
        });

      await interaction.reply({
        embeds: [closedEmbed]
      });

      if (queueMessage) {
        await queueMessage.edit({
          components: []
        });
      }
    }
  }

  if (interaction.isStringSelectMenu()) {

    if (interaction.customId === "gamemode") {

      return interaction.reply({
        content: `✅ Selected: ${interaction.values[0]}`,
        ephemeral: true
      });
    }
  }
});

client.login(TOKEN);
