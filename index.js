const {
  Client,
  GatewayIntentBits,
  Partials,
  EmbedBuilder,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  StringSelectMenuBuilder,
  ModalBuilder,
  TextInputBuilder,
  TextInputStyle,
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
    GatewayIntentBits.GuildMembers,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent
  ],
  partials: [Partials.Channel]
});

// ================= CONFIG =================

const TOKEN = "MTUwMTIxMTM1MDQ2NDk5MTM2Mw.Gg5qnj.JG47HzokQQt-uMhlzJ7Di67OkfdpbK_3JIzRO8";
const CLIENT_ID = "1501211350464991363";

const CO_OWNER_ROLE = "1498188043016999012";

const QUEUE_IMAGE = "https://i.ibb.co/5x8sL7yq/k-Vbp-Sr2f.jpg";

// ================= DATA =================

const profiles = new Map();
const queues = new Map();
const queueStatus = new Map();
const testerStats = new Map();
const cooldowns = new Map();

// ================= LOAD FILES =================

if (fs.existsSync("profiles.json")) {
  const data = JSON.parse(fs.readFileSync("profiles.json"));
  Object.entries(data).forEach(([k, v]) => {
    profiles.set(k, v);
  });
}

function saveProfiles() {
  fs.writeFileSync(
    "profiles.json",
    JSON.stringify(Object.fromEntries(profiles), null, 2)
  );
}

// ================= READY =================

client.once("ready", async () => {
  console.log(`${client.user.tag} online`);

  const commands = [

    new SlashCommandBuilder()
      .setName("setup")
      .setDescription("Setup waitlist panel"),

    new SlashCommandBuilder()
      .setName("openqueue")
      .setDescription("Open queue")
      .addStringOption(option =>
        option
          .setName("gamemode")
          .setDescription("Select gamemode")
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
          .setDescription("Select gamemode")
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
      .setDescription("Move queue to next player")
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
      .setName("closechannel")
      .setDescription("Delete test channel"),

    new SlashCommandBuilder()
      .setName("result")
      .setDescription("Post test result")
      .addUserOption(option =>
        option
          .setName("user")
          .setDescription("Player")
          .setRequired(true)
      )
      .addStringOption(option =>
        option
          .setName("gamemode")
          .setDescription("Gamemode")
          .setRequired(true)
          .addChoices(
            { name: "Netherite", value: "NETHERITE" },
            { name: "Crystal", value: "CRYSTAL" },
            { name: "Potion", value: "POTION" },
            { name: "SMP", value: "SMP" }
          )
      )
      .addStringOption(option =>
        option
          .setName("rank")
          .setDescription("Rank")
          .setRequired(true)
      ),

    new SlashCommandBuilder()
      .setName("testerstats")
      .setDescription("View tester stats")
      .addUserOption(option =>
        option
          .setName("user")
          .setDescription("Tester")
          .setRequired(true)
      )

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

  // ================= SETUP =================

  if (interaction.isChatInputCommand()) {

    // SETUP

    if (interaction.commandName === "setup") {

      const embed = new EmbedBuilder()
        .setColor("#ff0033")
        .setTitle("📜 Evaluation Testing Waitlist & Roles")
        .setDescription(`
## Step 1: Register Your Profile

Click the Register / Update Profile button.

━━━━━━━━━━━━━━━━━━

## Step 2: Get a Waitlist Role

• Username
• Region
• Premium / Cracked
• Contact Email

⚒️ Fake information may deny your test.
        `);

      const row1 = new ActionRowBuilder().addComponents(
        new ButtonBuilder()
          .setCustomId("register")
          .setLabel("Register / Update Profile")
          .setStyle(ButtonStyle.Success)
      );

      const row2 = new ActionRowBuilder().addComponents(
        new StringSelectMenuBuilder()
          .setCustomId("gamemode_select")
          .setPlaceholder("Select gamemode")
          .addOptions([
            {
              label: "Netherite",
              value: "netherite",
              emoji: "⚔️"
            },
            {
              label: "Crystal",
              value: "crystal",
              emoji: "💎"
            },
            {
              label: "Potion",
              value: "potion",
              emoji: "🧪"
            },
            {
              label: "SMP",
              value: "smp",
              emoji: "🌍"
            }
          ])
      );

      await interaction.reply({
        embeds: [embed],
        components: [row1, row2]
      });
    }

    // ================= OPENQUEUE =================

    if (interaction.commandName === "openqueue") {

      if (!interaction.member.roles.cache.has(CO_OWNER_ROLE)) {
        return interaction.reply({
          content: "❌ No permission",
          ephemeral: true
        });
      }

      const gamemode = interaction.options.getString("gamemode");

      queueStatus.set(gamemode, true);

      if (!queues.has(gamemode)) {
        queues.set(gamemode, []);
      }

      const queue = queues.get(gamemode);

      const list = queue.length > 0
        ? queue.map((id, i) => `${i + 1}. <@${id}>`).join("\n")
        : "No players in queue.";

      const embed = new EmbedBuilder()
        .setColor("#00ff88")
        .setTitle(`⚔️ ${gamemode.toUpperCase()} Waiting List`)
        .setDescription(`
Being in the waitlist simply means that you are waiting to be tested.

━━━━━━━━━━━━━━━━━━

🧑‍⚖️ Tester:
${interaction.user}

━━━━━━━━━━━━━━━━━━

${list}

━━━━━━━━━━━━━━━━━━

Players in Queue: ${queue.length}/20
        `)
        .setImage(QUEUE_IMAGE);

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

      await interaction.channel.send({
        content: "@here Queue is now open!",
        embeds: [embed],
        components: [row]
      });

      await interaction.reply({
        content: "✅ Queue opened",
        ephemeral: true
      });
    }

    // ================= CLOSEQUEUE =================

    if (interaction.commandName === "closequeue") {

      if (!interaction.member.roles.cache.has(CO_OWNER_ROLE)) {
        return interaction.reply({
          content: "❌ No permission",
          ephemeral: true
        });
      }

      const gamemode = interaction.options.getString("gamemode");

      queueStatus.set(gamemode, false);

      await interaction.reply({
        content: `🔒 ${gamemode} queue closed`
      });
    }

    // ================= NEXT =================

    if (interaction.commandName === "next") {

      const gamemode = interaction.options.getString("gamemode");

      const queue = queues.get(gamemode) || [];

      if (queue.length === 0) {
        return interaction.reply({
          content: "❌ Queue empty",
          ephemeral: true
        });
      }

      const removed = queue.shift();

      queues.set(gamemode, queue);

      const nextUser = queue[0];

      await interaction.reply({
        content: nextUser
          ? `✅ <@${removed}> finished. Next player: <@${nextUser}>`
          : `✅ <@${removed}> finished. Queue empty now.`
      });
    }

    // ================= TEST =================

    if (interaction.commandName === "test") {

      const gamemode = interaction.options.getString("gamemode");

      const existing = interaction.guild.channels.cache.find(
        c => c.name === `test-${gamemode}`
      );

      if (existing) {
        return interaction.reply({
          content: "❌ Test channel already exists",
          ephemeral: true
        });
      }

      const channel = await interaction.guild.channels.create({
        name: `test-${gamemode}`,
        type: ChannelType.GuildText
      });

      await channel.send(`🧪 Testing channel created for ${gamemode}`);

      await interaction.reply({
        content: `✅ Created ${channel}`,
        ephemeral: true
      });
    }

    // ================= CLOSECHANNEL =================

    if (interaction.commandName === "closechannel") {

      if (!interaction.channel.name.startsWith("test-")) {
        return interaction.reply({
          content: "❌ Use this inside test channel",
          ephemeral: true
        });
      }

      await interaction.reply("🗑️ Deleting channel...");

      setTimeout(async () => {
        await interaction.channel.delete();
      }, 3000);
    }

    // ================= RESULT =================

    if (interaction.commandName === "result") {

      const user = interaction.options.getUser("user");
      const gamemode = interaction.options.getString("gamemode");
      const rank = interaction.options.getString("rank");

      const profile = profiles.get(user.id);

      if (!testerStats.has(interaction.user.id)) {
        testerStats.set(interaction.user.id, 0);
      }

      testerStats.set(
        interaction.user.id,
        testerStats.get(interaction.user.id) + 1
      );

      cooldowns.set(user.id, {
        gamemode,
        expires: Date.now() + 2 * 24 * 60 * 60 * 1000
      });

      const embed = new EmbedBuilder()
        .setColor("#ffaa00")
        .setTitle(`🏆 ${user.username}'s Tier Update`)
        .setDescription(`
Tester:
${interaction.user}

Minecraft Username:
${profile?.username || "Unknown"}

Game Mode:
${gamemode}

Rank Earned:
${rank}

Region:
${profile?.region || "Unknown"}
        `)
        .setThumbnail(user.displayAvatarURL());

      await interaction.reply({
        embeds: [embed]
      });
    }

    // ================= TESTERSTATS =================

    if (interaction.commandName === "testerstats") {

      if (!interaction.member.roles.cache.has(CO_OWNER_ROLE)) {
        return interaction.reply({
          content: "❌ No permission",
          ephemeral: true
        });
      }

      const user = interaction.options.getUser("user");

      const tests = testerStats.get(user.id) || 0;

      const embed = new EmbedBuilder()
        .setColor("#00ff99")
        .setTitle("📊 Tester Statistics")
        .setDescription(`
👨‍⚖️ Tester: ${user}

🔥 Tests Completed: ${tests}
        `);

      await interaction.reply({
        embeds: [embed]
      });
    }
  }

  // ================= REGISTER BUTTON =================

  if (
    interaction.isButton() &&
    interaction.customId === "register"
  ) {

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
      .setLabel("Region")
      .setStyle(TextInputStyle.Short)
      .setRequired(true);

    const account = new TextInputBuilder()
      .setCustomId("account")
      .setLabel("Premium or Cracked")
      .setStyle(TextInputStyle.Short)
      .setRequired(true);

    const email = new TextInputBuilder()
      .setCustomId("email")
      .setLabel("Contact Email")
      .setStyle(TextInputStyle.Short)
      .setRequired(false);

    modal.addComponents(
      new ActionRowBuilder().addComponents(username),
      new ActionRowBuilder().addComponents(region),
      new ActionRowBuilder().addComponents(account),
      new ActionRowBuilder().addComponents(email)
    );

    await interaction.showModal(modal);
  }

  // ================= SAVE PROFILE =================

  if (
    interaction.isModalSubmit() &&
    interaction.customId === "register_modal"
  ) {

    profiles.set(interaction.user.id, {
      username: interaction.fields.getTextInputValue("mc_username"),
      region: interaction.fields.getTextInputValue("region"),
      account: interaction.fields.getTextInputValue("account"),
      email: interaction.fields.getTextInputValue("email")
    });

    saveProfiles();

    await interaction.reply({
      content: "✅ Profile registered",
      ephemeral: true
    });
  }

  // ================= GAMEMODE SELECT =================

  if (
    interaction.isStringSelectMenu() &&
    interaction.customId === "gamemode_select"
  ) {

    const profile = profiles.get(interaction.user.id);

    if (!profile) {
      return interaction.reply({
        content: "❌ Register profile first",
        ephemeral: true
      });
    }

    const mode = interaction.values[0];

    await interaction.reply({
      content: `✅ Selected ${mode}`,
      ephemeral: true
    });
  }

  // ================= JOIN =================

  if (
    interaction.isButton() &&
    interaction.customId.startsWith("join_")
  ) {

    const gamemode = interaction.customId.split("_")[1];

    if (!queueStatus.get(gamemode)) {
      return interaction.reply({
        content: "❌ Queue closed",
        ephemeral: true
      });
    }

    const cooldown = cooldowns.get(interaction.user.id);

    if (
      cooldown &&
      cooldown.gamemode === gamemode &&
      Date.now() < cooldown.expires
    ) {
      return interaction.reply({
        content: "❌ Try again after 2 days",
        ephemeral: true
      });
    }

    const queue = queues.get(gamemode) || [];

    if (queue.length >= 20) {
      return interaction.reply({
        content: "❌ Queue full",
        ephemeral: true
      });
    }

    if (queue.includes(interaction.user.id)) {
      return interaction.reply({
        content: "❌ Already in queue",
        ephemeral: true
      });
    }

    queue.push(interaction.user.id);

    queues.set(gamemode, queue);

    await interaction.reply({
      content: `✅ Joined queue\n\nPosition: #${queue.length}`,
      ephemeral: true
    });
  }

  // ================= LEAVE =================

  if (
    interaction.isButton() &&
    interaction.customId.startsWith("leave_")
  ) {

    const gamemode = interaction.customId.split("_")[1];

    let queue = queues.get(gamemode) || [];

    queue = queue.filter(id => id !== interaction.user.id);

    queues.set(gamemode, queue);

    await interaction.reply({
      content: "✅ Left queue",
      ephemeral: true
    });
  }
});

client.login(TOKEN);
