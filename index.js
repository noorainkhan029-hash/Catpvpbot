const {
  Client,
  GatewayIntentBits,
  EmbedBuilder,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  Events
} = require("discord.js");

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMembers
  ]
});

const TOKEN = "MTUwMTIxMTM1MDQ2NDk5MTM2Mw.GeqaLU.QFIcKcPRgvIoz68qsW4ddarEm6VoPPmx93Zmio";

const TESTER_ROLE_ID = "1501510241928609863";

const QUEUES = {
  nethpot: {
    channelId: "1501875903846682634",
    roleId: "1501876278536573108",
    name: "Neth Pot"
  },

  smp: {
    channelId: "1501876179043483648",
    roleId: "1501876369477472439",
    name: "SMP"
  },

  sword: {
    channelId: "1501876088605773934",
    roleId: "1501876660272631889",
    name: "Sword"
  },

  axe: {
    channelId: "1501875962655146014",
    roleId: "1501876832440422564",
    name: "Axe"
  },

  mace: {
    channelId: "1501876037443911800",
    roleId: "1501876948975095852",
    name: "Mace"
  },

  spearmace: {
    channelId: "1501878748285239346",
    roleId: "1501877128155631646",
    name: "Spear & Mace"
  }
};

const queueData = {};

for (const key in QUEUES) {
  queueData[key] = {
    players: [],
    messageId: null,
    open: false,
    tester: null
  };
}

client.once(Events.ClientReady, async () => {
  console.log(`${client.user.tag} is online`);

  for (const key in QUEUES) {
    const queue = QUEUES[key];

    const channel = await client.channels.fetch(queue.channelId).catch(() => null);

    if (!channel) continue;

    const embed = new EmbedBuilder()
      .setColor("#57F287")
      .setTitle(`✅ ${queue.name} Tester Available!`)
      .setDescription(
        `The queue is now open and updates in real-time.\n\n📋 **Queue**\nNo players yet.\n\n🧑‍💻 **Active Tester**\nNone`
      );

    const row = new ActionRowBuilder().addComponents(
      new ButtonBuilder()
        .setCustomId(`join_${key}`)
        .setLabel("Join")
        .setStyle(ButtonStyle.Success),

      new ButtonBuilder()
        .setCustomId(`leave_${key}`)
        .setLabel("Leave")
        .setStyle(ButtonStyle.Secondary),

      new ButtonBuilder()
        .setCustomId(`next_${key}`)
        .setLabel("Next")
        .setStyle(ButtonStyle.Primary),

      new ButtonBuilder()
        .setCustomId(`close_${key}`)
        .setLabel("Close")
        .setStyle(ButtonStyle.Danger)
    );

    const message = await channel.send({
      embeds: [embed],
      components: [row]
    });

    queueData[key].messageId = message.id;
    queueData[key].open = true;
  }
});

client.on(Events.InteractionCreate, async interaction => {
  if (!interaction.isButton()) return;

  const [action, type] = interaction.customId.split("_");

  if (!queueData[type]) return;

  const queue = queueData[type];
  const config = QUEUES[type];

  const member = interaction.member;

  const isTester = member.roles.cache.has(TESTER_ROLE_ID);

  if (action === "join") {
    if (queue.players.includes(member.id)) {
      return interaction.reply({
        content: "❌ You are already in queue.",
        ephemeral: true
      });
    }

    queue.players.push(member.id);

    await member.roles.add(config.roleId).catch(() => {});

    updateQueue(type);

    return interaction.reply({
      content: `✅ Joined ${config.name} queue.`,
      ephemeral: true
    });
  }

  if (action === "leave") {
    queue.players = queue.players.filter(id => id !== member.id);

    await member.roles.remove(config.roleId).catch(() => {});

    updateQueue(type);

    return interaction.reply({
      content: `📤 Left ${config.name} queue.`,
      ephemeral: true
    });
  }

  if (action === "next") {
    if (!isTester) {
      return interaction.reply({
        content: "❌ Only testers can use this.",
        ephemeral: true
      });
    }

    if (queue.players.length === 0) {
      return interaction.reply({
        content: "❌ Queue empty.",
        ephemeral: true
      });
    }

    const removed = queue.players.shift();

    const guildMember = await interaction.guild.members.fetch(removed).catch(() => null);

    if (guildMember) {
      await guildMember.roles.remove(config.roleId).catch(() => {});
    }

    queue.tester = member.id;

    updateQueue(type);

    return interaction.reply({
      content: "⏭️ Moved to next player.",
      ephemeral: true
    });
  }

  if (action === "close") {
    if (!isTester) {
      return interaction.reply({
        content: "❌ Only testers can close queue.",
        ephemeral: true
      });
    }

    queue.open = false;
    queue.players = [];

    const channel = await client.channels.fetch(config.channelId);

    const msg = await channel.messages.fetch(queue.messageId);

    const closedEmbed = new EmbedBuilder()
      .setColor("#ED4245")
      .setTitle(`🔒 ${config.name} Queue Closed`)
      .setDescription(
        `This testing session has ended.\n\nThank you for testing!`
      );

    await msg.edit({
      embeds: [closedEmbed],
      components: []
    });

    return interaction.reply({
      content: "🔒 Queue closed.",
      ephemeral: true
    });
  }
});

async function updateQueue(type) {
  const queue = queueData[type];
  const config = QUEUES[type];

  const channel = await client.channels.fetch(config.channelId).catch(() => null);

  if (!channel) return;

  const message = await channel.messages.fetch(queue.messageId).catch(() => null);

  if (!message) return;

  const queueList =
    queue.players.length > 0
      ? queue.players
          .map((id, index) => `${index + 1}. <@${id}>`)
          .join("\n")
      : "No players yet.";

  const embed = new EmbedBuilder()
    .setColor("#57F287")
    .setTitle(`✅ ${config.name} Tester Available!`)
    .setDescription(
      `The queue is now open and updates in real-time.\n\n📋 **Queue**\n${queueList}\n\n🧑‍💻 **Active Tester**\n${queue.tester ? `<@${queue.tester}>` : "None"}`
    );

  await message.edit({
    embeds: [embed]
  });
}

client.login(TOKEN);
