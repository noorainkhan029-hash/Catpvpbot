// index.js
// MC PvP Tier Test Bot
// discord.js v14

const {
  Client,
  GatewayIntentBits,
  PermissionsBitField,
  ChannelType,
  EmbedBuilder,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  StringSelectMenuBuilder,
  ModalBuilder,
  TextInputBuilder,
  TextInputStyle,
  Events
} = require("discord.js");

const fs = require("fs");

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMembers
  ]
};

const TOKEN = "MTUwMTIxMTM1MDQ2NDk5MTM2Mw.GeqaLU.QFIcKcPRgvIoz68qsW4ddarEm6VoPPmx93Zmio";

// ================= SETTINGS =================

const REQUEST_CHANNEL_ID = "1501860819611422801";
const TESTER_ROLE_ID = "1501510241928609863";
const CO_OWNER_ROLE_ID = "1498188043016999012";

const TIER_TEST_CATEGORY = "tier-tests";

// WAITLIST ROLES
const GAMEMODES = {
  crystal: {
    role: "PUT_CRYSTAL_WAITLIST_ROLE_ID",
    cooldown: "PUT_CRYSTAL_COOLDOWN_ROLE_ID",
    queueChannel: "PUT_WAITLIST_CRYSTAL_CHANNEL_ID"
  },

  sword: {
    role: "PUT_SWORD_WAITLIST_ROLE_ID",
    cooldown: "PUT_SWORD_COOLDOWN_ROLE_ID",
    queueChannel: "PUT_WAITLIST_SWORD_CHANNEL_ID"
  },

  axe: {
    role: "PUT_AXE_WAITLIST_ROLE_ID",
    cooldown: "PUT_AXE_COOLDOWN_ROLE_ID",
    queueChannel: "PUT_WAITLIST_AXE_CHANNEL_ID"
  },

  nethpot: {
    role: "PUT_NETHPOT_WAITLIST_ROLE_ID",
    cooldown: "PUT_NETHPOT_COOLDOWN_ROLE_ID",
    queueChannel: "PUT_WAITLIST_NETHPOT_CHANNEL_ID"
  }
};

// ================= FILES =================

if (!fs.existsSync("./profiles.json")) {
  fs.writeFileSync("./profiles.json", "{}");
}

if (!fs.existsSync("./queues.json")) {
  fs.writeFileSync("./queues.json", JSON.stringify({
    crystal: [],
    sword: [],
    axe: [],
    nethpot: []
  }, null, 2));
}

const loadProfiles = () =>
  JSON.parse(fs.readFileSync("./profiles.json"));

const saveProfiles = (data) =>
  fs.writeFileSync("./profiles.json", JSON.stringify(data, null, 2));

const loadQueues = () =>
  JSON.parse(fs.readFileSync("./queues.json"));

const saveQueues = (data) =>
  fs.writeFileSync("./queues.json", JSON.stringify(data, null, 2));

// ================= READY =================

client.once("ready", async () => {
  console.log(`${client.user.tag} online`);

  const channel = await client.channels.fetch(REQUEST_CHANNEL_ID);

  const messages = await channel.messages.fetch({ limit: 10 });

  const alreadyExists = messages.find(
    m =>
      m.author.id === client.user.id &&
      m.embeds.length > 0 &&
      m.embeds[0].title === "📜 Evaluation Testing Waitlist & Roles"
  );

  if (alreadyExists) return;

  const embed = new EmbedBuilder()
    .setColor("#ff0000")
    .setTitle("📜 Evaluation Testing Waitlist & Roles")
    .setDescription(
`## Step 1: Register Your Profile

Click the \`Register / Update Profile\` button to set your in-game details.

## Step 2: Get a Waitlist Role

After registering, select any gamemode below to get the corresponding waitlist role.

Each role has a **5-day cooldown**

• **Region:** The server region you wish to test on.

• **Username:** The name of the account you will be testing on.

🔨 Failure to provide authentic information will result in a denied test.`
    );

  const registerButton = new ActionRowBuilder().addComponents(
    new ButtonBuilder()
      .setCustomId("register_profile")
      .setLabel("Register / Update Profile")
      .setStyle(ButtonStyle.Success)
  );

  const gamemodeMenu = new ActionRowBuilder().addComponents(
    new StringSelectMenuBuilder()
      .setCustomId("select_gamemode")
      .setPlaceholder("Select a gamemode to get the waitlist role")
      .addOptions([
        {
          label: "Crystal",
          value: "crystal"
        },
        {
          label: "Sword",
          value: "sword"
        },
        {
          label: "Axe",
          value: "axe"
        },
        {
          label: "Nethpot",
          value: "nethpot"
        }
      ])
  );

  await channel.send({
    embeds: [embed],
    components: [registerButton, gamemodeMenu]
  });
});

// ================= INTERACTIONS =================

client.on(Events.InteractionCreate, async interaction => {

  // ================= REGISTER BUTTON =================

  if (interaction.isButton()) {

    if (interaction.customId === "register_profile") {

      const modal = new ModalBuilder()
        .setCustomId("register_modal")
        .setTitle("Register Profile");

      const username = new TextInputBuilder()
        .setCustomId("mc_username")
        .setLabel("Minecraft Username")
        .setStyle(TextInputStyle.Short)
        .setRequired(true);

      const region = new TextInputBuilder()
        .setCustomId("region")
        .setLabel("Region (AS/EU/NA/AU)")
        .setStyle(TextInputStyle.Short)
        .setRequired(true);

      const youtube = new TextInputBuilder()
        .setCustomId("youtube")
        .setLabel("YouTube (optional)")
        .setStyle(TextInputStyle.Short)
        .setRequired(false);

      modal.addComponents(
        new ActionRowBuilder().addComponents(username),
        new ActionRowBuilder().addComponents(region),
        new ActionRowBuilder().addComponents(youtube)
      );

      return interaction.showModal(modal);
    }

    // ================= JOIN QUEUE =================

    if (interaction.customId.startsWith("join_")) {

      const gamemode = interaction.customId.split("_")[1];

      const queues = loadQueues();

      if (queues[gamemode].includes(interaction.user.id)) {
        return interaction.reply({
          content: "❌ Already in queue.",
          ephemeral: true
        });
      }

      queues[gamemode].push(interaction.user.id);

      saveQueues(queues);

      await updateQueueEmbed(interaction.guild, gamemode);

      return interaction.reply({
        content: "✅ Joined queue.",
        ephemeral: true
      });
    }

    // ================= LEAVE QUEUE =================

    if (interaction.customId.startsWith("leave_")) {

      const gamemode = interaction.customId.split("_")[1];

      const queues = loadQueues();

      queues[gamemode] =
        queues[gamemode].filter(
          x => x !== interaction.user.id
        );

      saveQueues(queues);

      await updateQueueEmbed(interaction.guild, gamemode);

      return interaction.reply({
        content: "✅ Left queue.",
        ephemeral: true
      });
    }

    // ================= ACCEPT =================

    if (interaction.customId.startsWith("accept_")) {

      await interaction.reply({
        content: "✅ Test accepted.",
        ephemeral: true
      });
    }

    // ================= DENY =================

    if (interaction.customId.startsWith("deny_")) {

      const data = interaction.customId.split("_");

      const userId = data[1];
      const gamemode = data[2];

      const member =
        await interaction.guild.members.fetch(userId);

      await member.roles.remove(
        GAMEMODES[gamemode].role
      );

      await member.roles.add(
        GAMEMODES[gamemode].cooldown
      );

      return interaction.reply({
        content: "❌ User denied and cooldown role added.",
        ephemeral: true
      });
    }

    // ================= CLOSE =================

    if (interaction.customId === "close_test") {

      await interaction.reply({
        content: "🗑 Closing channel...",
        ephemeral: true
      });

      setTimeout(() => {
        interaction.channel.delete().catch(() => {});
      }, 3000);
    }
  }

  // ================= MODAL =================

  if (interaction.isModalSubmit()) {

    if (interaction.customId === "register_modal") {

      const profiles = loadProfiles();

      profiles[interaction.user.id] = {
        username:
          interaction.fields.getTextInputValue("mc_username"),

        region:
          interaction.fields.getTextInputValue("region"),

        youtube:
          interaction.fields.getTextInputValue("youtube") || "None"
      };

      saveProfiles(profiles);

      return interaction.reply({
        content: "✅ Profile saved permanently.",
        ephemeral: true
      });
    }
  }

  // ================= SELECT MENU =================

  if (interaction.isStringSelectMenu()) {

    if (interaction.customId === "select_gamemode") {

      const gamemode = interaction.values[0];

      const profiles = loadProfiles();

      if (!profiles[interaction.user.id]) {
        return interaction.reply({
          content: "❌ Register profile first.",
          ephemeral: true
        });
      }

      const member =
        await interaction.guild.members.fetch(
          interaction.user.id
        );

      if (
        member.roles.cache.has(
          GAMEMODES[gamemode].cooldown
        )
      ) {
        return interaction.reply({
          content: "❌ Cooldown active.",
          ephemeral: true
        });
      }

      await member.roles.add(
        GAMEMODES[gamemode].role
      );

      const queues = loadQueues();

      if (!queues[gamemode].includes(interaction.user.id)) {
        queues[gamemode].push(interaction.user.id);
      }

      saveQueues(queues);

      await updateQueueEmbed(interaction.guild, gamemode);

      return interaction.reply({
        content: `✅ Added to ${gamemode} queue.`,
        ephemeral: true
      });
    }
  }
});

// ================= QUEUE EMBED =================

async function updateQueueEmbed(guild, gamemode) {

  const data = GAMEMODES[gamemode];

  const channel =
    await guild.channels.fetch(data.queueChannel);

  const queues = loadQueues();

  let queueText = "";

  if (queues[gamemode].length === 0) {
    queueText = "No players in queue.";
  } else {

    for (let i = 0; i < queues[gamemode].length; i++) {
      queueText += `${i + 1}. <@${queues[gamemode][i]}>\n`;
    }
  }

  const embed = new EmbedBuilder()
    .setColor("#00ff88")
    .setTitle(`${gamemode.toUpperCase()} Queue Available!`)
    .setDescription(
`The queue is now open and updates in real-time.

📋 Queue

${queueText}`
    );

  const buttons = new ActionRowBuilder().addComponents(
    new ButtonBuilder()
      .setCustomId(`join_${gamemode}`)
      .setLabel("Join")
      .setStyle(ButtonStyle.Success),

    new ButtonBuilder()
      .setCustomId(`leave_${gamemode}`)
      .setLabel("Leave")
      .setStyle(ButtonStyle.Danger)
  );

  const messages =
    await channel.messages.fetch({ limit: 10 });

  const existing =
    messages.find(
      m =>
        m.author.id === client.user.id &&
        m.embeds.length > 0
    );

  if (existing) {
    await existing.edit({
      embeds: [embed],
      components: [buttons]
    });
  } else {
    await channel.send({
      embeds: [embed],
      components: [buttons]
    });
  }
}

// ================= COMMANDS =================

client.on("messageCreate", async message => {

  if (message.author.bot) return;

  // ================= /test =================

  if (message.content.startsWith("/test")) {

    if (
      !message.member.roles.cache.has(
        TESTER_ROLE_ID
      )
    ) {
      return message.reply(
        "❌ Tester role required."
      );
    }

    const args =
      message.content.split(" ");

    const gamemode = args[1];

    if (!GAMEMODES[gamemode]) {
      return message.reply(
        "❌ Invalid gamemode."
      );
    }

    const queues = loadQueues();

    const userId =
      queues[gamemode][0];

    if (!userId) {
      return message.reply(
        "❌ Queue empty."
      );
    }

    queues[gamemode].shift();

    saveQueues(queues);

    await updateQueueEmbed(
      message.guild,
      gamemode
    );

    const profiles = loadProfiles();

    const profile = profiles[userId];

    const category =
      message.guild.channels.cache.find(
        c =>
          c.name === TIER_TEST_CATEGORY &&
          c.type === ChannelType.GuildCategory
      );

    const testChannel =
      await message.guild.channels.create({
        name: `test-${profile.username}`,
        type: ChannelType.GuildText,
        parent: category.id
      });

    const embed = new EmbedBuilder()
      .setColor("#00ffaa")
      .setTitle("📋 Tier Test Request")
      .setDescription(
`👤 User
<@${userId}>

🎮 Username
${profile.username}

🌍 Region
${profile.region}

⚔ Gamemode
${gamemode}

📺 YouTube
${profile.youtube}`
      );

    const row = new ActionRowBuilder().addComponents(
      new ButtonBuilder()
        .setCustomId(`accept_${userId}`)
        .setLabel("Accept")
        .setStyle(ButtonStyle.Success),

      new ButtonBuilder()
        .setCustomId(`deny_${userId}_${gamemode}`)
        .setLabel("Deny")
        .setStyle(ButtonStyle.Danger),

      new ButtonBuilder()
        .setCustomId("close_test")
        .setLabel("Close")
        .setStyle(ButtonStyle.Secondary)
    );

    await testChannel.send({
      content: `<@&${TESTER_ROLE_ID}>`,
      embeds: [embed],
      components: [row]
    });
  }

  // ================= /testdone =================

  if (message.content.startsWith("/testdone")) {

    if (
      !message.member.roles.cache.has(
        TESTER_ROLE_ID
      )
    ) {
      return;
    }

    const args =
      message.content.split(" ");

    const userId = args[1];
    const gamemode = args[2];

    const member =
      await message.guild.members.fetch(userId);

    await member.roles.remove(
      GAMEMODES[gamemode].role
    );

    await member.roles.add(
      GAMEMODES[gamemode].cooldown
    );

    message.reply(
      "✅ Cooldown role added."
    );
  }
});

client.login(TOKEN);
