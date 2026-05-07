const {
  Client,
  GatewayIntentBits,
  PermissionsBitField,
  ChannelType,
  EmbedBuilder,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  ModalBuilder,
  TextInputBuilder,
  TextInputStyle,
  StringSelectMenuBuilder,
  Events,
  REST,
  Routes
} = require("discord.js");

const fs = require("fs");

// =========================
// CONFIG
// =========================

const TOKEN = "MTUwMTUyNzIwOTA2MjQzMjg3Mg.GXH71_.ymlsntdCY6ZSJfxKkLgqx3bfPaI6hH_NNjfQkc";
const CLIENT_ID = "1501527209062432872";

const CO_OWNER_ROLE_ID = "1498188043016999012";
const TESTER_ROLE_ID = "1501510241928609863";

const REQUEST_CHANNEL_ID = "1501860819611422801";

// =========================
// CLIENT
// =========================

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMembers,
    GatewayIntentBits.GuildMessages
  ]
});

// =========================
// DATABASE
// =========================

const DB_FILE = "./profiles.json";

if (!fs.existsSync(DB_FILE)) {
  fs.writeFileSync(DB_FILE, JSON.stringify({}));
}

function loadProfiles() {
  return JSON.parse(fs.readFileSync(DB_FILE));
}

function saveProfiles(data) {
  fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2));
}

// =========================
// READY
// =========================

client.once(Events.ClientReady, async () => {

  console.log(`${client.user.tag} is online.`);

  // REGISTER COMMANDS

  const commands = [
    {
      name: "panel",
      description: "Send tier test panel"
    }
  ];

  const rest = new REST({ version: "10" }).setToken(TOKEN);

  try {

    await rest.put(
      Routes.applicationCommands(CLIENT_ID),
      { body: commands }
    );

    console.log("Commands loaded.");

  } catch (err) {
    console.log(err);
  }

});

// =========================
// INTERACTIONS
// =========================

client.on(Events.InteractionCreate, async interaction => {

  // =====================================================
  // /PANEL
  // =====================================================

  if (interaction.isChatInputCommand()) {

    if (interaction.commandName === "panel") {

      // ONLY CO-OWNER

      if (
        !interaction.member.roles.cache.has(CO_OWNER_ROLE_ID)
      ) {

        return interaction.reply({
          content: "❌ Only co-owner can use this command.",
          ephemeral: true
        });

      }

      // ONLY REQUEST CHANNEL

      if (
        interaction.channel.id !== REQUEST_CHANNEL_ID
      ) {

        return interaction.reply({
          content: "❌ Use this command in request-a-test channel.",
          ephemeral: true
        });

      }

      const embed = new EmbedBuilder()
        .setColor("#ff0000")
        .setTitle("📜 Evaluation Testing Waitlist & Roles")
        .setDescription(
`## Step 1: Register Your Profile

Click the button below to register your Minecraft profile.

## Step 2: Select Gamemode

Choose your gamemode to receive the waitlist role automatically.

⚠️ Fake information may result in denial.`
        );

      const row1 = new ActionRowBuilder()
        .addComponents(

          new ButtonBuilder()
            .setCustomId("register_profile")
            .setLabel("Register / Update Profile")
            .setStyle(ButtonStyle.Success)

        );

      const row2 = new ActionRowBuilder()
        .addComponents(

          new StringSelectMenuBuilder()
            .setCustomId("gamemode_select")
            .setPlaceholder("Select a gamemode")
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
                label: "SMP",
                value: "smp"
              },
              {
                label: "Netherite",
                value: "netherite"
              },
              {
                label: "Axe",
                value: "axe"
              }
            ])

        );

      return interaction.reply({
        embeds: [embed],
        components: [row1, row2]
      });

    }

  }

  // =====================================================
  // REGISTER BUTTON
  // =====================================================

  if (interaction.isButton()) {

    if (interaction.customId === "register_profile") {

      const modal = new ModalBuilder()
        .setCustomId("profile_modal")
        .setTitle("Register Profile");

      const usernameInput =
        new TextInputBuilder()
          .setCustomId("username")
          .setLabel("Minecraft Username")
          .setStyle(TextInputStyle.Short)
          .setRequired(true);

      const regionInput =
        new TextInputBuilder()
          .setCustomId("region")
          .setLabel("Region")
          .setPlaceholder("EU / NA / AS / AU")
          .setStyle(TextInputStyle.Short)
          .setRequired(true);

      const youtubeInput =
        new TextInputBuilder()
          .setCustomId("youtube")
          .setLabel("YouTube Channel (optional)")
          .setStyle(TextInputStyle.Short)
          .setRequired(false);

      modal.addComponents(
        new ActionRowBuilder().addComponents(usernameInput),
        new ActionRowBuilder().addComponents(regionInput),
        new ActionRowBuilder().addComponents(youtubeInput)
      );

      return interaction.showModal(modal);

    }

    // =====================================================
    // ACCEPT
    // =====================================================

    if (interaction.customId.startsWith("accept_")) {

      if (
        !interaction.member.roles.cache.has(TESTER_ROLE_ID)
      ) {

        return interaction.reply({
          content: "❌ Tester only.",
          ephemeral: true
        });

      }

      const userId =
        interaction.customId.split("_")[1];

      await interaction.reply({
        content:
`✅ Tier test accepted for <@${userId}>`
      });

    }

    // =====================================================
    // DENY
    // =====================================================

    if (interaction.customId.startsWith("deny_")) {

      if (
        !interaction.member.roles.cache.has(TESTER_ROLE_ID)
      ) {

        return interaction.reply({
          content: "❌ Tester only.",
          ephemeral: true
        });

      }

      const userId =
        interaction.customId.split("_")[1];

      await interaction.reply({
        content:
`❌ Tier test denied for <@${userId}>`
      });

    }

    // =====================================================
    // CLOSE
    // =====================================================

    if (interaction.customId === "close_ticket") {

      if (
        !interaction.member.roles.cache.has(TESTER_ROLE_ID)
      ) {

        return interaction.reply({
          content: "❌ Tester only.",
          ephemeral: true
        });

      }

      await interaction.reply({
        content:
`🗑️ Closing ticket in 5 seconds...`
      });

      setTimeout(async () => {

        await interaction.channel
          .delete()
          .catch(() => {});

      }, 5000);

    }

  }

  // =====================================================
  // PROFILE MODAL
  // =====================================================

  if (interaction.isModalSubmit()) {

    if (interaction.customId === "profile_modal") {

      const username =
        interaction.fields.getTextInputValue("username");

      const region =
        interaction.fields.getTextInputValue("region");

      const youtube =
        interaction.fields.getTextInputValue("youtube") || "None";

      const profiles = loadProfiles();

      profiles[interaction.user.id] = {
        username,
        region,
        youtube
      };

      saveProfiles(profiles);

      return interaction.reply({
        content:
`✅ Profile registered successfully.`,
        ephemeral: true
      });

    }

  }

  // =====================================================
  // GAMEMODE SELECT
  // =====================================================

  if (interaction.isStringSelectMenu()) {

    if (interaction.customId === "gamemode_select") {

      const profiles = loadProfiles();

      const profile =
        profiles[interaction.user.id];

      if (!profile) {

        return interaction.reply({
          content:
`❌ Register your profile first.`,
          ephemeral: true
        });

      }

      const gamemode =
        interaction.values[0];

      // ROLE NAME

      const roleName =
        `waitlist-${gamemode}`;

      let role =
        interaction.guild.roles.cache.find(
          r => r.name.toLowerCase() === roleName
        );

      // CREATE ROLE IF NOT EXIST

      if (!role) {

        role =
          await interaction.guild.roles.create({
            name: roleName,
            color: "Red",
            reason: "Tier test waitlist role"
          });

      }

      // GIVE ROLE

      await interaction.member.roles.add(role);

      // CATEGORY

      let category =
        interaction.guild.channels.cache.find(
          c =>
            c.name === "tier-tests" &&
            c.type === ChannelType.GuildCategory
        );

      // CREATE CATEGORY

      if (!category) {

        category =
          await interaction.guild.channels.create({
            name: "tier-tests",
            type: ChannelType.GuildCategory
          });

      }

      // CREATE CHANNEL

      const channel =
        await interaction.guild.channels.create({

          name:
            `test-${interaction.user.username}`,

          type: ChannelType.GuildText,

          parent: category.id,

          permissionOverwrites: [

            {
              id: interaction.guild.id,
              deny: [
                PermissionsBitField.Flags.ViewChannel
              ]
            },

            {
              id: interaction.user.id,
              allow: [
                PermissionsBitField.Flags.ViewChannel,
                PermissionsBitField.Flags.SendMessages
              ]
            },

            {
              id: TESTER_ROLE_ID,
              allow: [
                PermissionsBitField.Flags.ViewChannel,
                PermissionsBitField.Flags.SendMessages
              ]
            }

          ]

        });

      // EMBED

      const embed =
        new EmbedBuilder()
          .setColor("#00ff99")
          .setTitle("📋 Tier Test Request")
          .addFields(
            {
              name: "👤 User",
              value: `${interaction.user}`,
              inline: false
            },
            {
              name: "🎮 Username",
              value: profile.username,
              inline: true
            },
            {
              name: "🌍 Region",
              value: profile.region,
              inline: true
            },
            {
              name: "⚔️ Gamemode",
              value: gamemode,
              inline: true
            },
            {
              name: "📺 YouTube",
              value: profile.youtube,
              inline: false
            }
          );

      // BUTTONS

      const row =
        new ActionRowBuilder()
          .addComponents(

            new ButtonBuilder()
              .setCustomId(`accept_${interaction.user.id}`)
              .setLabel("Accept")
              .setStyle(ButtonStyle.Success),

            new ButtonBuilder()
              .setCustomId(`deny_${interaction.user.id}`)
              .setLabel("Deny")
              .setStyle(ButtonStyle.Danger),

            new ButtonBuilder()
              .setCustomId("close_ticket")
              .setLabel("Close")
              .setStyle(ButtonStyle.Secondary)

          );

      await channel.send({
        content:
`<@&${TESTER_ROLE_ID}>`,
        embeds: [embed],
        components: [row]
      });

      return interaction.reply({
        content:
`✅ Added to ${roleName} waitlist.`,
        ephemeral: true
      });

    }

  }

});

// =========================
// LOGIN
// =========================

client.login(TOKEN);
