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

// ================= DATABASE =================

if (!fs.existsSync("profiles.json")) {
  fs.writeFileSync("profiles.json", JSON.stringify({}));
}

const profiles = JSON.parse(fs.readFileSync("profiles.json"));

const queues = {};
const queueMessages = {};
const testerStats = {};

// ================= FUNCTIONS =================

function saveProfiles() {
  fs.writeFileSync(
    "profiles.json",
    JSON.stringify(profiles, null, 2)
  );
}

function hasTesterPerms(member) {
  return (
    member.roles.cache.has(OWNER_ROLE) ||
    member.roles.cache.has(CO_OWNER_ROLE) ||
    member.roles.cache.has(TESTER_ROLE)
  );
}

function createQueueEmbed(gamemode, tester) {
  const queue = queues[gamemode] || [];

  let players = "No players in queue.";

  if (queue.length > 0) {
    players = queue
      .map((u, i) => `${i + 1}. <@${u}>`)
      .join("\n");
  }

  return new EmbedBuilder()
    .setColor("#00ff99")
    .setTitle(`⚔️ ${gamemode.toUpperCase()} Waiting List`)
    .setDescription(`
Being in the waitlist simply means that you are waiting to be tested.

━━━━━━━━━━━━━━━━━━

🧑‍⚖️ Tester:
${tester}

━━━━━━━━━━━━━━━━━━

${players}

━━━━━━━━━━━━━━━━━━

🎮 Active Testers
1. ${tester}

🌍 Region: AS/AU
⏰ Last Refresh: ${new Date().toLocaleTimeString()}
    `);
}

// ================= READY =================

client.once("ready", async () => {
  console.log(`${client.user.tag} online`);

  const commands = [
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

    new SlashCommandBuilder()
      .setName("test")
      .setDescription("Create test channel")
      .addUserOption(option =>
        option
          .setName("user")
          .setDescription("User")
          .setRequired(true)
      )
  ].map(c => c.toJSON());

  const rest = new REST({ version: "10" }).setToken(TOKEN);

  await rest.put(
    Routes.applicationCommands(CLIENT_ID),
    { body: commands }
  );

  console.log("Commands registered");
});

// ================= INTERACTION =================

client.on("interactionCreate", async interaction => {

  // ================= OPEN QUEUE =================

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

    const gamemode = interaction.options.getString("gamemode");

    if (!queues[gamemode]) {
      queues[gamemode] = [];
    }

    // delete old queue

    if (queueMessages[gamemode]) {
      try {
        const oldMsg = await interaction.channel.messages.fetch(
          queueMessages[gamemode]
        );

        await oldMsg.delete();
      } catch {}
    }

    const embed = createQueueEmbed(
      gamemode,
      `<@${interaction.user.id}>`
    );

    const row = new ActionRowBuilder().addComponents(
      new ButtonBuilder()
        .setCustomId(`join_${gamemode}`)
        .setLabel("Join")
        .setStyle(ButtonStyle.Success),

      new ButtonBuilder()
        .setCustomId(`leave_${gamemode}`)
        .setLabel("Leave")
        .setStyle(ButtonStyle.Danger)
    );

    const msg = await interaction.channel.send({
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

  // ================= CLOSE QUEUE =================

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

    const gamemode = interaction.options.getString("gamemode");

    if (queueMessages[gamemode]) {
      try {
        const msg = await interaction.channel.messages.fetch(
          queueMessages[gamemode]
        );

        await msg.delete();
      } catch {}
    }

    queues[gamemode] = [];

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

    const gamemode = interaction.customId.split("_")[1];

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

    if (queue.length >= 40) {
      return interaction.reply({
        content: "❌ Queue full",
        ephemeral: true
      });
    }

    queue.push(interaction.user.id);

    const embed = createQueueEmbed(
      gamemode,
      `<@${interaction.user.id}>`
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

    const gamemode = interaction.customId.split("_")[1];

    if (!queues[gamemode]) {
      return interaction.reply({
        content: "❌ Queue closed",
        ephemeral: true
      });
    }

    queues[gamemode] = queues[gamemode].filter(
      id => id !== interaction.user.id
    );

    const embed = createQueueEmbed(
      gamemode,
      `<@${interaction.user.id}>`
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

    const gamemode = interaction.options.getString("gamemode");

    const queue = queues[gamemode] || [];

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
      content: "✅ Moved to next player",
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

    const user = interaction.options.getUser("user");

    const old = interaction.guild.channels.cache.find(
      c => c.name === `test-${user.username.toLowerCase()}`
    );

    if (old) {
      return interaction.reply({
        content: "❌ Test channel already exists",
        ephemeral: true
      });
    }

    const channel = await interaction.guild.channels.create({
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

});

client.login(TOKEN);
