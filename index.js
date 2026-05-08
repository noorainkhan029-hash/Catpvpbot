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

/*━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 BOT SETUP
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━*/

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMembers
  ]
});

const TOKEN = "MTUwMTIxMTM1MDQ2NDk5MTM2Mw.GeqaLU.QFIcKcPRgvIoz68qsW4ddarEm6VoPPmx93Zmio";
const CLIENT_ID = "1501211350464991363";
const GUILD_ID = "1496021582617776128";

/*━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 CONFIG
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━*/

const REQUEST_CHANNEL_ID = "1501860819611422801";
const TEST_CATEGORY_ID = "1501882687286280323";

const TESTER_ROLE_ID = "1501876278536573108";

const GAME_MODES = {
  crystal: {
    label: "Crystal",
    role: "1501872130953052331",
    channel: "1501875818224423093"
  },

  nethpot: {
    label: "NethPot",
    role: "1501876278536573108",
    channel: "1501875903846682634"
  },

  smp: {
    label: "SMP",
    role: "1501876369477472439",
    channel: "1501876179043483648"
  },

  sword: {
    label: "Sword",
    role: "1501876660272631889",
    channel: "1501876088605773934"
  },

  axe: {
    label: "Axe",
    role: "1501876832440422564",
    channel: "1501875962655146014"
  },

  mace: {
    label: "Mace",
    role: "1501876948975095852",
    channel: "1501876037443911800"
  },

  spearmace: {
    label: "Spear & Mace",
    role: "1501877128155631646",
    channel: "1501878748285239346"
  }
};

/*━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 DATABASE
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━*/

function load(file) {

  if (!fs.existsSync(file)) {
    fs.writeFileSync(file, "{}");
  }

  return JSON.parse(fs.readFileSync(file));

}

function save(file, data) {
  fs.writeFileSync(
    file,
    JSON.stringify(data, null, 2)
  );
}

let profiles = load("./profile.json");
let queues = load("./queues.json");
let activeTests = load("./activeTests.json");
let setup = load("./setup.json");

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

].map(cmd => cmd.toJSON());

/*━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 READY
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━*/

client.once("ready", async () => {

  console.log(`${client.user.tag} online`);

  const rest = new REST({ version: "10" })
    .setToken(TOKEN);

  await rest.put(
    Routes.applicationGuildCommands(
      CLIENT_ID,
      GUILD_ID
    ),
    { body: commands }
  );

  console.log("Slash commands loaded");

  /*━━━━━━━━ SEND ONLY ONE MESSAGE ━━━━━━━━*/

  if (setup.mainMessageSent) return;

  const channel =
    await client.channels.fetch(
      REQUEST_CHANNEL_ID
    );

  const embed = new EmbedBuilder()
    .setColor("#5865F2")
    .setTitle(
      "📋 PrimeTiers Testing Waitlist & Roles"
    )
    .setDescription(
`**Step 1:** Register profile

**Step 2:** Select gamemode

You will receive the waitlist role automatically.`
    );

  const registerRow =
    new ActionRowBuilder().addComponents(

      new ButtonBuilder()
        .setCustomId("register")
        .setLabel("Register / Update Profile")
        .setStyle(ButtonStyle.Success)

    );

  const selectRow =
    new ActionRowBuilder().addComponents(

      new StringSelectMenuBuilder()
        .setCustomId("gamemode_select")
        .setPlaceholder(
          "Select gamemode to get waitlist role"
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
    components: [registerRow, selectRow]
  });

  setup.mainMessageSent = true;

  save("./setup.json", setup);

});

/*━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 INTERACTIONS
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━*/

client.on("interactionCreate", async interaction => {

  /*━━━━━━━━ REGISTER BUTTON ━━━━━━━━*/

  if (
    interaction.isButton() &&
    interaction.customId === "register"
  ) {

    const row =
      new ActionRowBuilder().addComponents(

        new StringSelectMenuBuilder()
          .setCustomId("account_select")
          .setPlaceholder(
            "Select account type"
          )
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

    return interaction.reply({
      embeds: [
        new EmbedBuilder()
          .setColor("#5865F2")
          .setTitle(
            "📝 Profile Registration"
          )
          .setDescription(
            "Select account type."
          )
      ],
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

    modal.addComponents(
      new ActionRowBuilder()
        .addComponents(ign)
    );

    return interaction.showModal(modal);

  }

  /*━━━━━━━━ SAVE PROFILE ━━━━━━━━*/

  if (
    interaction.isModalSubmit() &&
    interaction.customId.startsWith(
      "register_"
    )
  ) {

    const type =
      interaction.customId.split("_")[1];

    profiles[interaction.user.id] = {
      ign:
        interaction.fields.getTextInputValue(
          "ign"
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

  /*━━━━━━━━ GIVE WAITLIST ROLE ━━━━━━━━*/

  if (
    interaction.isStringSelectMenu() &&
    interaction.customId === "gamemode_select"
  ) {

    const mode = interaction.values[0];

    const profile =
      profiles[interaction.user.id];

    if (!profile) {

      return interaction.reply({
        content:
          "❌ Register first.",
        ephemeral: true
      });

    }

    const member =
      await interaction.guild.members.fetch(
        interaction.user.id
      );

    if (
      member.roles.cache.has(
        GAME_MODES[mode].role
      )
    ) {

      return interaction.reply({
        content:
          `❌ You already have ${GAME_MODES[mode].label} waitlist role.`,
        ephemeral: true
      });

    }

    await member.roles.add(
      GAME_MODES[mode].role
    );

    return interaction.reply({
      content:
        `✅ You received the ${GAME_MODES[mode].label} waitlist role.`,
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
      interaction.options.getString(
        "mode"
      );

    const queueChannel =
      await client.channels.fetch(
        GAME_MODES[mode].channel
      );

    queues[mode] = [];

    save("./queues.json", queues);

    const embed = new EmbedBuilder()
      .setColor("#00ff99")
      .setTitle(
        `📋 ${GAME_MODES[mode].label} Queue Opened`
      )
      .setDescription(
`Click Join Queue to enter.

Current Queue Size: 0`
      );

    const row =
      new ActionRowBuilder().addComponents(

        new ButtonBuilder()
          .setCustomId(`join_${mode}`)
          .setLabel("Join Queue")
          .setStyle(ButtonStyle.Success),

        new ButtonBuilder()
          .setCustomId(`next_${mode}`)
          .setLabel("Next")
          .setStyle(ButtonStyle.Primary)

      );

    await queueChannel.send({
      embeds: [embed],
      components: [row]
    });

    return interaction.reply({
      content:
        `✅ ${GAME_MODES[mode].label} queue opened.`,
      ephemeral: true
    });

  }

  /*━━━━━━━━ JOIN QUEUE ━━━━━━━━*/

  if (
    interaction.isButton() &&
    interaction.customId.startsWith("join_")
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
          "❌ Already in queue.",
        ephemeral: true
      });

    }

    queues[mode].push(interaction.user.id);

    save("./queues.json", queues);

    return interaction.reply({
      content:
        `✅ Joined ${mode} queue.\n📍 Position: #${queues[mode].length}`,
      ephemeral: true
    });

  }

  /*━━━━━━━━ NEXT ━━━━━━━━*/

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

    const userId = queues[mode][0];

    queues[mode].shift();

    save("./queues.json", queues);

    const user =
      await client.users.fetch(userId);

    const profile = profiles[userId];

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
      channel: channel.id,
      mode
    };

    save(
      "./activeTests.json",
      activeTests
    );

    const embed = new EmbedBuilder()
      .setColor("#00ff99")
      .setTitle("📋 Tier Test Request")
      .addFields(
        {
          name: "👤 User",
          value: `<@${userId}>`
        },
        {
          name: "🎮 Username",
          value: profile?.ign || "Unknown"
        },
        {
          name: "⚔ Gamemode",
          value: mode
        }
      );

    const row =
      new ActionRowBuilder().addComponents(

        new ButtonBuilder()
          .setCustomId(`accept_${userId}`)
          .setLabel("Accept")
          .setStyle(ButtonStyle.Success),

        new ButtonBuilder()
          .setCustomId(`deny_${userId}`)
          .setLabel("Deny")
          .setStyle(ButtonStyle.Danger),

        new ButtonBuilder()
          .setCustomId(`close_${userId}`)
          .setLabel("Close")
          .setStyle(ButtonStyle.Secondary)

      );

    await channel.send({
      content: `<@&${TESTER_ROLE_ID}>`,
      embeds: [embed],
      components: [row]
    });

    return interaction.reply({
      content:
        `✅ Test created for ${user.username}`,
      ephemeral: true
    });

  }

  /*━━━━━━━━ ACCEPT ━━━━━━━━*/

  if (
    interaction.isButton() &&
    interaction.customId.startsWith(
      "accept_"
    )
  ) {

    const userId =
      interaction.customId.split("_")[1];

    return interaction.update({
      content:
        `✅ Accepted <@${userId}>`,
      embeds: [],
      components: []
    });

  }

  /*━━━━━━━━ DENY ━━━━━━━━*/

  if (
    interaction.isButton() &&
    interaction.customId.startsWith(
      "deny_"
    )
  ) {

    const userId =
      interaction.customId.split("_")[1];

    delete activeTests[userId];

    save(
      "./activeTests.json",
      activeTests
    );

    return interaction.update({
      content:
        `❌ Denied <@${userId}>`,
      embeds: [],
      components: []
    });

  }

  /*━━━━━━━━ CLOSE ━━━━━━━━*/

  if (
    interaction.isButton() &&
    interaction.customId.startsWith(
      "close_"
    )
  ) {

    const userId =
      interaction.customId.split("_")[1];

    const data = activeTests[userId];

    if (!data) return;

    const channel =
      await client.channels.fetch(
        data.channel
      );

    if (channel) {
      await channel.delete();
    }

    delete activeTests[userId];

    save(
      "./activeTests.json",
      activeTests
    );

  }

});

/*━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 LOGIN
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━*/

client.login(TOKEN);
