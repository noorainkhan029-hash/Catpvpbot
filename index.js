// index.js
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
  REST,
  Routes,
  SlashCommandBuilder,
  Events
} = require("discord.js");

const fs = require("fs");

// ================= BOT CONFIG =================

const TOKEN = "MTUwMTIxMTM1MDQ2NDk5MTM2Mw.GeqaLU.QFIcKcPRgvIoz68qsW4ddarEm6VoPPmx93Zmio";
const CLIENT_ID = "1501211350464991363";

const REQUEST_CHANNEL_ID = "1501860819611422801";
const TESTER_ROLE_ID = "1501510241928609863";
const CO_OWNER_ROLE_ID = "1498188043016999012";

// ================= GAMEMODES =================

const GAMEMODES = {
  crystal: {
    waitlistRole: "PUT_CRYSTAL_WAITLIST_ROLE_ID",
    cooldownRole: "PUT_CRYSTAL_COOLDOWN_ROLE_ID",
    queueChannel: "PUT_CRYSTAL_QUEUE_CHANNEL_ID"
  },

  sword: {
    waitlistRole: "PUT_SWORD_WAITLIST_ROLE_ID",
    cooldownRole: "PUT_SWORD_COOLDOWN_ROLE_ID",
    queueChannel: "PUT_SWORD_QUEUE_CHANNEL_ID"
  },

  axe: {
    waitlistRole: "PUT_AXE_WAITLIST_ROLE_ID",
    cooldownRole: "PUT_AXE_COOLDOWN_ROLE_ID",
    queueChannel: "PUT_AXE_QUEUE_CHANNEL_ID"
  },

  nethpot: {
    waitlistRole: "PUT_NETHPOT_WAITLIST_ROLE_ID",
    cooldownRole: "PUT_NETHPOT_COOLDOWN_ROLE_ID",
    queueChannel: "PUT_NETHPOT_QUEUE_CHANNEL_ID"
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

// ================= CLIENT =================

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMembers
  ]
});

// ================= SLASH COMMANDS =================

const commands = [

new SlashCommandBuilder()
.setName("panel")
.setDescription("Send tier test panel"),

new SlashCommandBuilder()
.setName("test")
.setDescription("Start tier test")
.addStringOption(option =>
  option
    .setName("gamemode")
    .setDescription("Gamemode")
    .setRequired(true)
    .addChoices(
      { name: "crystal", value: "crystal" },
      { name: "sword", value: "sword" },
      { name: "axe", value: "axe" },
      { name: "nethpot", value: "nethpot" }
    )
),

new SlashCommandBuilder()
.setName("testdone")
.setDescription("Finish tier test")
.addUserOption(option =>
  option
    .setName("user")
    .setDescription("User")
    .setRequired(true)
)
.addStringOption(option =>
  option
    .setName("gamemode")
    .setDescription("Gamemode")
    .setRequired(true)
    .addChoices(
      { name: "crystal", value: "crystal" },
      { name: "sword", value: "sword" },
      { name: "axe", value: "axe" },
      { name: "nethpot", value: "nethpot" }
    )
),

new SlashCommandBuilder()
.setName("openqueue")
.setDescription("Open all queues"),

new SlashCommandBuilder()
.setName("close")
.setDescription("Close current test channel")

].map(command => command.toJSON());

// ================= READY =================

client.once("ready", async () => {

  console.log(`${client.user.tag} online`);

  const rest = new REST({ version: "10" }).setToken(TOKEN);

  try {

    await rest.put(
      Routes.applicationCommands(CLIENT_ID),
      { body: commands }
    );

    console.log("✅ Slash commands registered.");

  } catch (err) {
    console.log(err);
  }

  // ================= AUTO PANEL =================

  const channel =
    await client.channels.fetch(REQUEST_CHANNEL_ID);

  const messages =
    await channel.messages.fetch({ limit: 20 });

  const already =
    messages.find(
      m =>
        m.author.id === client.user.id &&
        m.embeds.length > 0 &&
        m.embeds[0].title ===
        "📜 Evaluation Testing Waitlist & Roles"
    );

  if (already) return;

  await sendPanel(channel);
});

// ================= PANEL FUNCTION =================

async function sendPanel(channel) {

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

  const buttonRow = new ActionRowBuilder()
    .addComponents(
      new ButtonBuilder()
        .setCustomId("register")
        .setLabel("Register / Update Profile")
        .setStyle(ButtonStyle.Success)
    );

  const menuRow = new ActionRowBuilder()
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
    components: [buttonRow, menuRow]
  });
}

// ================= UPDATE QUEUE =================

async function updateQueue(guild, gamemode) {

  const queueData = loadQueues();

  const channel =
    await guild.channels.fetch(
      GAMEMODES[gamemode].queueChannel
    );

  let text = "";

  if (queueData[gamemode].length === 0) {
    text = "No players in queue.";
  } else {

    for (let i = 0; i < queueData[gamemode].length; i++) {

      text += `${i + 1}. <@${queueData[gamemode][i]}>\n`;
    }
  }

  const embed = new EmbedBuilder()
    .setColor("#00ff88")
    .setTitle(`${gamemode.toUpperCase()} Queue`)
    .setDescription(
`The queue is now open and updates in real-time.

📋 Queue

${text}`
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
      components: [row]
    });

  } else {

    await channel.send({
      embeds: [embed],
      components: [row]
    });
  }
}

// ================= INTERACTIONS =================

client.on(Events.InteractionCreate, async interaction => {

  // ================= SLASH =================

  if (interaction.isChatInputCommand()) {

    // ================= /panel =================

    if (interaction.commandName === "panel") {

      if (
        !interaction.member.roles.cache.has(
          CO_OWNER_ROLE_ID
        )
      ) {
        return interaction.reply({
          content: "❌ Co-owner only.",
          ephemeral: true
        });
      }

      await sendPanel(interaction.channel);

      return interaction.reply({
        content: "✅ Panel sent.",
        ephemeral: true
      });
    }

    // ================= /openqueue =================

    if (interaction.commandName === "openqueue") {

      for (const gamemode in GAMEMODES) {

        await updateQueue(
          interaction.guild,
          gamemode
        );
      }

      return interaction.reply({
        content: "✅ Queues opened.",
        ephemeral: true
      });
    }

    // ================= /test =================

    if (interaction.commandName === "test") {

      if (
        !interaction.member.roles.cache.has(
          TESTER_ROLE_ID
        )
      ) {
        return interaction.reply({
          content: "❌ Tester role required.",
          ephemeral: true
        });
      }

      const gamemode =
        interaction.options.getString("gamemode");

      const queues = loadQueues();

      const firstUser =
        queues[gamemode][0];

      if (!firstUser) {
        return interaction.reply({
          content: "❌ Queue empty.",
          ephemeral: true
        });
      }

      queues[gamemode].shift();

      saveQueues(queues);

      await updateQueue(
        interaction.guild,
        gamemode
      );

      const profiles = loadProfiles();

      const profile =
        profiles[firstUser];

      const category =
        interaction.guild.channels.cache.find(
          c =>
            c.name === "tier-tests" &&
            c.type === ChannelType.GuildCategory
        );

      const testChannel =
        await interaction.guild.channels.create({
          name: `test-${profile.username}`,
          type: ChannelType.GuildText,
          parent: category.id
        });

      const embed = new EmbedBuilder()
        .setColor("#00ffaa")
        .setTitle("📋 Tier Test Request")
        .setDescription(
`👤 User
<@${firstUser}>

🎮 Username
${profile.username}

🌍 Region
${profile.region}

⚔ Gamemode
${gamemode}

📺 YouTube
${profile.youtube}`
        );

      const row =
        new ActionRowBuilder()
          .addComponents(

            new ButtonBuilder()
              .setCustomId("accept")
              .setLabel("Accept")
              .setStyle(ButtonStyle.Success),

            new ButtonBuilder()
              .setCustomId(`deny_${firstUser}_${gamemode}`)
              .setLabel("Deny")
              .setStyle(ButtonStyle.Danger),

            new ButtonBuilder()
              .setCustomId("close")
              .setLabel("Close")
              .setStyle(ButtonStyle.Secondary)
          );

      await testChannel.send({
        content: `<@&${TESTER_ROLE_ID}>`,
        embeds: [embed],
        components: [row]
      });

      return interaction.reply({
        content: `✅ Created ${testChannel}`,
        ephemeral: true
      });
    }

    // ================= /testdone =================

    if (interaction.commandName === "testdone") {

      if (
        !interaction.member.roles.cache.has(
          TESTER_ROLE_ID
        )
      ) {
        return interaction.reply({
          content: "❌ Tester only.",
          ephemeral: true
        });
      }

      const user =
        interaction.options.getUser("user");

      const gamemode =
        interaction.options.getString("gamemode");

      const member =
        await interaction.guild.members.fetch(
          user.id
        );

      await member.roles.remove(
        GAMEMODES[gamemode].waitlistRole
      );

      await member.roles.add(
        GAMEMODES[gamemode].cooldownRole
      );

      return interaction.reply({
        content: "✅ Cooldown role added.",
        ephemeral: true
      });
    }

    // ================= /close =================

    if (interaction.commandName === "close") {

      await interaction.reply({
        content: "🗑 Closing...",
        ephemeral: true
      });

      setTimeout(() => {
        interaction.channel.delete().catch(() => {});
      }, 3000);
    }
  }

  // ================= BUTTONS =================

  if (interaction.isButton()) {

    // ================= REGISTER =================

    if (interaction.customId === "register") {

      const modal = new ModalBuilder()
        .setCustomId("register_modal")
        .setTitle("Register Profile");

      const username =
        new TextInputBuilder()
          .setCustomId("username")
          .setLabel("Minecraft Username")
          .setStyle(TextInputStyle.Short)
          .setRequired(true);

      const region =
        new TextInputBuilder()
          .setCustomId("region")
          .setLabel("Region")
          .setStyle(TextInputStyle.Short)
          .setRequired(true);

      const youtube =
        new TextInputBuilder()
          .setCustomId("youtube")
          .setLabel("YouTube")
          .setStyle(TextInputStyle.Short)
          .setRequired(false);

      modal.addComponents(
        new ActionRowBuilder().addComponents(username),
        new ActionRowBuilder().addComponents(region),
        new ActionRowBuilder().addComponents(youtube)
      );

      return interaction.showModal(modal);
    }

    // ================= JOIN =================

    if (interaction.customId.startsWith("join_")) {

      const gamemode =
        interaction.customId.split("_")[1];

      const queues = loadQueues();

      if (
        queues[gamemode].includes(
          interaction.user.id
        )
      ) {
        return interaction.reply({
          content: "❌ Already in queue.",
          ephemeral: true
        });
      }

      queues[gamemode].push(
        interaction.user.id
      );

      saveQueues(queues);

      await updateQueue(
        interaction.guild,
        gamemode
      );

      return interaction.reply({
        content: "✅ Joined queue.",
        ephemeral: true
      });
    }

    // ================= LEAVE =================

    if (interaction.customId.startsWith("leave_")) {

      const gamemode =
        interaction.customId.split("_")[1];

      const queues = loadQueues();

      queues[gamemode] =
        queues[gamemode].filter(
          x => x !== interaction.user.id
        );

      saveQueues(queues);

      await updateQueue(
        interaction.guild,
        gamemode
      );

      return interaction.reply({
        content: "✅ Left queue.",
        ephemeral: true
      });
    }

    // ================= DENY =================

    if (
      interaction.customId.startsWith("deny_")
    ) {

      const split =
        interaction.customId.split("_");

      const userId = split[1];
      const gamemode = split[2];

      const member =
        await interaction.guild.members.fetch(
          userId
        );

      await member.roles.remove(
        GAMEMODES[gamemode].waitlistRole
      );

      await member.roles.add(
        GAMEMODES[gamemode].cooldownRole
      );

      return interaction.reply({
        content: "❌ User denied.",
        ephemeral: true
      });
    }

    // ================= CLOSE BUTTON =================

    if (interaction.customId === "close") {

      await interaction.reply({
        content: "🗑 Closing...",
        ephemeral: true
      });

      setTimeout(() => {
        interaction.channel.delete().catch(() => {});
      }, 3000);
    }
  }

  // ================= MODAL =================

  if (interaction.isModalSubmit()) {

    if (
      interaction.customId === "register_modal"
    ) {

      const profiles = loadProfiles();

      profiles[interaction.user.id] = {

        username:
          interaction.fields.getTextInputValue(
            "username"
          ),

        region:
          interaction.fields.getTextInputValue(
            "region"
          ),

        youtube:
          interaction.fields.getTextInputValue(
            "youtube"
          ) || "None"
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

    if (
      interaction.customId === "gamemode_select"
    ) {

      const gamemode =
        interaction.values[0];

      const profiles = loadProfiles();

      if (
        !profiles[interaction.user.id]
      ) {
        return interaction.reply({
          content: "❌ Register first.",
          ephemeral: true
        });
      }

      const member =
        await interaction.guild.members.fetch(
          interaction.user.id
        );

      if (
        member.roles.cache.has(
          GAMEMODES[gamemode].cooldownRole
        )
      ) {
        return interaction.reply({
          content: "❌ Cooldown active.",
          ephemeral: true
        });
      }

      await member.roles.add(
        GAMEMODES[gamemode].waitlistRole
      );

      const queues = loadQueues();

      if (
        !queues[gamemode].includes(
          interaction.user.id
        )
      ) {
        queues[gamemode].push(
          interaction.user.id
        );
      }

      saveQueues(queues);

      await updateQueue(
        interaction.guild,
        gamemode
      );

      return interaction.reply({
        content:
          `✅ Added to ${gamemode} queue.`,
        ephemeral: true
      });
    }
  }
});

client.login(TOKEN);
