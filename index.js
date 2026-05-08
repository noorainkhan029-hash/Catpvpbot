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

const TOKEN = "MTUwMTIxMTM1MDQ2NDk5MTM2Mw.GeqaLU.QFIcKcPRgvIoz68qsW4ddarEm6VoPPmx93Zmio";

const REQUEST_CHANNEL_ID = "1501860819611422801";
const CATEGORY_ID = "1501882687286280323";
const VOLUNTARY_TESTER_ROLE = "1501876278536573108";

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

let profiles = {};
let activeTests = {};

if (fs.existsSync("./profile.json")) {
  profiles = JSON.parse(fs.readFileSync("./profile.json"));
}

if (fs.existsSync("./activeTests.json")) {
  activeTests = JSON.parse(fs.readFileSync("./activeTests.json"));
}

function saveProfiles() {
  fs.writeFileSync("./profile.json", JSON.stringify(profiles, null, 2));
}

function saveTests() {
  fs.writeFileSync("./activeTests.json", JSON.stringify(activeTests, null, 2));
}

client.once("ready", async () => {
  console.log(`${client.user.tag} online`);

  const channel = await client.channels.fetch(REQUEST_CHANNEL_ID);

  if (!channel) return;

  const embed = new EmbedBuilder()
    .setColor("#5865F2")
    .setTitle("📝 PrimeTiers Testing Waitlist & Roles")
    .setDescription(
`**Step 1: Register Your Profile**
Click the button below to save your IGN and account type.

**Step 2: Get a Waitlist Role**
Choose a gamemode from the dropdown.

• Username: Minecraft username
• Account Type: Premium or Cracked

⚠ Failure to provide authentic information may result in denial.`
    );

  const row1 = new ActionRowBuilder().addComponents(
    new ButtonBuilder()
      .setCustomId("register_profile")
      .setLabel("Register / Update Profile")
      .setStyle(ButtonStyle.Success)
  );

  const row2 = new ActionRowBuilder().addComponents(
    new StringSelectMenuBuilder()
      .setCustomId("select_mode")
      .setPlaceholder("Select a gamemode to get the waitlist role")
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
    components: [row1, row2]
  });
});

client.on("interactionCreate", async interaction => {

  if (interaction.isButton()) {

    if (interaction.customId === "register_profile") {

      const select = new ActionRowBuilder().addComponents(
        new StringSelectMenuBuilder()
          .setCustomId("account_type")
          .setPlaceholder("Select your account type")
          .addOptions([
            {
              label: "Premium (Official Minecraft)",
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
        .setTitle("📝 Profile Registration — Step 1/2")
        .setDescription("👀 Select your account type below to continue.");

      return interaction.reply({
        embeds: [embed],
        components: [select],
        ephemeral: true
      });
    }

    if (interaction.customId.startsWith("accept_")) {

      const userId = interaction.customId.split("_")[1];

      const data = activeTests[userId];

      if (!data) {
        return interaction.reply({
          content: "Test not found.",
          ephemeral: true
        });
      }

      const member = await interaction.guild.members.fetch(userId);

      await member.roles.add(GAME_MODES[data.mode].cooldown);

      const embed = new EmbedBuilder()
        .setColor("Green")
        .setTitle("✅ Test Accepted")
        .setDescription(`${member} has been accepted.`);

      await interaction.update({
        embeds: [embed],
        components: []
      });
    }

    if (interaction.customId.startsWith("deny_")) {

      const userId = interaction.customId.split("_")[1];

      const embed = new EmbedBuilder()
        .setColor("Red")
        .setTitle("❌ Test Denied");

      await interaction.update({
        embeds: [embed],
        components: []
      });
    }

    if (interaction.customId.startsWith("close_")) {

      const userId = interaction.customId.split("_")[1];

      const data = activeTests[userId];

      if (!data) return;

      const channel = await client.channels.fetch(data.channel);

      if (channel) {
        await channel.delete();
      }

      delete activeTests[userId];
      saveTests();
    }
  }

  if (interaction.isStringSelectMenu()) {

    if (interaction.customId === "account_type") {

      const type = interaction.values[0];

      const modal = new ModalBuilder()
        .setCustomId(`register_modal_${type}`)
        .setTitle("Profile Registration — Step 2/2");

      const ign = new TextInputBuilder()
        .setCustomId("ign")
        .setLabel("Minecraft Username")
        .setStyle(TextInputStyle.Short)
        .setRequired(true);

      const skin = new TextInputBuilder()
        .setCustomId("skin")
        .setLabel("Skin URL (Cracked Only)")
        .setStyle(TextInputStyle.Short)
        .setRequired(false);

      modal.addComponents(
        new ActionRowBuilder().addComponents(ign),
        new ActionRowBuilder().addComponents(skin)
      );

      return interaction.showModal(modal);
    }

    if (interaction.customId === "select_mode") {

      const mode = interaction.values[0];

      const profile = profiles[interaction.user.id];

      if (!profile) {
        return interaction.reply({
          content: "Register first.",
          ephemeral: true
        });
      }

      const guildMember = await interaction.guild.members.fetch(interaction.user.id);

      await guildMember.roles.add(GAME_MODES[mode].role);

      const overwrites = [
        {
          id: interaction.guild.id,
          deny: [PermissionsBitField.Flags.ViewChannel]
        },
        {
          id: interaction.user.id,
          allow: [
            PermissionsBitField.Flags.ViewChannel,
            PermissionsBitField.Flags.SendMessages
          ]
        },
        {
          id: VOLUNTARY_TESTER_ROLE,
          allow: [
            PermissionsBitField.Flags.ViewChannel,
            PermissionsBitField.Flags.SendMessages
          ]
        }
      ];

      const channel = await interaction.guild.channels.create({
        name: `test-${interaction.user.username}`,
        type: ChannelType.GuildText,
        parent: CATEGORY_ID,
        permissionOverwrites: overwrites
      });

      activeTests[interaction.user.id] = {
        channel: channel.id,
        mode
      };

      saveTests();

      const embed = new EmbedBuilder()
        .setColor("#00ff99")
        .setTitle("📋 Tier Test Request")
        .addFields(
          {
            name: "👤 User",
            value: `${interaction.user}`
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

      const row = new ActionRowBuilder().addComponents(
        new ButtonBuilder()
          .setCustomId(`accept_${interaction.user.id}`)
          .setLabel("Accept")
          .setStyle(ButtonStyle.Success),

        new ButtonBuilder()
          .setCustomId(`deny_${interaction.user.id}`)
          .setLabel("Deny")
          .setStyle(ButtonStyle.Danger),

        new ButtonBuilder()
          .setCustomId(`close_${interaction.user.id}`)
          .setLabel("Close")
          .setStyle(ButtonStyle.Secondary)
      );

      await channel.send({
        content: `<@&${VOLUNTARY_TESTER_ROLE}>`,
        embeds: [embed],
        components: [row]
      });

      return interaction.reply({
        content: `Queue created: ${channel}`,
        ephemeral: true
      });
    }
  }

  if (interaction.isModalSubmit()) {

    if (interaction.customId.startsWith("register_modal_")) {

      const type = interaction.customId.split("_")[2];

      const ign = interaction.fields.getTextInputValue("ign");
      const skin = interaction.fields.getTextInputValue("skin");

      profiles[interaction.user.id] = {
        ign,
        skin,
        type
      };

      saveProfiles();

      return interaction.reply({
        content: "✅ Profile saved successfully.",
        ephemeral: true
      });
    }
  }
});

client.login(TOKEN);
