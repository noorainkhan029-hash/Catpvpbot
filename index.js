const {
  Client,
  GatewayIntentBits,
  EmbedBuilder,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  SlashCommandBuilder,
  REST,
  Routes,
  ChannelType,
  PermissionFlagsBits
} = require("discord.js");

const fs = require("fs");

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.GuildMembers
  ]
});

// ================= CONFIG =================

const TOKEN = "MTUwMTIxMTM1MDQ2NDk5MTM2Mw.Gg5qnj.JG47HzokQQt-uMhlzJ7Di67OkfdpbK_3JIzRO8";
const CLIENT_ID = "1501211350464991363";

const OWNER_ROLE = "1497316690470371381";
const CO_OWNER_ROLE = "1498188043016999012";
const TESTER_ROLE = "1501510241928609863";

// ================= FILES =================

if (!fs.existsSync("profiles.json")) {
  fs.writeFileSync("profiles.json", JSON.stringify({}));
}

if (!fs.existsSync("cooldowns.json")) {
  fs.writeFileSync("cooldowns.json", JSON.stringify({}));
}

if (!fs.existsSync("testerstats.json")) {
  fs.writeFileSync("testerstats.json", JSON.stringify({}));
}

const profiles = JSON.parse(fs.readFileSync("profiles.json"));
const cooldowns = JSON.parse(fs.readFileSync("cooldowns.json"));
const testerStats = JSON.parse(fs.readFileSync("testerstats.json"));

function saveProfiles() {
  fs.writeFileSync(
    "profiles.json",
    JSON.stringify(profiles, null, 2)
  );
}

function saveCooldowns() {
  fs.writeFileSync(
    "cooldowns.json",
    JSON.stringify(cooldowns, null, 2)
  );
}

function saveTesterStats() {
  fs.writeFileSync(
    "testerstats.json",
    JSON.stringify(testerStats, null, 2)
  );
}

// ================= DATA =================

const queues = {};
const queueMessages = {};

// ================= FUNCTIONS =================

function hasTesterPerms(member) {
  return (
    member.roles.cache.has(OWNER_ROLE) ||
    member.roles.cache.has(CO_OWNER_ROLE) ||
    member.roles.cache.has(TESTER_ROLE)
  );
}

function isOwnerOrCo(member) {
  return (
    member.roles.cache.has(OWNER_ROLE) ||
    member.roles.cache.has(CO_OWNER_ROLE)
  );
}

function createQueueEmbed(gamemode, testerId) {

  const queue = queues[gamemode] || [];

  let queueText = "No players in queue.";

  if (queue.length > 0) {
    queueText = queue
      .map((id, i) => `${i + 1}. <@${id}>`)
      .join("\n");
  }

  return new EmbedBuilder()
    .setColor("#00ff99")
    .setTitle(`⚔️ ${gamemode.toUpperCase()} Waiting List`)
    .setDescription(`
Being in the waitlist simply means that you are waiting to be tested.

━━━━━━━━━━━━━━━━━━

🧑‍⚖️ Tester:
<@${testerId}>

━━━━━━━━━━━━━━━━━━

${queueText}

━━━━━━━━━━━━━━━━━━

🎮 Active Testers
1. <@${testerId}>

🌍 Region: AS/AU
⏰ Last Refresh: ${new Date().toLocaleTimeString()}
`);
}

// ================= READY =================

client.once("ready", async () => {

  console.log(`${client.user.tag} online`);

  const commands = [

    // ================= OPENQUEUE =================

    new SlashCommandBuilder()
      .setName("openqueue")
      .setDescription("Open queue")
      .addStringOption(option =>
        option
          .setName("gamemode")
          .setDescription("Gamemode")
          .setRequired(true)
          .addChoices(
            { name: "Netherite", value: "netherite" },
            { name: "Crystal", value: "crystal" },
            { name: "Potion", value: "potion" },
            { name: "SMP", value: "smp" }
          )
      ),

    // ================= CLOSEQUEUE =================

    new SlashCommandBuilder()
      .setName("closequeue")
      .setDescription("Close queue")
      .addStringOption(option =>
        option
          .setName("gamemode")
          .setDescription("Gamemode")
          .setRequired(true)
          .addChoices(
            { name: "Netherite", value: "netherite" },
            { name: "Crystal", value: "crystal" },
            { name: "Potion", value: "potion" },
            { name: "SMP", value: "smp" }
          )
      ),

    // ================= NEXT =================

    new SlashCommandBuilder()
      .setName("next")
      .setDescription("Move next player")
      .addStringOption(option =>
        option
          .setName("gamemode")
          .setDescription("Gamemode")
          .setRequired(true)
          .addChoices(
            { name: "Netherite", value: "netherite" },
            { name: "Crystal", value: "crystal" },
            { name: "Potion", value: "potion" },
            { name: "SMP", value: "smp" }
          )
      ),

    // ================= TEST =================

    new SlashCommandBuilder()
      .setName("test")
      .setDescription("Create test channel")
      .addUserOption(option =>
        option
          .setName("user")
          .setDescription("User")
          .setRequired(true)
      ),

    // ================= CLOSECHANNEL =================

    new SlashCommandBuilder()
      .setName("closechannel")
      .setDescription("Delete test channel"),

    // ================= RESULT =================

    new SlashCommandBuilder()
      .setName("result")
      .setDescription("Send result")
      .addUserOption(option =>
        option.setName("user").setDescription("User").setRequired(true)
      )
      .addStringOption(option =>
        option.setName("rank").setDescription("Rank").setRequired(true)
      )
      .addStringOption(option =>
        option
          .setName("previous")
          .setDescription("Previous Rank")
          .setRequired(true)
      )
      .addStringOption(option =>
        option
          .setName("gamemode")
          .setDescription("Gamemode")
          .setRequired(true)
      ),

    // ================= TESTERSTATICS =================

    new SlashCommandBuilder()
      .setName("testerstatics")
      .setDescription("Tester statistics")
      .addUserOption(option =>
        option
          .setName("tester")
          .setDescription("Tester")
          .setRequired(true)
      ),

    // ================= IP PREMIUM =================

    new SlashCommandBuilder()
      .setName("ippremium")
      .setDescription("Premium server IPs"),

    // ================= IP CRACKED =================

    new SlashCommandBuilder()
      .setName("ipcracked")
      .setDescription("Cracked server IPs")

  ].map(cmd => cmd.toJSON());

  const rest = new REST({ version: "10" }).setToken(TOKEN);

  await rest.put(
    Routes.applicationCommands(CLIENT_ID),
    { body: commands }
  );

  console.log("Commands registered");

});

// ================= INTERACTIONS =================

client.on("interactionCreate", async interaction => {

  // ================= OPENQUEUE =================

  if (
    interaction.isChatInputCommand() &&
    interaction.commandName === "openqueue"
  ) {

    if (!hasTesterPerms(interaction.member)) {
      return interaction.reply({
        content: "❌ No permission",
        ephemeral: true
      });
    }

    const gamemode =
      interaction.options.getString("gamemode");

    if (!queues[gamemode]) {
      queues[gamemode] = [];
    }

    // delete old queue

    if (queueMessages[gamemode]) {

      try {

        const oldMsg =
          await interaction.channel.messages.fetch(
            queueMessages[gamemode]
          );

        await oldMsg.delete();

      } catch {}

    }

    const embed =
      createQueueEmbed(
        gamemode,
        interaction.user.id
      );

    const row = new ActionRowBuilder()
      .addComponents(

        new ButtonBuilder()
          .setCustomId(`join_${gamemode}`)
          .setLabel("Join")
          .setStyle(ButtonStyle.Success),

        new ButtonBuilder()
          .setCustomId(`leave_${gamemode}`)
          .setLabel("Leave")
          .setStyle(ButtonStyle.Danger)

      );

    const msg =
      await interaction.channel.send({

        content: "@here Queue is now open!",

        embeds: [embed],

        components: [row]

      });

    queueMessages[gamemode] = msg.id;

    await interaction.reply({
      content: "✅ Queue opened",
      ephemeral: true
    });

  }

  // ================= CLOSEQUEUE =================

  if (
    interaction.isChatInputCommand() &&
    interaction.commandName === "closequeue"
  ) {

    if (!hasTesterPerms(interaction.member)) {
      return interaction.reply({
        content: "❌ No permission",
        ephemeral: true
      });
    }

    const gamemode =
      interaction.options.getString("gamemode");

    if (queueMessages[gamemode]) {

      try {

        const msg =
          await interaction.channel.messages.fetch(
            queueMessages[gamemode]
          );

        await msg.delete();

      } catch {}

    }

    delete queues[gamemode];

    await interaction.reply({
      content: `❌ ${gamemode} queue closed`,
      ephemeral: true
    });

  }

  // ================= JOIN =================

  if (
    interaction.isButton() &&
    interaction.customId.startsWith("join_")
  ) {

    const gamemode =
      interaction.customId.split("_")[1];

    if (!queues[gamemode]) {
      return interaction.reply({
        content: "❌ Queue closed",
        ephemeral: true
      });
    }

    const queue = queues[gamemode];

    if (queue.includes(interaction.user.id)) {
      return interaction.reply({
        content: "❌ Already in queue",
        ephemeral: true
      });
    }

    // cooldown check

    if (cooldowns[interaction.user.id]) {

      const expire =
        cooldowns[interaction.user.id];

      if (Date.now() < expire) {

        return interaction.reply({
          content:
            "❌ You are on 2 day cooldown.",
          ephemeral: true
        });

      }

    }

    if (queue.length >= 40) {
      return interaction.reply({
        content: "❌ Queue full",
        ephemeral: true
      });
    }

    queue.push(interaction.user.id);

    const embed =
      createQueueEmbed(
        gamemode,
        interaction.user.id
      );

    await interaction.update({
      embeds: [embed],
      components: interaction.message.components
    });

  }

  // ================= LEAVE =================

  if (
    interaction.isButton() &&
    interaction.customId.startsWith("leave_")
  ) {

    const gamemode =
      interaction.customId.split("_")[1];

    if (!queues[gamemode]) {
      return interaction.reply({
        content: "❌ Queue closed",
        ephemeral: true
      });
    }

    queues[gamemode] =
      queues[gamemode].filter(
        id => id !== interaction.user.id
      );

    const embed =
      createQueueEmbed(
        gamemode,
        interaction.user.id
      );

    await interaction.update({
      embeds: [embed],
      components: interaction.message.components
    });

  }

  // ================= NEXT =================

  if (
    interaction.isChatInputCommand() &&
    interaction.commandName === "next"
  ) {

    if (!hasTesterPerms(interaction.member)) {
      return interaction.reply({
        content: "❌ No permission",
        ephemeral: true
      });
    }

    const gamemode =
      interaction.options.getString("gamemode");

    const queue =
      queues[gamemode] || [];

    if (queue.length === 0) {
      return interaction.reply({
        content: "❌ Queue empty",
        ephemeral: true
      });
    }

    const userId = queue.shift();

    await interaction.channel.send(
      `📢 <@${userId}> your test is ready.`
    );

    await interaction.reply({
      content: "✅ Next player selected",
      ephemeral: true
    });

  }

  // ================= TEST =================

  if (
    interaction.isChatInputCommand() &&
    interaction.commandName === "test"
  ) {

    if (!hasTesterPerms(interaction.member)) {
      return interaction.reply({
        content: "❌ No permission",
        ephemeral: true
      });
    }

    const user =
      interaction.options.getUser("user");

    const existing =
      interaction.guild.channels.cache.find(
        c =>
          c.name ===
          `test-${user.username.toLowerCase()}`
      );

    if (existing) {
      return interaction.reply({
        content:
          "❌ Test channel already exists",
        ephemeral: true
      });
    }

    const channel =
      await interaction.guild.channels.create({

        name: `test-${user.username}`,

        type: ChannelType.GuildText,

        permissionOverwrites: [

          {
            id: interaction.guild.id,
            deny: [PermissionFlagsBits.ViewChannel]
          },

          {
            id: user.id,
            allow: [
              PermissionFlagsBits.ViewChannel,
              PermissionFlagsBits.SendMessages
            ]
          },

          {
            id: interaction.user.id,
            allow: [
              PermissionFlagsBits.ViewChannel,
              PermissionFlagsBits.SendMessages
            ]
          }

        ]

      });

    await channel.send(
      `🧪 Welcome <@${user.id}>\nTester: <@${interaction.user.id}>`
    );

    await interaction.reply({
      content: `✅ Created ${channel}`,
      ephemeral: true
    });

  }

  // ================= CLOSECHANNEL =================

  if (
    interaction.isChatInputCommand() &&
    interaction.commandName === "closechannel"
  ) {

    if (!hasTesterPerms(interaction.member)) {
      return interaction.reply({
        content: "❌ No permission",
        ephemeral: true
      });
    }

    await interaction.reply({
      content: "🗑️ Channel deleting...",
      ephemeral: true
    });

    setTimeout(() => {
      interaction.channel.delete();
    }, 2000);

  }

  // ================= RESULT =================

  if (
    interaction.isChatInputCommand() &&
    interaction.commandName === "result"
  ) {

    if (!hasTesterPerms(interaction.member)) {
      return interaction.reply({
        content: "❌ No permission",
        ephemeral: true
      });
    }

    const user =
      interaction.options.getUser("user");

    const rank =
      interaction.options.getString("rank");

    const previous =
      interaction.options.getString("previous");

    const gamemode =
      interaction.options.getString("gamemode");

    const profile =
      profiles[user.id];

    const username =
      profile?.username || "Unknown";

    const region =
      profile?.region || "Unknown";

    const embed = new EmbedBuilder()
      .setColor("#ffaa00")
      .setTitle(
        `🏆 ${user.username}'s Tier Update`
      )
      .setDescription(`
Tester:
<@${interaction.user.id}>

Minecraft Username:
${username}

Game Mode:
${gamemode}

Previous Rank:
${previous}

Rank Earned:
${rank}

Region:
${region}
`);

    await interaction.channel.send({
      embeds: [embed]
    });

    // tester stats

    if (!testerStats[interaction.user.id]) {
      testerStats[interaction.user.id] = 0;
    }

    testerStats[interaction.user.id]++;

    saveTesterStats();

    // 2 day cooldown

    cooldowns[user.id] =
      Date.now() + 2 * 24 * 60 * 60 * 1000;

    saveCooldowns();

    await interaction.reply({
      content: "✅ Result sent",
      ephemeral: true
    });

  }

  // ================= TESTERSTATICS =================

  if (
    interaction.isChatInputCommand() &&
    interaction.commandName === "testerstatics"
  ) {

    if (!isOwnerOrCo(interaction.member)) {
      return interaction.reply({
        content: "❌ Only owner/co-owner",
        ephemeral: true
      });
    }

    const tester =
      interaction.options.getUser("tester");

    const tested =
      testerStats[tester.id] || 0;

    const embed = new EmbedBuilder()
      .setColor("#00ffff")
      .setTitle("📊 Tester Statistics")
      .setDescription(`
Tester:
<@${tester.id}>

Total Tested:
${tested}
`);

    await interaction.reply({
      embeds: [embed]
    });

  }

  // ================= IP PREMIUM =================

  if (
    interaction.isChatInputCommand() &&
    interaction.commandName === "ippremium"
  ) {

    if (!interaction.channel.name.startsWith("test-")) {
      return interaction.reply({
        content:
          "❌ Use only in test channel",
        ephemeral: true
      });
    }

    if (!interaction.member.roles.cache.has(TESTER_ROLE)) {
      return interaction.reply({
        content:
          "❌ Only testers can use this",
        ephemeral: true
      });
    }

    const embed = new EmbedBuilder()
      .setColor("#00ff00")
      .setTitle("💎 Premium Practice Servers")
      .setDescription(`
• eu.minemen.club
• na.minemen.club
• strays.gg
• pvpland.net
• play.catpvp.xyz
`);

    await interaction.reply({
      embeds: [embed]
    });

  }

  // ================= IP CRACKED =================

  if (
    interaction.isChatInputCommand() &&
    interaction.commandName === "ipcracked"
  ) {

    if (!interaction.channel.name.startsWith("test-")) {
      return interaction.reply({
        content:
          "❌ Use only in test channel",
        ephemeral: true
      });
    }

    if (!interaction.member.roles.cache.has(TESTER_ROLE)) {
      return interaction.reply({
        content:
          "❌ Only testers can use this",
        ephemeral: true
      });
    }

    const embed = new EmbedBuilder()
      .setColor("#ff0000")
      .setTitle("🌍 Cracked Practice Servers")
      .setDescription(`
• pika.host
• blocksmc.com
• jartex.fun
• ultimis.net
• gamster.org
`);

    await interaction.reply({
      embeds: [embed]
    });

  }

});

client.login(TOKEN);
