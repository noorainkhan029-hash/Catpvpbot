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
  Partials,
  SlashCommandBuilder,
  REST,
  Routes
} = require("discord.js");

const fs = require("fs");

/*━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 BOT CONFIG
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━*/

const TOKEN = "MTUwMTIxMTM1MDQ2NDk5MTM2Mw.GeqaLU.QFIcKcPRgvIoz68qsW4ddarEm6VoPPmx93Zmio";
const CLIENT_ID = "1501211350464991363";
const GUILD_ID = "1496021582617776128";

const REQUEST_CHANNEL_ID = "1501860819611422801";
const TEST_CATEGORY_ID = "1501882687286280323";

const TESTER_ROLE_ID = "1501876278536573108";

/*━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 GAME MODES
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━*/

const GAME_MODES = {
  crystal: {
    name: "Crystal",
    role: "1501872130953052331",
    cooldown: "1501882727702728734",
    waitlistChannel: "1501875818224423093"
  },

  nethpot: {
    name: "NethPot",
    role: "1501876278536573108",
    cooldown: "1501883072654737408",
    waitlistChannel: "1501875903846682634"
  },

  smp: {
    name: "SMP",
    role: "1501876369477472439",
    cooldown: "1501882937153421332",
    waitlistChannel: "1501876179043483648"
  },

  sword: {
    name: "Sword",
    role: "1501876660272631889",
    cooldown: "1501883230259773551",
    waitlistChannel: "1501876088605773934"
  },

  axe: {
    name: "Axe",
    role: "1501876832440422564",
    cooldown: "1501883315223924846",
    waitlistChannel: "1501875962655146014"
  },

  mace: {
    name: "Mace",
    role: "1501876948975095852",
    cooldown: "1501882427046629566",
    waitlistChannel: "1501876037443911800"
  },

  spearmace: {
    name: "Spear & Mace",
    role: "1501877128155631646",
    cooldown: "1501883162912096326",
    waitlistChannel: "1501878748285239346"
  }
};

/*━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 CLIENT
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━*/

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMembers
  ],
  partials: [Partials.Channel]
});

/*━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 DATABASE
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━*/

function loadJSON(file) {
  if (!fs.existsSync(file)) {
    fs.writeFileSync(file, "{}");
  }

  return JSON.parse(fs.readFileSync(file));
}

let profiles = loadJSON("./profile.json");
let queues = loadJSON("./queues.json");
let activeTests = loadJSON("./activeTests.json");

function save(file, data) {
  fs.writeFileSync(file, JSON.stringify(data, null, 2));
}

/*━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 SLASH COMMANDS
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━*/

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
    )
    .toJSON()
];

const rest = new REST({ version: "10" }).setToken(TOKEN);

/*━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 READY
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━*/

client.once("ready", async () => {

  console.log(`${client.user.tag} online`);

  try {

    await rest.put(
      Routes.applicationGuildCommands(
        CLIENT_ID,
        GUILD_ID
      ),
      { body: commands }
    );

    console.log("Slash commands registered.");

  } catch (err) {
    console.log(err);
  }

  const channel = await client.channels.fetch(
    REQUEST_CHANNEL_ID
  );

  if (!channel) return;

  const messages = await channel.messages.fetch({
    limit: 20
  });

  const alreadyExists = messages.find(
    m =>
      m.author.id === client.user.id &&
      m.embeds.length > 0 &&
      m.embeds[0].title?.includes("PrimeTiers")
  );

  if (alreadyExists) return;

  const embed = new EmbedBuilder()
    .setColor("#5865F2")
    .setTitle("📋 PrimeTiers Testing Waitlist & Roles")
    .setDescription(
`**Step 1: Register Your Profile**
Click Register / Update Profile

**Step 2: Get Waitlist Role**
Select gamemode below

⚠ Fake information may result in denial.`
    );

  const registerRow =
    new ActionRowBuilder().addComponents(
      new ButtonBuilder()
        .setCustomId("register")
        .setLabel("Register / Update Profile")
        .setStyle(ButtonStyle.Success)
    );

  const queueRow =
    new ActionRowBuilder().addComponents(
      new StringSelectMenuBuilder()
        .setCustomId("waitlist_role")
        .setPlaceholder(
          "Select a gamemode"
        )
        .addOptions([
          {
            label: "Crystal",
            value: "crystal"
          },
          {
            label: "NethPot",
            value: "nethpot"
          },
          {
            label: "SMP",
            value: "smp"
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
            label: "Mace",
            value: "mace"
          },
          {
            label: "Spear & Mace",
            value: "spearmace"
          }
        ])
    );

  await channel.send({
    embeds: [embed],
    components: [registerRow, queueRow]
  });

});

/*━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 INTERACTIONS
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━*/

client.on("interactionCreate", async interaction => {

  /*━━━━━━━━ REGISTER ━━━━━━━━*/

  if (
    interaction.isButton() &&
    interaction.customId === "register"
  ) {

    const row =
      new ActionRowBuilder().addComponents(
        new StringSelectMenuBuilder()
          .setCustomId("account_select")
          .setPlaceholder(
            "Select your account type"
          )
          .addOptions([
            {
              label:
                "Premium (Official Minecraft)",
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
      .setTitle(
        "📝 Profile Registration — Step 1/2"
      )
      .setDescription(
        "👀 Select your account type below."
      );

    return interaction.reply({
      embeds: [embed],
      components: [row],
      ephemeral: true
    });

  }

  /*━━━━━━━━ ACCOUNT TYPE ━━━━━━━━*/

  if (
    interaction.isStringSelectMenu() &&
    interaction.customId === "account_select"
  ) {

    const type = interaction.values[0];

    const modal = new ModalBuilder()
      .setCustomId(`register_${type}`)
      .setTitle("Profile Registration");

    const ign =
      new TextInputBuilder()
        .setCustomId("ign")
        .setLabel("Minecraft Username")
        .setStyle(TextInputStyle.Short)
        .setRequired(true);

    const skin =
      new TextInputBuilder()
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

  /*━━━━━━━━ SAVE PROFILE ━━━━━━━━*/

  if (
    interaction.isModalSubmit() &&
    interaction.customId.startsWith("register_")
  ) {

    const type =
      interaction.customId.split("_")[1];

    profiles[interaction.user.id] = {
      ign:
        interaction.fields.getTextInputValue(
          "ign"
        ),
      skin:
        interaction.fields.getTextInputValue(
          "skin"
        ),
      type
    };

    save("./profile.json", profiles);

    return interaction.reply({
      content:
        "✅ Profile saved successfully.",
      ephemeral: true
    });

  }

  /*━━━━━━━━ WAITLIST ROLE ━━━━━━━━*/

  if (
    interaction.isStringSelectMenu() &&
    interaction.customId === "waitlist_role"
  ) {

    const mode = interaction.values[0];

    const member =
      await interaction.guild.members.fetch(
        interaction.user.id
      );

    if (!profiles[interaction.user.id]) {

      return interaction.reply({
        content:
          "❌ Register profile first.",
        ephemeral: true
      });

    }

    if (
      member.roles.cache.has(
        GAME_MODES[mode].role
      )
    ) {

      return interaction.reply({
        content:
          `⏳ You already received the waitlist role for ${GAME_MODES[mode].name}.`,
        ephemeral: true
      });

    }

    await member.roles.add(
      GAME_MODES[mode].role
    );

    return interaction.reply({
      content:
        `✅ You received the ${GAME_MODES[mode].name} waitlist role.`,
      ephemeral: true
    });

  }

  /*━━━━━━━━ OPEN QUEUE ━━━━━━━━*/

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
          "❌ Tester only command.",
        ephemeral: true
      });

    }

    const mode =
      interaction.options.getString("mode");

    const data = GAME_MODES[mode];

    const channel =
      await client.channels.fetch(
        data.waitlistChannel
      );

    if (!queues[mode]) {
      queues[mode] = [];
    }

    const embed = new EmbedBuilder()
      .setColor("#00ff99")
      .setTitle(
        `📋 ${data.name} Queue Opened`
      )
      .setDescription(
`Click Join Queue to enter the queue.

Current Queue Size: ${queues[mode].length}`
      );

    const row =
      new ActionRowBuilder().addComponents(
        new ButtonBuilder()
          .setCustomId(`joinqueue_${mode}`)
          .setLabel("Join Queue")
          .setStyle(ButtonStyle.Success),

        new ButtonBuilder()
          .setCustomId(`next_${mode}`)
          .setLabel("Next")
          .setStyle(ButtonStyle.Primary)
      );

    await channel.send({
      embeds: [embed],
      components: [row]
    });

    return interaction.reply({
      content:
        `✅ ${data.name} queue opened.`,
      ephemeral: true
    });

  }

  /*━━━━━━━━ JOIN QUEUE ━━━━━━━━*/

  if (
    interaction.isButton() &&
    interaction.customId.startsWith(
      "joinqueue_"
    )
  ) {

    const mode =
      interaction.customId.split("_")[1];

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
          "❌ You are already in queue.",
        ephemeral: true
      });

    }

    queues[mode].push(interaction.user.id);

    save("./queues.json", queues);

    const position =
      queues[mode].indexOf(
        interaction.user.id
      ) + 1;

    const row =
      new ActionRowBuilder().addComponents(
        new ButtonBuilder()
          .setCustomId(`leave_${mode}`)
          .setLabel("Leave Queue")
          .setStyle(ButtonStyle.Danger)
      );

    return interaction.reply({
      content:
        `✅ Joined ${mode} queue.\n📍 Position: #${position}`,
      components: [row],
      ephemeral: true
    });

  }

  /*━━━━━━━━ LEAVE QUEUE ━━━━━━━━*/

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

    return interaction.update({
      content:
        "❌ You left the queue.",
      components: []
    });

  }

});

/*━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 LOGIN
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━*/

client.login(TOKEN);
