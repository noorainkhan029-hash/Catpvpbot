const {
  Client,
  GatewayIntentBits,
  REST,
  Routes,
  Events,
  EmbedBuilder,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  StringSelectMenuBuilder
} = require("discord.js");

const TOKEN = "MTUwMTIxMTM1MDQ2NDk5MTM2Mw.Gb75Mh.RZnipt5aISPqmfoV7xRguLd6Jmtd-Sj8jbopME";
const CLIENT_ID = "1501211350464991363";
const GUILD_ID = "1496021582617776128";

const REQUEST_CHANNEL_ID = "1501860819611422801";
const TESTER_ROLE_ID = "1501510241928609863";

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.GuildMembers
  ]
});

let queue = [];
let queueMessage = null;
let activeTester = "None";

const commands = [
  {
    name: "ping",
    description: "test bot"
  },
  {
    name: "panel",
    description: "send register panel"
  },
  {
    name: "queuepanel",
    description: "create queue panel"
  }
];

const rest = new REST({ version: "10" }).setToken(TOKEN);

async function registerCommands() {

  await rest.put(
    Routes.applicationGuildCommands(CLIENT_ID, GUILD_ID),
    { body: commands }
  );

  console.log("✅ Commands registered");
}

function createRegisterEmbed() {

  return new EmbedBuilder()
    .setColor("Blue")
    .setTitle("📋 PrimeTiers Testing Network")
    .setDescription(
      "✅ Register Profile\n\n" +
      "✅ Select Gamemode\n\n" +
      "✅ Wait for testers"
    );
}

function createQueueEmbed() {

  return new EmbedBuilder()
    .setColor("Green")
    .setTitle("✅ Sword Tester Available!")
    .setDescription(

      "The queue is now open and updates in real-time.\n\n" +

      "📋 **Queue**\n" +

      (
        queue.length === 0
          ? "No players yet."
          : queue.map((id, i) =>
              `${i + 1}. <@${id}>`
            ).join("\n")
      ) +

      "\n\n🧑‍💻 **Active Tester**\n" +
      activeTester +

      "\n\n🕒 **Last Refresh**\n" +
      `<t:${Math.floor(Date.now() / 1000)}:T>`

    )

    .setFooter({
      text: `PrimeTiers Queue | ${queue.length} Players`
    });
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
      .setStyle(ButtonStyle.Secondary),

    new ButtonBuilder()
      .setCustomId("next_queue")
      .setLabel("Next")
      .setStyle(ButtonStyle.Primary),

    new ButtonBuilder()
      .setCustomId("close_queue")
      .setLabel("Close")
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
    console.log("register panel already exists");
    return;
  }

  await channel.send({
    embeds: [createRegisterEmbed()],
    components: [registerButtons(), gamemodeMenu()]
  });

  console.log("✅ Register panel sent");
}

async function createQueuePanel(channel) {

  if (queueMessage) {
    return;
  }

  queueMessage = await channel.send({

    embeds: [createQueueEmbed()],
    components: [queueButtons()]

  });

  console.log("✅ Queue panel created");
}

async function updateQueuePanel() {

  if (!queueMessage) return;

  try {

    await queueMessage.edit({

      embeds: [createQueueEmbed()],
      components: [queueButtons()]

    });

  } catch (err) {

    console.log("queue update failed");
  }
}

client.once(Events.ClientReady, async () => {

  console.log(`${client.user.tag} online`);

  await registerCommands();

  await sendRegisterPanel();
});

client.on(Events.InteractionCreate, async interaction => {

  try {

    if (interaction.isChatInputCommand()) {

      if (interaction.commandName === "ping") {

        return interaction.reply("pong");
      }

      if (interaction.commandName === "panel") {

        await interaction.reply({
          content: "✅ Panel sent",
          ephemeral: true
        });

        return interaction.channel.send({

          embeds: [createRegisterEmbed()],
          components: [registerButtons(), gamemodeMenu()]

        });
      }

      if (interaction.commandName === "queuepanel") {

        await interaction.reply({
          content: "✅ Queue created",
          ephemeral: true
        });

        return createQueuePanel(interaction.channel);
      }
    }

    if (interaction.isButton()) {

      if (interaction.customId === "register") {

        return interaction.reply({
          content: "✅ Register button works",
          ephemeral: true
        });
      }

      if (interaction.customId === "join_queue") {

        if (queue.includes(interaction.user.id)) {

          return interaction.reply({
            content: "❌ Already in queue",
            ephemeral: true
          });
        }

        if (queue.length >= 50) {

          return interaction.reply({
            content: "❌ Queue full",
            ephemeral: true
          });
        }

        queue.push(interaction.user.id);

        await updateQueuePanel();

        return interaction.reply({
          content: "✅ Joined queue",
          ephemeral: true
        });
      }

      if (interaction.customId === "leave_queue") {

        queue = queue.filter(
          id => id !== interaction.user.id
        );

        await updateQueuePanel();

        return interaction.reply({
          content: "✅ Left queue",
          ephemeral: true
        });
      }

      if (interaction.customId === "next_queue") {

        if (
          !interaction.member.roles.cache.has(TESTER_ROLE_ID)
        ) {

          return interaction.reply({
            content: "❌ Tester only button",
            ephemeral: true
          });
        }

        if (queue.length === 0) {

          return interaction.reply({
            content: "❌ Queue empty",
            ephemeral: true
          });
        }

        const nextPlayer = queue.shift();

        activeTester = `<@${interaction.user.id}>`;

        await updateQueuePanel();

        return interaction.reply({
          content:
            `✅ Next player: <@${nextPlayer}>`,
          ephemeral: false
        });
      }

      if (interaction.customId === "close_queue") {

        if (
          !interaction.member.roles.cache.has(TESTER_ROLE_ID)
        ) {

          return interaction.reply({
            content: "❌ Tester only button",
            ephemeral: true
          });
        }

        queue = [];

        activeTester = "None";

        await updateQueuePanel();

        return interaction.reply({
          content: "🔒 Queue closed",
          ephemeral: false
        });
      }
    }

    if (interaction.isStringSelectMenu()) {

      if (interaction.customId === "gamemode") {

        return interaction.reply({
          content:
            `✅ Selected: ${interaction.values[0]}`,
          ephemeral: true
        });
      }
    }

  } catch (err) {

    console.log(err);

    if (!interaction.replied) {

      interaction.reply({
        content: "❌ Error happened",
        ephemeral: true
      });
    }
  }
});

client.login(TOKEN);
