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
  SlashCommandBuilder,
  REST,
  Routes,
  Events
} = require("discord.js");

const fs = require("fs");

// ======================================================
// CONFIG
// ======================================================

const TOKEN = "MTUwMTIxMTM1MDQ2NDk5MTM2Mw.GeqaLU.QFIcKcPRgvIoz68qsW4ddarEm6VoPPmx93Zmio"; // BOT TOKEN
const CLIENT_ID = "1501211350464991363"; // APPLICATION ID

// CO OWNER ROLE
const CO_OWNER_ROLE_ID = "1498188043016999012";

// TESTER ROLE
const TESTER_ROLE_ID = "1501510241928609863";

// REQUEST CHANNEL
const REQUEST_CHANNEL_ID = "1501860819611422801";

// ======================================================
// CLIENT
// ======================================================

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMembers,
    GatewayIntentBits.GuildMessages
  ]
});

// ======================================================
// DATABASE FILES
// ======================================================

const PROFILE_FILE = "./profiles.json";
const QUEUE_FILE = "./queues.json";
const COOLDOWN_FILE = "./cooldowns.json";
const ACTIVE_TESTS_FILE = "./activeTests.json";

// ======================================================
// CREATE FILES
// ======================================================

function ensureFile(file, defaultData) {

  if (!fs.existsSync(file)) {

    fs.writeFileSync(
      file,
      JSON.stringify(defaultData, null, 2)
    );

  }

}

ensureFile(PROFILE_FILE, {});
ensureFile(QUEUE_FILE, {});
ensureFile(COOLDOWN_FILE, {});
ensureFile(ACTIVE_TESTS_FILE, {});

// ======================================================
// HELPERS
// ======================================================

function readJSON(file) {

  return JSON.parse(
    fs.readFileSync(file)
  );

}

function writeJSON(file, data) {

  fs.writeFileSync(
    file,
    JSON.stringify(data, null, 2)
  );

}

// ======================================================
// READY
// ======================================================

client.once(Events.ClientReady, async () => {

  console.log(`${client.user.tag} is online.`);

  try {

    const commands = [

      new SlashCommandBuilder()
        .setName("panel")
        .setDescription("Send tier test panel"),

      new SlashCommandBuilder()
        .setName("test")
        .setDescription("Take next user from queue")
        .addStringOption(option =>
          option
            .setName("gamemode")
            .setDescription("Gamemode")
            .setRequired(true)
            .addChoices(
              { name: "Crystal", value: "crystal" },
              { name: "Sword", value: "sword" },
              { name: "SMP", value: "smp" },
              { name: "Netherite", value: "netherite" },
              { name: "Axe", value: "axe" }
            )
        ),

      new SlashCommandBuilder()
        .setName("testdone")
        .setDescription("Finish a test"),

      new SlashCommandBuilder()
        .setName("openqueue")
        .setDescription("Open queue")
        .addStringOption(option =>
          option
            .setName("gamemode")
            .setDescription("Gamemode")
            .setRequired(true)
            .addChoices(
              { name: "Crystal", value: "crystal" },
              { name: "Sword", value: "sword" },
              { name: "SMP", value: "smp" },
              { name: "Netherite", value: "netherite" },
              { name: "Axe", value: "axe" }
            )
        )

    ].map(cmd => cmd.toJSON());

    const rest =
      new REST({ version: "10" })
        .setToken(TOKEN);

    await rest.put(
      Routes.applicationCommands(CLIENT_ID),
      { body: commands }
    );

    console.log("Commands registered.");

  } catch (err) {

    console.log(err);

  }

});

// ======================================================
// INTERACTIONS
// ======================================================

client.on(Events.InteractionCreate, async interaction => {

  // ======================================================
  // /PANEL
  // ======================================================

  if (
    interaction.isChatInputCommand() &&
    interaction.commandName === "panel"
  ) {

    if (
      !interaction.member.roles.cache.has(CO_OWNER_ROLE_ID)
    ) {

      return interaction.reply({
        content: "❌ Co-owner only.",
        ephemeral: true
      });

    }

    if (
      interaction.channel.id !== REQUEST_CHANNEL_ID
    ) {

      return interaction.reply({
        content:
          "❌ Use this command in request-a-test channel.",
        ephemeral: true
      });

    }

    const embed =
      new EmbedBuilder()
        .setColor("#ff0000")
        .setTitle("📜 Evaluation Testing Waitlist & Roles")
        .setDescription(
`## Step 1: Register Your Profile

Click the button below to register/update your profile.

## Step 2: Select Gamemode

Choose your gamemode to join the queue automatically.

⚠️ Queue cooldown applies after testing.`
        );

    const row1 =
      new ActionRowBuilder()
        .addComponents(

          new ButtonBuilder()
            .setCustomId("register_profile")
            .setLabel("Register / Update Profile")
            .setStyle(ButtonStyle.Success)

        );

    const row2 =
      new ActionRowBuilder()
        .addComponents(

          new StringSelectMenuBuilder()
            .setCustomId("gamemode_select")
            .setPlaceholder("Select Gamemode")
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

  // ======================================================
  // REGISTER BUTTON
  // ======================================================

  if (
    interaction.isButton() &&
    interaction.customId === "register_profile"
  ) {

    const modal =
      new ModalBuilder()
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

    modal.addComponents(
      new ActionRowBuilder()
        .addComponents(usernameInput),

      new ActionRowBuilder()
        .addComponents(regionInput)
    );

    return interaction.showModal(modal);

  }

  // ======================================================
  // PROFILE MODAL
  // ======================================================

  if (
    interaction.isModalSubmit() &&
    interaction.customId === "profile_modal"
  ) {

    const username =
      interaction.fields.getTextInputValue("username");

    const region =
      interaction.fields.getTextInputValue("region");

    const profiles =
      readJSON(PROFILE_FILE);

    profiles[interaction.user.id] = {
      username,
      region
    };

    writeJSON(PROFILE_FILE, profiles);

    return interaction.reply({
      content:
`✅ Profile saved permanently.

Now select a gamemode.`,
      ephemeral: true
    });

  }

  // ======================================================
  // GAMEMODE SELECT
  // ======================================================

  if (
    interaction.isStringSelectMenu() &&
    interaction.customId === "gamemode_select"
  ) {

    const profiles =
      readJSON(PROFILE_FILE);

    if (
      !profiles[interaction.user.id]
    ) {

      return interaction.reply({
        content:
`❌ Register profile first.`,
        ephemeral: true
      });

    }

    const gamemode =
      interaction.values[0];

    const cooldowns =
      readJSON(COOLDOWN_FILE);

    // COOLDOWN CHECK

    if (
      cooldowns[interaction.user.id] &&
      cooldowns[interaction.user.id][gamemode]
    ) {

      return interaction.reply({
        content:
`❌ You are on cooldown for ${gamemode}.`,
        ephemeral: true
      });

    }

    // WAITLIST ROLE

    const waitlistRoleName =
      `waitlist-${gamemode}`;

    let waitlistRole =
      interaction.guild.roles.cache.find(
        r =>
          r.name.toLowerCase() ===
          waitlistRoleName
      );

    if (!waitlistRole) {

      waitlistRole =
        await interaction.guild.roles.create({
          name: waitlistRoleName,
          color: "Red"
        });

    }

    // REMOVE OLD WAITLIST ROLES

    interaction.member.roles.cache.forEach(
      role => {

        if (
          role.name.startsWith("waitlist-")
        ) {

          interaction.member.roles
            .remove(role)
            .catch(() => {});

        }

      }
    );

    // GIVE ROLE

    await interaction.member.roles.add(
      waitlistRole
    );

    // QUEUE SAVE

    const queues =
      readJSON(QUEUE_FILE);

    if (!queues[gamemode]) {

      queues[gamemode] = [];

    }

    // PREVENT DUPLICATE

    if (
      queues[gamemode].includes(
        interaction.user.id
      )
    ) {

      return interaction.reply({
        content:
`❌ Already in queue.`,
        ephemeral: true
      });

    }

    queues[gamemode].push(
      interaction.user.id
    );

    writeJSON(QUEUE_FILE, queues);

    return interaction.reply({
      content:
`✅ Added to ${gamemode} queue.

Queue Position:
#${queues[gamemode].length}`,
      ephemeral: true
    });

  }

  // ======================================================
  // /TEST
  // ======================================================

  if (
    interaction.isChatInputCommand() &&
    interaction.commandName === "test"
  ) {

    if (
      !interaction.member.roles.cache.has(TESTER_ROLE_ID)
    ) {

      return interaction.reply({
        content:
          "❌ Tester only.",
        ephemeral: true
      });

    }

    const gamemode =
      interaction.options.getString("gamemode");

    const queues =
      readJSON(QUEUE_FILE);

    if (
      !queues[gamemode] ||
      queues[gamemode].length === 0
    ) {

      return interaction.reply({
        content:
`❌ No users in ${gamemode} queue.`,
        ephemeral: true
      });

    }

    const userId =
      queues[gamemode].shift();

    writeJSON(QUEUE_FILE, queues);

    const member =
      await interaction.guild.members
        .fetch(userId)
        .catch(() => null);

    if (!member) {

      return interaction.reply({
        content:
          "❌ User not found.",
        ephemeral: true
      });

    }

    // CATEGORY

    let category =
      interaction.guild.channels.cache.find(
        c =>
          c.name === "active-tests" &&
          c.type === ChannelType.GuildCategory
      );

    if (!category) {

      category =
        await interaction.guild.channels.create({
          name: "active-tests",
          type: ChannelType.GuildCategory
        });

    }

    // CREATE CHANNEL

    const channel =
      await interaction.guild.channels.create({

        name:
          `test-${member.user.username}`,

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
            id: member.id,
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

    const activeTests =
      readJSON(ACTIVE_TESTS_FILE);

    activeTests[channel.id] = {
      userId: member.id,
      gamemode
    };

    writeJSON(
      ACTIVE_TESTS_FILE,
      activeTests
    );

    await channel.send({
      content:
`${member} <@&${TESTER_ROLE_ID}>`,
      embeds: [

        new EmbedBuilder()
          .setColor("Green")
          .setTitle("⚔️ Tier Test Started")
          .setDescription(
`Gamemode: ${gamemode}`
          )

      ]
    });

    return interaction.reply({
      content:
`✅ Started test for ${member}`,
      ephemeral: true
    });

  }

  // ======================================================
  // /TESTDONE
  // ======================================================

  if (
    interaction.isChatInputCommand() &&
    interaction.commandName === "testdone"
  ) {

    if (
      !interaction.member.roles.cache.has(TESTER_ROLE_ID)
    ) {

      return interaction.reply({
        content:
          "❌ Tester only.",
        ephemeral: true
      });

    }

    const activeTests =
      readJSON(ACTIVE_TESTS_FILE);

    const data =
      activeTests[interaction.channel.id];

    if (!data) {

      return interaction.reply({
        content:
          "❌ This is not a test channel.",
        ephemeral: true
      });

    }

    const member =
      await interaction.guild.members
        .fetch(data.userId)
        .catch(() => null);

    if (!member) {

      return interaction.reply({
        content:
          "❌ User not found.",
        ephemeral: true
      });

    }

    // REMOVE WAITLIST ROLE

    member.roles.cache.forEach(role => {

      if (
        role.name.startsWith("waitlist-")
      ) {

        member.roles
          .remove(role)
          .catch(() => {});

      }

    });

    // COOLDOWN ROLE

    const cooldownRoleName =
      `cooldown-${data.gamemode}`;

    let cooldownRole =
      interaction.guild.roles.cache.find(
        r =>
          r.name.toLowerCase() ===
          cooldownRoleName
      );

    if (!cooldownRole) {

      cooldownRole =
        await interaction.guild.roles.create({
          name: cooldownRoleName,
          color: "Blue"
        });

    }

    await member.roles.add(
      cooldownRole
    );

    // SAVE COOLDOWN

    const cooldowns =
      readJSON(COOLDOWN_FILE);

    if (!cooldowns[member.id]) {

      cooldowns[member.id] = {};

    }

    cooldowns[member.id][data.gamemode] = true;

    writeJSON(
      COOLDOWN_FILE,
      cooldowns
    );

    delete activeTests[
      interaction.channel.id
    ];

    writeJSON(
      ACTIVE_TESTS_FILE,
      activeTests
    );

    await interaction.reply({
      content:
`✅ Test completed for ${member}

Cooldown role added.`,
    });

    // DELETE CHANNEL

    setTimeout(async () => {

      await interaction.channel
        .delete()
        .catch(() => {});

    }, 5000);

  }

  // ======================================================
  // /OPENQUEUE
  // ======================================================

  if (
    interaction.isChatInputCommand() &&
    interaction.commandName === "openqueue"
  ) {

    if (
      !interaction.member.roles.cache.has(TESTER_ROLE_ID)
    ) {

      return interaction.reply({
        content:
          "❌ Tester only.",
        ephemeral: true
      });

    }

    const gamemode =
      interaction.options.getString("gamemode");

    const queues =
      readJSON(QUEUE_FILE);

    const amount =
      queues[gamemode]
        ? queues[gamemode].length
        : 0;

    return interaction.reply({

      embeds: [

        new EmbedBuilder()
          .setColor("Green")
          .setTitle("🟢 Queue Opened")
          .setDescription(
`Gamemode:
${gamemode}

Users Waiting:
${amount}`
          )

      ]

    });

  }

});

// ======================================================
// LOGIN
// ======================================================

client.login(TOKEN);
