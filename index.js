const {
  Client,
  GatewayIntentBits,
  EmbedBuilder,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  StringSelectMenuBuilder,
  Events,
  REST,
  Routes
} = require("discord.js");

const fs = require("fs");

const TOKEN = "MTUwMTIxMTM1MDQ2NDk5MTM2Mw.Gb75Mh.RZnipt5aISPqmfoV7xRguLd6Jmtd-Sj8jbopME";
const CLIENT_ID = "1501211350464991363";
const GUILD_ID = "1496021582617776128";
const REQUEST_CHANNEL_ID = "1501860819611422801";

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.GuildMembers
  ]
});

let queue = [];
let queueMessageId = null;

const commands = [
  {
    name: "panel",
    description: "Send the register panel"
  },
  {
    name: "queuepanel",
    description: "Send live queue panel"
  }
];

const rest = new REST({ version: "10" }).setToken(TOKEN);

async function registerCommands() {
  try {
    await rest.put(
      Routes.applicationGuildCommands(CLIENT_ID, GUILD_ID),
      { body: commands }
    );

    console.log("✅ Slash commands registered.");
  } catch (err) {
    console.log(err);
  }
}

function createRegisterEmbed() {
  return new EmbedBuilder()
    .setColor("Blue")
    .setTitle("📋 PrimeTiers Testing Network")
    .setDescription(
      "✅ Register Profile\n\n✅ Select Gamemode\n\n✅ Wait for testers"
    );
}

function createQueueEmbed() {
  return new EmbedBuilder()
    .setColor("Green")
    .setTitle("🟢 Live Queue System")
    .setDescription(
      queue.length === 0
        ? "No players in queue."
        : queue.map((u, i) => `${i + 1}. <@${u}>`).join("\n")
    )
    .setFooter({ text: `Players in queue: ${queue.length}` });
}

function registerButtons() {
  return new ActionRowBuilder().addComponents(
    new ButtonBuilder()
      .setCustomId("register")
      .setLabel("Register")
      .setStyle(ButtonStyle.Success)
  );
}

function gamemodeMenu() {
  return new ActionRowBuilder().addComponents(
    new StringSelectMenuBuilder()
      .setCustomId("gamemode")
      .setPlaceholder("Select Gamemode")
      .addOptions([
        {
          label: "Sword",
          value: "sword"
        },
        {
          label: "Axe",
          value: "axe"
        },
        {
          label: "Crystal",
          value: "crystal"
        }
      ])
  );
}

function queueButtons() {
  return new ActionRowBuilder().addComponents(
    new ButtonBuilder()
      .setCustomId("join_queue")
      .setLabel("Join")
      .setStyle(ButtonStyle.Success),

    new ButtonBuilder()
      .setCustomId("leave_queue")
      .setLabel("Leave")
      .setStyle(ButtonStyle.Danger)
  );
}

async function sendRegisterPanel() {
  const channel = await client.channels.fetch(REQUEST_CHANNEL_ID);

  if (!channel) return;

  const messages = await channel.messages.fetch({ limit: 20 });

  const existing = messages.find(
    m =>
      m.author.id === client.user.id &&
      m.embeds.length > 0 &&
      m.embeds[0].title === "📋 PrimeTiers Testing Network"
  );

  if (existing) {
    console.log("✅ Register panel already exists.");
    return;
  }

  await channel.send({
    embeds: [createRegisterEmbed()],
    components: [registerButtons(), gamemodeMenu()]
  });

  console.log("✅ Register panel sent.");
}

async function sendQueuePanel(channel) {
  const msg = await channel.send({
    embeds: [createQueueEmbed()],
    components: [queueButtons()]
  });

  queueMessageId = msg.id;
}

async function updateQueuePanel(channel) {
  if (!queueMessageId) return;

  try {
    const msg = await channel.messages.fetch(queueMessageId);

    await msg.edit({
      embeds: [createQueueEmbed()],
      components: [queueButtons()]
    });
  } catch (err) {
    console.log("Queue update failed.");
  }
}

client.once(Events.ClientReady, async () => {
  console.log(`${client.user.tag} is online.`);

  await registerCommands();

  await sendRegisterPanel();
});

client.on(Events.InteractionCreate, async interaction => {
  if (interaction.isChatInputCommand()) {
    if (interaction.commandName === "panel") {
      await interaction.reply({
        content: "✅ Register panel sent.",
        ephemeral: true
      });

      await interaction.channel.send({
        embeds: [createRegisterEmbed()],
        components: [registerButtons(), gamemodeMenu()]
      });
    }

    if (interaction.commandName === "queuepanel") {
      await interaction.reply({
        content: "✅ Queue panel created.",
        ephemeral: true
      });

      await sendQueuePanel(interaction.channel);
    }
  }

  if (interaction.isButton()) {
    if (interaction.customId === "register") {
      await interaction.reply({
        content: "✅ Register button works.",
        ephemeral: true
      });
    }

    if (interaction.customId === "join_queue") {
      if (queue.includes(interaction.user.id)) {
        return interaction.reply({
          content: "❌ You are already in queue.",
          ephemeral: true
        });
      }

      queue.push(interaction.user.id);

      await updateQueuePanel(interaction.channel);

      return interaction.reply({
        content: "✅ Joined queue.",
        ephemeral: true
      });
    }

    if (interaction.customId === "leave_queue") {
      queue = queue.filter(id => id !== interaction.user.id);

      await updateQueuePanel(interaction.channel);

      return interaction.reply({
        content: "✅ Left queue.",
        ephemeral: true
      });
    }
  }

  if (interaction.isStringSelectMenu()) {
    if (interaction.customId === "gamemode") {
      await interaction.reply({
        content: `✅ Selected: ${interaction.values[0]}`,
        ephemeral: true
      });
    }
  }
});

client.login(TOKEN);
