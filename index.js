// ==========================================
// MC PVP COACHING BOT
// Discord.js v14
// ==========================================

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
  PermissionsBitField,
  ChannelType
} = require("discord.js");

const fs = require("fs");

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMembers,
    GatewayIntentBits.GuildMessages
  ],
  partials: [Partials.Channel]
});

// ==========================================
// TOKEN
// ==========================================

const token = "MTUwMTIxMTM1MDQ2NDk5MTM2Mw.GeqaLU.QFIcKcPRgvIoz68qsW4ddarEm6VoPPmx93Zmio";

// ==========================================
// CONFIG
// ==========================================

const CONFIG = {

  TEST_CATEGORY: "1501882687286280323",
  RESULTS_CHANNEL: "1501883031969861672",

  ROLES: {
    crystal: "1501872130953052331",
    nethpot: "1501876278536573108",
    smp: "1501876369477472439",
    sword: "1501876660272631889",
    axe: "1501876832440422564",
    mace: "1501876948975095852",
    spearmace: "1501877128155631646"
  },

  COOLDOWN_ROLES: {
    mace: "1501882427046629566",
    crystal: "1501882727702728734",
    smp: "1501882937153421332",
    nethpot: "1501883072654737408",
    spearmace: "1501883162912096326",
    sword: "1501883230259773551",
    axe: "1501883315223924846"
  },

  QUEUE_CHANNELS: {
    crystal: "1501875818224423093",
    nethpot: "1501875903846682634",
    axe: "1501875962655146014",
    mace: "1501876037443911800",
    sword: "1501876088605773934",
    smp: "1501876179043483648",
    spearmace: "1501878748285239346"
  }
};

// ==========================================
// DATABASE
// ==========================================

if (!fs.existsSync("./database.json")) {
  fs.writeFileSync("./database.json", JSON.stringify({
    profiles: {},
    queues: {
      crystal: [],
      nethpot: [],
      axe: [],
      mace: [],
      sword: [],
      smp: [],
      spearmace: []
    }
  }, null, 2));
}

function loadDB() {
  return JSON.parse(fs.readFileSync("./database.json"));
}

function saveDB(data) {
  fs.writeFileSync("./database.json", JSON.stringify(data, null, 2));
}

// ==========================================
// READY
// ==========================================

client.once("ready", () => {
  console.log(`${client.user.tag} is online`);
});

// ==========================================
// COMMAND
// ==========================================

client.on("messageCreate", async (message) => {

  if (message.content === "!setup") {

    const embed = new EmbedBuilder()
      .setColor("#8b5cf6")
      .setTitle("📋 PrimeTiers Testing Waitlist & Roles")
      .setDescription(
        `**Step 1: Register Your Profile**\n` +
        `Click the button below to register.\n\n` +
        `**Step 2: Select Gamemode**\n` +
        `Receive waitlist role automatically.\n\n` +
        `⚠️ Fake information may result in denial.`
      );

    const buttons = new ActionRowBuilder()
      .addComponents(
        new ButtonBuilder()
          .setCustomId("register")
          .setLabel("Register / Update Profile")
          .setStyle(ButtonStyle.Success)
      );

    const menu = new ActionRowBuilder()
      .addComponents(
        new StringSelectMenuBuilder()
          .setCustomId("gamemode_select")
          .setPlaceholder("Select a gamemode to get the waitlist role")
          .addOptions([
            { label: "Neth Pot", value: "nethpot", emoji: "🧪" },
            { label: "Sword", value: "sword", emoji: "⚔️" },
            { label: "Axe", value: "axe", emoji: "🪓" },
            { label: "Crystal", value: "crystal", emoji: "💎" },
            { label: "SMP", value: "smp", emoji: "🌿" },
            { label: "Mace", value: "mace", emoji: "🔨" },
            { label: "Spear & Mace", value: "spearmace", emoji: "🗡️" }
          ])
      );

    message.channel.send({
      embeds: [embed],
      components: [buttons, menu]
    });
  }
});

// ==========================================
// INTERACTIONS
// ==========================================

client.on("interactionCreate", async (interaction) => {

  // ======================================
  // REGISTER BUTTON
  // ======================================

  if (interaction.isButton()) {

    if (interaction.customId === "register") {

      const accountMenu = new ActionRowBuilder()
        .addComponents(
          new StringSelectMenuBuilder()
            .setCustomId("account_type")
            .setPlaceholder("Select your account type")
            .addOptions([
              {
                label: "Premium",
                value: "premium",
                emoji: "💻"
              },
              {
                label: "Cracked",
                value: "cracked",
                emoji: "🔓"
              }
            ])
        );

      return interaction.reply({
        content: "👀 Select your account type",
        components: [accountMenu],
        ephemeral: true
      });
    }

    // ======================================
    // JOIN QUEUE
    // ======================================

    if (interaction.customId.startsWith("join_")) {

      const mode = interaction.customId.split("_")[1];

      const db = loadDB();

      if (db.queues[mode].includes(interaction.user.id)) {
        return interaction.reply({
          content: "❌ Already in queue",
          ephemeral: true
        });
      }

      db.queues[mode].push(interaction.user.id);
      saveDB(db);

      return interaction.reply({
        content: `✅ Joined ${mode} queue\nPosition: #${db.queues[mode].length}`,
        ephemeral: true
      });
    }

    // ======================================
    // LEAVE QUEUE
    // ======================================

    if (interaction.customId.startsWith("leave_")) {

      const mode = interaction.customId.split("_")[1];

      const db = loadDB();

      db.queues[mode] = db.queues[mode].filter(
        x => x !== interaction.user.id
      );

      saveDB(db);

      return interaction.reply({
        content: "✅ Left queue",
        ephemeral: true
      });
    }

    // ======================================
    // NEXT BUTTON
    // ======================================

    if (interaction.customId.startsWith("next_")) {

      const mode = interaction.customId.split("_")[1];

      const db = loadDB();

      const nextUser = db.queues[mode][0];

      if (!nextUser) {
        return interaction.reply({
          content: "❌ Queue empty",
          ephemeral: true
        });
      }

      db.queues[mode].shift();
      saveDB(db);

      const guild = interaction.guild;

      const member = await guild.members.fetch(nextUser);

      // ==================================
      // CREATE TEST CHANNEL
      // ONLY HERE
      // ==================================

      const channel = await guild.channels.create({
        name: `test-${member.user.username}`,
        type: ChannelType.GuildText,
        parent: CONFIG.TEST_CATEGORY,
        permissionOverwrites: [
          {
            id: guild.id,
            deny: [PermissionsBitField.Flags.ViewChannel]
          },
          {
            id: member.id,
            allow: [
              PermissionsBitField.Flags.ViewChannel,
              PermissionsBitField.Flags.SendMessages
            ]
          },
          {
            id: interaction.user.id,
            allow: [
              PermissionsBitField.Flags.ViewChannel,
              PermissionsBitField.Flags.SendMessages
            ]
          }
        ]
      });

      const testEmbed = new EmbedBuilder()
        .setColor("#00ff99")
        .setTitle("📋 Tier Test Request")
        .setDescription(
          `👤 User: <@${member.id}>\n` +
          `🎮 Tester: <@${interaction.user.id}>\n` +
          `⚔️ Gamemode: ${mode}`
        );

      await channel.send({
        content: `<@${member.id}> <@${interaction.user.id}>`,
        embeds: [testEmbed]
      });

      return interaction.reply({
        content: `✅ Created ${channel}`,
        ephemeral: true
      });
    }

    // ======================================
    // CLOSE TEST
    // ======================================

    if (interaction.customId === "close_test") {

      await interaction.reply({
        content: "🗑️ Closing in 5 seconds..."
      });

      setTimeout(() => {
        interaction.channel.delete().catch(() => {});
      }, 5000);
    }
  }

  // ======================================
  // ACCOUNT TYPE
  // ======================================

  if (interaction.isStringSelectMenu()) {

    // ==================================
    // ACCOUNT TYPE SELECT
    // ==================================

    if (interaction.customId === "account_type") {

      const type = interaction.values[0];

      const modal = new ModalBuilder()
        .setCustomId(`register_modal_${type}`)
        .setTitle("Profile Registration");

      const ign = new TextInputBuilder()
        .setCustomId("ign")
        .setLabel("Minecraft Username")
        .setStyle(TextInputStyle.Short)
        .setRequired(true);

      const skin = new TextInputBuilder()
        .setCustomId("skin")
        .setLabel("Skin URL")
        .setStyle(TextInputStyle.Short)
        .setRequired(false);

      modal.addComponents(
        new ActionRowBuilder().addComponents(ign),
        new ActionRowBuilder().addComponents(skin)
      );

      return interaction.showModal(modal);
    }

    // ==================================
    // GAMEMODE SELECT
    // ==================================

    if (interaction.customId === "gamemode_select") {

      const mode = interaction.values[0];

      const roleId = CONFIG.ROLES[mode];

      if (!roleId) return;

      const member = interaction.member;

      await member.roles.add(roleId);

      const queueEmbed = new EmbedBuilder()
        .setColor("#8b5cf6")
        .setTitle(`🏆 ${mode} Queue`)
        .setDescription(
          `Use the buttons below to join or leave queue.`
        );

      const row = new ActionRowBuilder()
        .addComponents(
          new ButtonBuilder()
            .setCustomId(`join_${mode}`)
            .setLabel("Join")
            .setStyle(ButtonStyle.Success),

          new ButtonBuilder()
            .setCustomId(`leave_${mode}`)
            .setLabel("Leave")
            .setStyle(ButtonStyle.Danger),

          new ButtonBuilder()
            .setCustomId(`next_${mode}`)
            .setLabel("Next")
            .setStyle(ButtonStyle.Primary),

          new ButtonBuilder()
            .setCustomId(`close_${mode}`)
            .setLabel("Close")
            .setStyle(ButtonStyle.Secondary)
        );

      const channelId = CONFIG.QUEUE_CHANNELS[mode];

      const queueChannel = await client.channels.fetch(channelId);

      await queueChannel.send({
        embeds: [queueEmbed],
        components: [row]
      });

      return interaction.reply({
        content: `✅ Received ${mode} waitlist role`,
        ephemeral: true
      });
    }
  }

  // ======================================
  // MODAL SUBMIT
  // ======================================

  if (interaction.isModalSubmit()) {

    if (interaction.customId.startsWith("register_modal_")) {

      const type = interaction.customId.split("_")[2];

      const ign = interaction.fields.getTextInputValue("ign");
      const skin = interaction.fields.getTextInputValue("skin");

      const db = loadDB();

      db.profiles[interaction.user.id] = {
        ign,
        skin,
        type
      };

      saveDB(db);

      const embed = new EmbedBuilder()
        .setColor("#00ff99")
        .setTitle("✅ Profile Saved")
        .setDescription(
          `👤 Username: ${ign}\n` +
          `💻 Account Type: ${type}\n` +
          `🖼️ Skin URL: ${skin || "None"}`
        );

      return interaction.reply({
        embeds: [embed],
        ephemeral: true
      });
    }
  }
});

// ==========================================
// LOGIN
// ==========================================

client.login(token);

