const {
  Client,
  GatewayIntentBits,
  Partials,
  REST,
  Routes,
  SlashCommandBuilder,
  PermissionFlagsBits,
  EmbedBuilder,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  StringSelectMenuBuilder,
  ModalBuilder,
  TextInputBuilder,
  TextInputStyle,
  ChannelType,
  PermissionsBitField
} = require("discord.js");

const fs = require("fs");

const TOKEN = "MTUwMTIxMTM1MDQ2NDk5MTM2Mw.GeqaLU.QFIcKcPRgvIoz68qsW4ddarEm6VoPPmx93Zmio";
const CLIENT_ID = "1501211350464991363";
const GUILD_ID = "1496021582617776128";

const REQUEST_CHANNEL_ID = "1501860819611422801";
const TESTER_ROLE_ID = "1501510241928609863";
const CO_OWNER_ROLE_ID = "1498188043016999012";

const TEST_CATEGORY_ID = "1501898502546919576"; // tier-tests category id

const PROFILE_FILE = "./profiles.json";
const QUEUE_FILE = "./queues.json";

if (!fs.existsSync(PROFILE_FILE)) {
  fs.writeFileSync(PROFILE_FILE, "{}");
}

if (!fs.existsSync(QUEUE_FILE)) {
  fs.writeFileSync(QUEUE_FILE, "{}");
}

function loadProfiles() {
  return JSON.parse(fs.readFileSync(PROFILE_FILE));
}

function saveProfiles(data) {
  fs.writeFileSync(PROFILE_FILE, JSON.stringify(data, null, 2));
}

function loadQueues() {
  return JSON.parse(fs.readFileSync(QUEUE_FILE));
}

function saveQueues(data) {
  fs.writeFileSync(QUEUE_FILE, JSON.stringify(data, null, 2));
}

const GAMEMODES = {
  crystal: {
    role: "1501872130953052331",
    waitlistRole: "1501875818224423093",
    cooldownRole: "1501882727702728734"
  },

  nethpot: {
    role: "1501876278536573108",
    waitlistRole: "1501875903846682634",
    cooldownRole: "1501883072654737408"
  },

  smp: {
    role: "1501876369477472439",
    waitlistRole: "1501876179043483648",
    cooldownRole: "1501882937153421332"
  },

  sword: {
    role: "1501876660272631889",
    waitlistRole: "1501876088605773934",
    cooldownRole: "1501883230259773551"
  },

  axe: {
    role: "1501876832440422564",
    waitlistRole: "1501875962655146014",
    cooldownRole: "1501883315223924846"
  },

  mace: {
    role: "1501876948975095852",
    waitlistRole: "1501876037443911800",
    cooldownRole: "1501882427046629566"
  },

  spearmace: {
    role: "1501877128155631646",
    waitlistRole: "1501878748285239346",
    cooldownRole: "1501883162912096326"
  }
};

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMembers
  ],
  partials: [Partials.Channel]
});

const commands = [
  new SlashCommandBuilder()
    .setName("panel")
    .setDescription("Send tier test panel"),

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
          { name: "Nethpot", value: "nethpot" },
          { name: "SMP", value: "smp" },
          { name: "Sword", value: "sword" },
          { name: "Axe", value: "axe" },
          { name: "Mace", value: "mace" },
          { name: "SpearMace", value: "spearmace" }
        )
    ),

  new SlashCommandBuilder()
    .setName("test")
    .setDescription("Start test")
    .addStringOption(option =>
      option
        .setName("gamemode")
        .setDescription("Gamemode")
        .setRequired(true)
        .addChoices(
          { name: "Crystal", value: "crystal" },
          { name: "Nethpot", value: "nethpot" },
          { name: "SMP", value: "smp" },
          { name: "Sword", value: "sword" },
          { name: "Axe", value: "axe" },
          { name: "Mace", value: "mace" },
          { name: "SpearMace", value: "spearmace" }
        )
    ),

  new SlashCommandBuilder()
    .setName("testdone")
    .setDescription("Finish test")
];

client.once("ready", async () => {
  console.log(`${client.user.tag} is online.`);

  const rest = new REST({ version: "10" }).setToken(TOKEN);

  await rest.put(
    Routes.applicationGuildCommands(CLIENT_ID, GUILD_ID),
    {
      body: commands
    }
  );

  console.log("Slash commands registered.");

  const channel = await client.channels.fetch(REQUEST_CHANNEL_ID);

  const messages = await channel.messages.fetch({ limit: 10 });

  const exists = messages.find(
    m =>
      m.author.id === client.user.id &&
      m.embeds.length > 0 &&
      m.embeds[0].title?.includes("Evaluation Testing")
  );

  if (exists) return;

  const embed = new EmbedBuilder()
    .setColor("Red")
    .setTitle("📜 Evaluation Testing Waitlist & Roles")
    .setDescription(
`**Step 1: Register Your Profile**
Click the \`Register / Update Profile\` button to set your in-game details.

**Step 2: Get a Waitlist Role**
After registering, select any gamemode below to get the corresponding waitlist role.

Each role has a **5-day cooldown**

• **Region:** The server region you wish to test on.

• **Username:** The name of the account you will be testing on.

🔨 Failure to provide authentic information will result in a denied test.`
    );

  const registerButton = new ButtonBuilder()
    .setCustomId("register")
    .setLabel("Register / Update Profile")
    .setStyle(ButtonStyle.Success);

  const menu = new StringSelectMenuBuilder()
    .setCustomId("gamemode_select")
    .setPlaceholder("Select a gamemode")
    .addOptions([
      { label: "Crystal", value: "crystal" },
      { label: "Nethpot", value: "nethpot" },
      { label: "SMP", value: "smp" },
      { label: "Sword", value: "sword" },
      { label: "Axe", value: "axe" },
      { label: "Mace", value: "mace" },
      { label: "SpearMace", value: "spearmace" }
    ]);

  await channel.send({
    embeds: [embed],
    components: [
      new ActionRowBuilder().addComponents(registerButton),
      new ActionRowBuilder().addComponents(menu)
    ]
  });
});

client.on("interactionCreate", async interaction => {

  try {

    if (interaction.isButton()) {

      if (interaction.customId === "register") {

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

        const youtube = new TextInputBuilder()
          .setCustomId("youtube")
          .setLabel("YouTube")
          .setStyle(TextInputStyle.Short)
          .setRequired(false);

        modal.addComponents(
          new ActionRowBuilder().addComponents(username),
          new ActionRowBuilder().addComponents(region),
          new ActionRowBuilder().addComponents(youtube)
        );

        await interaction.showModal(modal);
      }
    }

    else if (interaction.isModalSubmit()) {

      if (interaction.customId === "register_modal") {

        const profiles = loadProfiles();

        profiles[interaction.user.id] = {
          username: interaction.fields.getTextInputValue("mc_username"),
          region: interaction.fields.getTextInputValue("region"),
          youtube:
            interaction.fields.getTextInputValue("youtube") || "None"
        };

        saveProfiles(profiles);

        await interaction.reply({
          content: "✅ Profile saved permanently",
          ephemeral: true
        });
      }
    }

    else if (interaction.isStringSelectMenu()) {

      if (interaction.customId === "gamemode_select") {

        const gamemode = interaction.values[0];

        const profiles = loadProfiles();

        if (!profiles[interaction.user.id]) {
          return interaction.reply({
            content: "❌ Register your profile first.",
            ephemeral: true
          });
        }

        const member = interaction.member;

        const cooldownRole =
          GAMEMODES[gamemode].cooldownRole;

        if (member.roles.cache.has(cooldownRole)) {
          return interaction.reply({
            content:
              "❌ You are on cooldown for this gamemode.",
            ephemeral: true
          });
        }

        await member.roles.add(
          GAMEMODES[gamemode].waitlistRole
        );

        const queues = loadQueues();

        if (!queues[gamemode]) queues[gamemode] = [];

        if (!queues[gamemode].includes(interaction.user.id)) {
          queues[gamemode].push(interaction.user.id);
        }

        saveQueues(queues);

        await interaction.reply({
          content:
            `✅ Added to ${gamemode} waitlist queue.`,
          ephemeral: true
        });
      }
    }

    else if (interaction.isChatInputCommand()) {

      if (interaction.commandName === "panel") {

        if (
          !interaction.member.roles.cache.has(
            CO_OWNER_ROLE_ID
          )
        ) {
          return interaction.reply({
            content: "❌ No permission",
            ephemeral: true
          });
        }

        await interaction.reply({
          content: "✅ Panel already automatic.",
          ephemeral: true
        });
      }

      else if (interaction.commandName === "openqueue") {

        await interaction.deferReply({ ephemeral: true });

        const gamemode =
          interaction.options.getString("gamemode");

        const queues = loadQueues();

        const users = queues[gamemode] || [];

        let text = "";

        if (users.length === 0) {
          text = "No users in queue.";
        } else {
          users.forEach((id, index) => {
            text += `${index + 1}. <@${id}>\n`;
          });
        }

        const embed = new EmbedBuilder()
          .setColor("Green")
          .setTitle(`${gamemode} Queue`)
          .setDescription(text);

        await interaction.channel.send({
          embeds: [embed]
        });

        await interaction.editReply({
          content: "✅ Queue opened."
        });
      }

      else if (interaction.commandName === "test") {

        if (
          !interaction.member.roles.cache.has(
            TESTER_ROLE_ID
          )
        ) {
          return interaction.reply({
            content: "❌ Tester only",
            ephemeral: true
          });
        }

        const gamemode =
          interaction.options.getString("gamemode");

        const queues = loadQueues();

        if (
          !queues[gamemode] ||
          queues[gamemode].length === 0
        ) {
          return interaction.reply({
            content: "❌ Queue empty",
            ephemeral: true
          });
        }

        const userId = queues[gamemode][0];

        const user = await client.users.fetch(userId);

        const channel =
          await interaction.guild.channels.create({
            name: `test-${user.username}`,
            type: ChannelType.GuildText,
            parent: TEST_CATEGORY_ID,
            permissionOverwrites: [
              {
                id: interaction.guild.roles.everyone,
                deny: [
                  PermissionsBitField.Flags.ViewChannel
                ]
              },
              {
                id: userId,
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

        const profiles = loadProfiles();

        const profile = profiles[userId];

        const embed = new EmbedBuilder()
          .setColor("Green")
          .setTitle("📋 Tier Test Request")
          .setDescription(
`👤 User
<@${userId}>

🎮 Username
${profile.username}

🌍 Region
${profile.region}

⚔️ Gamemode
${gamemode}

📺 YouTube
${profile.youtube}`
          );

        await channel.send({
          content: `<@&${TESTER_ROLE_ID}>`,
          embeds: [embed]
        });

        queues[gamemode].shift();

        saveQueues(queues);

        await interaction.reply({
          content: `✅ Test channel created: ${channel}`,
          ephemeral: true
        });
      }

      else if (interaction.commandName === "testdone") {

        const channel = interaction.channel;

        const username = channel.name.replace("test-", "");

        const guildMembers =
          await interaction.guild.members.fetch();

        const member = guildMembers.find(
          m => m.user.username === username
        );

        if (!member) {
          return interaction.reply({
            content: "❌ User not found",
            ephemeral: true
          });
        }

        for (const gamemode in GAMEMODES) {

          if (
            member.roles.cache.has(
              GAMEMODES[gamemode].waitlistRole
            )
          ) {

            await member.roles.remove(
              GAMEMODES[gamemode].waitlistRole
            );

            await member.roles.add(
              GAMEMODES[gamemode].cooldownRole
            );
          }
        }

        await interaction.reply({
          content:
            "✅ User got cooldown role. Channel deleting in 5 seconds."
        });

        setTimeout(async () => {
          await channel.delete().catch(() => {});
        }, 5000);
      }
    }

  } catch (err) {

    console.log(err);

    if (!interaction.replied) {
      interaction.reply({
        content: "❌ Error",
        ephemeral: true
      }).catch(() => {});
    }
  }
});

client.login(TOKEN);
