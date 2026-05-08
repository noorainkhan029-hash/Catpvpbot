const {
  Client,
  GatewayIntentBits,
  EmbedBuilder,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  StringSelectMenuBuilder,
  ModalBuilder,
  TextInputBuilder,
  TextInputStyle,
  PermissionsBitField,
  ChannelType,
  SlashCommandBuilder,
  REST,
  Routes
} = require("discord.js");

const fs = require("fs");

/* ================= CONFIG ================= */

const TOKEN = "MTUwMTIxMTM1MDQ2NDk5MTM2Mw.GeqaLU.QFIcKcPRgvIoz68qsW4ddarEm6VoPPmx93Zmio";
const CLIENT_ID = "1501211350464991363";
const GUILD_ID = "1496021582617776128";

const REQUEST_CHANNEL_ID = "1501860819611422801";
const TEST_CATEGORY_ID = "1502168943585132605";
const TESTER_ROLE_ID = "1501510241928609863";

const MODES = {
  crystal: {
    name: "Crystal",
    role: "1501872130953052331",
    channel: "1501875818224423093"
  },

  nethpot: {
    name: "NethPot",
    role: "1501876278536573108",
    channel: "1501875903846682634"
  },

  smp: {
    name: "SMP",
    role: "1501876369477472439",
    channel: "1501876179043483648"
  },

  sword: {
    name: "Sword",
    role: "1501876660272631889",
    channel: "1501876088605773934"
  },

  axe: {
    name: "Axe",
    role: "1501876832440422564",
    channel: "1501875962655146014"
  },

  mace: {
    name: "Mace",
    role: "1501876948975095852",
    channel: "1501876037443911800"
  },

  spearmace: {
    name: "Spear & Mace",
    role: "1501877128155631646",
    channel: "1501878748285239346"
  }
};

/* ================= FILES ================= */

function load(file, fallback = {}) {
  if (!fs.existsSync(file)) {
    fs.writeFileSync(file, JSON.stringify(fallback, null, 2));
  }

  return JSON.parse(fs.readFileSync(file));
}

function save(file, data) {
  fs.writeFileSync(file, JSON.stringify(data, null, 2));
}

let profiles = load("./profiles.json");
let queues = load("./queues.json");
let queueMessages = load("./queueMessages.json");
let activeTests = load("./activeTests.json");

/* ================= CLIENT ================= */

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMembers
  ]
});

/* ================= SLASH COMMANDS ================= */

const commands = [

  new SlashCommandBuilder()
    .setName("openqueue")
    .setDescription("Open queue")
    .addStringOption(option =>
      option
        .setName("mode")
        .setDescription("Gamemode")
        .setRequired(true)
        .addChoices(
          { name: "Crystal", value: "crystal" },
          { name: "NethPot", value: "nethpot" },
          { name: "SMP", value: "smp" },
          { name: "Sword", value: "sword" },
          { name: "Axe", value: "axe" },
          { name: "Mace", value: "mace" },
          { name: "Spear & Mace", value: "spearmace" }
        )
    ),

  new SlashCommandBuilder()
    .setName("closequeue")
    .setDescription("Close queue")
    .addStringOption(option =>
      option
        .setName("mode")
        .setDescription("Gamemode")
        .setRequired(true)
        .addChoices(
          { name: "Crystal", value: "crystal" },
          { name: "NethPot", value: "nethpot" },
          { name: "SMP", value: "smp" },
          { name: "Sword", value: "sword" },
          { name: "Axe", value: "axe" },
          { name: "Mace", value: "mace" },
          { name: "Spear & Mace", value: "spearmace" }
        )
    )

].map(cmd => cmd.toJSON());

/* ================= REGISTER COMMANDS ================= */

async function registerCommands() {

  const rest = new REST({ version: "10" })
    .setToken(TOKEN);

  await rest.put(
    Routes.applicationGuildCommands(
      CLIENT_ID,
      GUILD_ID
    ),
    { body: commands }
  );

  console.log("✅ Slash commands registered.");
}

/* ================= READY ================= */

client.once("ready", async () => {

  console.log(`${client.user.tag} online`);

  await registerCommands();

  const channel =
    await client.channels.fetch(
      REQUEST_CHANNEL_ID
    );

  const messages = await channel.messages.fetch({
    limit: 10
  });

  const alreadyExists =
    messages.find(
      m =>
        m.author.id === client.user.id &&
        m.embeds.length > 0
    );

  if (!alreadyExists) {

    const embed = new EmbedBuilder()
      .setColor("#5865F2")
      .setTitle("📋 PrimeTiers Testing Waitlist")
      .setDescription(
`**Step 1:** Register profile

**Step 2:** Wait for tester to open queue

**Step 3:** Join queue from waitlist channels`
      );

    const row =
      new ActionRowBuilder().addComponents(
        new ButtonBuilder()
          .setCustomId("register")
          .setLabel("Register / Update Profile")
          .setStyle(ButtonStyle.Success)
      );

    await channel.send({
      embeds: [embed],
      components: [row]
    });

  }

});

/* ================= QUEUE EMBED ================= */

async function updateQueueMessage(mode, guild, testerId = null) {

  const data = MODES[mode];

  const channel =
    await guild.channels.fetch(data.channel);

  if (!channel) return;

  const queue = queues[mode] || [];

  let queueText = "Nobody in queue.";

  if (queue.length > 0) {

    queueText = queue
      .map((id, index) =>
        `${index + 1}. <@${id}>`
      )
      .join("\n");

  }

  const embed = new EmbedBuilder()
    .setColor("#00ff99")
    .setTitle(`✅ ${data.name} Tester Available!`)
    .setDescription(
`The queue is now open and updates in real-time.

📋 **Queue**
${queueText}

👨‍💻 **Active Tester**
${testerId ? `<@${testerId}>` : "None"}

🕒 **Last Refresh**
<t:${Math.floor(Date.now()/1000)}:T>`
    );

  const row =
    new ActionRowBuilder().addComponents(

      new ButtonBuilder()
        .setCustomId(`join_${mode}`)
        .setLabel("Join")
        .setStyle(ButtonStyle.Success),

      new ButtonBuilder()
        .setCustomId(`leave_${mode}`)
        .setLabel("Leave")
        .setStyle(ButtonStyle.Secondary),

      new ButtonBuilder()
        .setCustomId(`next_${mode}`)
        .setLabel("Next")
        .setStyle(ButtonStyle.Primary),

      new ButtonBuilder()
        .setCustomId(`close_${mode}`)
        .setLabel("Close")
        .setStyle(ButtonStyle.Danger)
    );

  try {

    if (queueMessages[mode]) {

      const oldMessage =
        await channel.messages.fetch(
          queueMessages[mode]
        );

      await oldMessage.edit({
        embeds: [embed],
        components: [row]
      });

    } else {

      const msg = await channel.send({
        embeds: [embed],
        components: [row]
      });

      queueMessages[mode] = msg.id;

      save(
        "./queueMessages.json",
        queueMessages
      );

    }

  } catch {

    const msg = await channel.send({
      embeds: [embed],
      components: [row]
    });

    queueMessages[mode] = msg.id;

    save(
      "./queueMessages.json",
      queueMessages
    );

  }

}

/* ================= INTERACTIONS ================= */

client.on("interactionCreate", async interaction => {

  /* ===== REGISTER BUTTON ===== */

  if (
    interaction.isButton() &&
    interaction.customId === "register"
  ) {

    const row =
      new ActionRowBuilder().addComponents(

        new StringSelectMenuBuilder()
          .setCustomId("account_type")
          .setPlaceholder("Select account type")
          .addOptions([
            {
              label: "Premium",
              value: "premium"
            },
            {
              label: "Cracked",
              value: "cracked"
            }
          ])
      );

    const embed = new EmbedBuilder()
      .setColor("#5865F2")
      .setTitle("📝 Profile Registration")
      .setDescription(
        "Select account type."
      );

    return interaction.reply({
      embeds: [embed],
      components: [row],
      ephemeral: true
    });

  }

  /* ===== ACCOUNT TYPE ===== */

  if (
    interaction.isStringSelectMenu() &&
    interaction.customId === "account_type"
  ) {

    const type = interaction.values[0];

    const modal = new ModalBuilder()
      .setCustomId(`register_${type}`)
      .setTitle("Profile Register");

    const ign =
      new TextInputBuilder()
        .setCustomId("ign")
        .setLabel("Minecraft Username")
        .setStyle(TextInputStyle.Short)
        .setRequired(true);

    modal.addComponents(
      new ActionRowBuilder().addComponents(ign)
    );

    return interaction.showModal(modal);

  }

  /* ===== MODAL ===== */

  if (
    interaction.isModalSubmit() &&
    interaction.customId.startsWith(
      "register_"
    )
  ) {

    const type =
      interaction.customId.split("_")[1];

    const ign =
      interaction.fields.getTextInputValue(
        "ign"
      );

    profiles[interaction.user.id] = {
      ign,
      type
    };

    save("./profiles.json", profiles);

    return interaction.reply({
      content:
        "✅ Profile saved successfully.",
      ephemeral: true
    });

  }

  /* ===== OPENQUEUE ===== */

  if (
    interaction.isChatInputCommand() &&
    interaction.commandName === "openqueue"
  ) {

    if (
      !interaction.member.roles.cache.has(
        TESTER_ROLE_ID
      )
    ) {

      return interaction.reply({
        content:
          "❌ Tester only.",
        ephemeral: true
      });

    }

    const mode =
      interaction.options.getString("mode");

    if (!queues[mode]) {
      queues[mode] = [];
    }

    save("./queues.json", queues);

    await interaction.reply({
      content:
        `✅ ${MODES[mode].name} queue opened.`,
      ephemeral: true
    });

    await updateQueueMessage(
      mode,
      interaction.guild,
      interaction.user.id
    );

  }

  /* ===== CLOSEQUEUE ===== */

  if (
    interaction.isChatInputCommand() &&
    interaction.commandName === "closequeue"
  ) {

    if (
      !interaction.member.roles.cache.has(
        TESTER_ROLE_ID
      )
    ) {

      return interaction.reply({
        content:
          "❌ Tester only.",
        ephemeral: true
      });

    }

    const mode =
      interaction.options.getString("mode");

    queues[mode] = [];

    save("./queues.json", queues);

    const channel =
      await interaction.guild.channels.fetch(
        MODES[mode].channel
      );

    if (
      queueMessages[mode]
    ) {

      try {

        const msg =
          await channel.messages.fetch(
            queueMessages[mode]
          );

        await msg.delete();

      } catch {}

      delete queueMessages[mode];

      save(
        "./queueMessages.json",
        queueMessages
      );

    }

    return interaction.reply({
      content:
        `🔒 ${MODES[mode].name} queue closed.`,
      ephemeral: true
    });

  }

  /* ===== JOIN ===== */

  if (
    interaction.isButton() &&
    interaction.customId.startsWith("join_")
  ) {

    const mode =
      interaction.customId.split("_")[1];

    if (
      !profiles[interaction.user.id]
    ) {

      return interaction.reply({
        content:
          "❌ Register profile first.",
        ephemeral: true
      });

    }

    if (!queues[mode]) {
      queues[mode] = [];
    }

    if (
      queues[mode].includes(
        interaction.user.id
      )
    ) {

      return interaction.reply({
        content:
          "❌ Already in queue.",
        ephemeral: true
      });

    }

    queues[mode].push(
      interaction.user.id
    );

    save("./queues.json", queues);

    await updateQueueMessage(
      mode,
      interaction.guild
    );

    return interaction.reply({
      content:
        `✅ Joined ${mode} queue.`,
      ephemeral: true
    });

  }

  /* ===== LEAVE ===== */

  if (
    interaction.isButton() &&
    interaction.customId.startsWith("leave_")
  ) {

    const mode =
      interaction.customId.split("_")[1];

    if (!queues[mode]) return;

    queues[mode] =
      queues[mode].filter(
        x => x !== interaction.user.id
      );

    save("./queues.json", queues);

    await updateQueueMessage(
      mode,
      interaction.guild
    );

    return interaction.reply({
      content:
        "✅ Left queue.",
      ephemeral: true
    });

  }

  /* ===== NEXT ===== */

  if (
    interaction.isButton() &&
    interaction.customId.startsWith("next_")
  ) {

    if (
      !interaction.member.roles.cache.has(
        TESTER_ROLE_ID
      )
    ) {

      return interaction.reply({
        content:
          "❌ Tester only.",
        ephemeral: true
      });

    }

    const mode =
      interaction.customId.split("_")[1];

    if (
      !queues[mode] ||
      queues[mode].length === 0
    ) {

      return interaction.reply({
        content:
          "❌ Queue empty.",
        ephemeral: true
      });

    }

    const userId =
      queues[mode].shift();

    save("./queues.json", queues);

    const user =
      await client.users.fetch(userId);

    const channel =
      await interaction.guild.channels.create({
        name: `test-${user.username}`,
        type: ChannelType.GuildText,
        parent: TEST_CATEGORY_ID,

        permissionOverwrites: [

          {
            id: interaction.guild.id,
            deny: [
              PermissionsBitField.Flags
                .ViewChannel
            ]
          },

          {
            id: userId,
            allow: [
              PermissionsBitField.Flags
                .ViewChannel,
              PermissionsBitField.Flags
                .SendMessages
            ]
          },

          {
            id: TESTER_ROLE_ID,
            allow: [
              PermissionsBitField.Flags
                .ViewChannel,
              PermissionsBitField.Flags
                .SendMessages
            ]
          }

        ]
      });

    activeTests[userId] = {
      mode,
      channel: channel.id
    };

    save(
      "./activeTests.json",
      activeTests
    );

    await updateQueueMessage(
      mode,
      interaction.guild,
      interaction.user.id
    );

    return interaction.reply({
      content:
        `✅ Test created for ${user.username}`,
      ephemeral: true
    });

  }

  /* ===== CLOSE ===== */

  if (
    interaction.isButton() &&
    interaction.customId.startsWith("close_")
  ) {

    if (
      !interaction.member.roles.cache.has(
        TESTER_ROLE_ID
      )
    ) {

      return interaction.reply({
        content:
          "❌ Tester only.",
        ephemeral: true
      });

    }

    const mode =
      interaction.customId.split("_")[1];

    queues[mode] = [];

    save("./queues.json", queues);

    const channel =
      await interaction.guild.channels.fetch(
        MODES[mode].channel
      );

    if (
      queueMessages[mode]
    ) {

      try {

        const msg =
          await channel.messages.fetch(
            queueMessages[mode]
          );

        await msg.delete();

      } catch {}

      delete queueMessages[mode];

      save(
        "./queueMessages.json",
        queueMessages
      );

    }

    return interaction.reply({
      content:
        `🔒 ${MODES[mode].name} queue closed.`,
      ephemeral: true
    });

  }

});

/* ================= LOGIN ================= */

client.login(TOKEN);
