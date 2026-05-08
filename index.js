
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
  Partials
} = require("discord.js");

const fs = require("fs");

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMembers
  ],
  partials: [Partials.Channel]
});

const TOKEN = "MTUwMTIxMTM1MDQ2NDk5MTM2Mw.GeqaLU.QFIcKcPRgvIoz68qsW4ddarEm6VoPPmx93Zmio";

/*━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 CONFIG
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━*/

const REQUEST_CHANNEL_ID = "1501860819611422801";
const TEST_CATEGORY_ID = "1501882687286280323";

const TESTER_ROLE_ID = "1501876278536573108";

const GAME_MODES = {
  crystal: {
    role: "1501872130953052331",
    cooldown: "1501882727702728734"
  },

  nethpot: {
    role: "1501876278536573108",
    cooldown: "1501883072654737408"
  },

  smp: {
    role: "1501876369477472439",
    cooldown: "1501882937153421332"
  },

  sword: {
    role: "1501876660272631889",
    cooldown: "1501883230259773551"
  },

  axe: {
    role: "1501876832440422564",
    cooldown: "1501883315223924846"
  },

  mace: {
    role: "1501876948975095852",
    cooldown: "1501882427046629566"
  },

  spearmace: {
    role: "1501877128155631646",
    cooldown: "1501883162912096326"
  }
};

/*━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 DATABASE
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━*/

let profiles = {};
let queues = {};
let activeTests = {};

function loadJSON(file) {
  if (!fs.existsSync(file)) {
    fs.writeFileSync(file, "{}");
  }

  return JSON.parse(fs.readFileSync(file));
}

profiles = loadJSON("./profile.json");
queues = loadJSON("./queues.json");
activeTests = loadJSON("./activeTests.json");

function save(file, data) {
  fs.writeFileSync(file, JSON.stringify(data, null, 2));
}

/*━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 READY
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━*/

client.once("ready", async () => {

  console.log(`${client.user.tag} online`);

  const channel = await client.channels.fetch(
    REQUEST_CHANNEL_ID
  );

  if (!channel) return;

  const embed = new EmbedBuilder()
    .setColor("#5865F2")
    .setTitle("📋 PrimeTiers Testing Waitlist & Roles")
    .setDescription(
`**Step 1: Register Your Profile**
Click Register / Update Profile

**Step 2: Join Queue**
Select gamemode from dropdown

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
        .setCustomId("join_queue")
        .setPlaceholder(
          "Select a gamemode to join queue"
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

  /*━━━━━━━━ ACCOUNT SELECT ━━━━━━━━*/

  if (
    interaction.isStringSelectMenu() &&
    interaction.customId === "account_select"
  ) {

    const type = interaction.values[0];

    const modal = new ModalBuilder()
      .setCustomId(`register_modal_${type}`)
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
        .setLabel("Skin URL (optional)")
        .setStyle(TextInputStyle.Short)
        .setRequired(false);

    modal.addComponents(
      new ActionRowBuilder().addComponents(ign),
      new ActionRowBuilder().addComponents(skin)
    );

    return interaction.showModal(modal);

  }

  /*━━━━━━━━ MODAL SUBMIT ━━━━━━━━*/

  if (
    interaction.isModalSubmit() &&
    interaction.customId.startsWith(
      "register_modal_"
    )
  ) {

    const type =
      interaction.customId.split("_")[2];

    profiles[interaction.user.id] = {
      ign: interaction.fields.getTextInputValue(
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

  /*━━━━━━━━ JOIN QUEUE ━━━━━━━━*/

  if (
    interaction.isStringSelectMenu() &&
    interaction.customId === "join_queue"
  ) {

    const mode = interaction.values[0];

    const profile =
      profiles[interaction.user.id];

    if (!profile) {

      return interaction.reply({
        content:
          "❌ Register first before joining queue.",
        ephemeral: true
      });

    }

    const member =
      await interaction.guild.members.fetch(
        interaction.user.id
      );

    if (
      member.roles.cache.has(
        GAME_MODES[mode].cooldown
      )
    ) {

      return interaction.reply({
        content:
          "⏳ You are on cooldown.",
        ephemeral: true
      });

    }

    if (activeTests[interaction.user.id]) {

      return interaction.reply({
        content:
          "❌ You already have an active test.",
        ephemeral: true
      });

    }

    if (!queues[mode]) queues[mode] = [];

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

    const leaveRow =
      new ActionRowBuilder().addComponents(
        new ButtonBuilder()
          .setCustomId(`leave_${mode}`)
          .setLabel("Leave Queue")
          .setStyle(ButtonStyle.Danger)
      );

    return interaction.reply({
      content:
        `✅ Joined **${mode}** queue.\n` +
        `📍 Position: #${position}`,
      components: [leaveRow],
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

  /*━━━━━━━━ TESTER NEXT ━━━━━━━━*/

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
          "❌ Tester only command.",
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
      mode,
      channel: channel.id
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
          value: profile.ign
        },
        {
          name: "🌍 Region",
          value: "AS"
        },
        {
          name: "⚔ Gamemode",
          value: mode
        },
        {
          name: "📺 YouTube",
          value: "None"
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
        `✅ Created test for ${user.username}`,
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

    const data = activeTests[userId];

    if (!data) return;

    const member =
      await interaction.guild.members.fetch(
        userId
      );

    await member.roles.add(
      GAME_MODES[data.mode].cooldown
    );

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
    interaction.customId.startsWith("deny_")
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
