require("dotenv").config();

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
  Events
} = require("discord.js");

const mongoose = require("mongoose");
const Profile = require("./profileSchema");

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.GuildMembers,
    GatewayIntentBits.MessageContent
  ],
  partials: [Partials.Channel]
});

mongoose.connect(process.env.MONGO_URI)
.then(() => console.log("✅ MongoDB Connected"))
.catch(err => console.log(err));

// ROLE IDS
const roles = {
  crystal: "1501872130953052331",
  nethpot: "1501876278536573108",
  smp: "1501876369477472439",
  sword: "1501876660272631889",
  axe: "1501876832440422564",
  mace: "1501876948975095852",
  spearmace: "1501877128155631646"
};

// TESTER ROLE
const testerRole = "1501510241928609863";

// QUEUE SYSTEM
const queues = {
  crystal: [],
  nethpot: [],
  smp: [],
  sword: [],
  axe: [],
  mace: [],
  spearmace: []
};

client.once("ready", () => {
  console.log(`✅ ${client.user.tag} Online`);
});

// PANEL COMMAND
client.on("messageCreate", async (message) => {

  if (message.author.bot) return;

  if (message.content === "!panel") {

    const embed = new EmbedBuilder()
      .setColor("#8b5cf6")
      .setTitle("📋 PrimeTiers Testing Waitlist & Roles")
      .setDescription(
`**Step 1: Register Your Profile**
Click the button below to register your Minecraft profile.

**Step 2: Get Queue Roles**
Select a gamemode from the dropdown.

⚠️ Failure to provide correct information may result in denied tests.`
      )
      .setFooter({ text: "PrimeTiers Queue System" });

    const registerButton = new ButtonBuilder()
      .setCustomId("register_profile")
      .setLabel("Register / Update Profile")
      .setStyle(ButtonStyle.Success);

    const queueButton = new ButtonBuilder()
      .setCustomId("queue_panel")
      .setLabel("Open Queue Panel")
      .setStyle(ButtonStyle.Primary);

    const row1 = new ActionRowBuilder().addComponents(
      registerButton,
      queueButton
    );

    const menu = new StringSelectMenuBuilder()
      .setCustomId("role_select")
      .setPlaceholder("🔨 Select Waitlist Roles")
      .addOptions([
        {
          label: "Axe & Shield",
          emoji: "🪓",
          description: "Receive Axe Queue Role",
          value: "axe"
        },
        {
          label: "Neth Pot",
          emoji: "🧪",
          description: "Receive NethPot Queue Role",
          value: "nethpot"
        },
        {
          label: "Dia Pot",
          emoji: "💎",
          description: "Receive Crystal Queue Role",
          value: "crystal"
        },
        {
          label: "SMP Kit",
          emoji: "🌿",
          description: "Receive SMP Queue Role",
          value: "smp"
        },
        {
          label: "Mace",
          emoji: "🔨",
          description: "Receive Mace Queue Role",
          value: "mace"
        },
        {
          label: "Sword",
          emoji: "⚔️",
          description: "Receive Sword Queue Role",
          value: "sword"
        },
        {
          label: "Spear & Mace",
          emoji: "🛡️",
          description: "Receive SpearMace Queue Role",
          value: "spearmace"
        }
      ]);

    const row2 = new ActionRowBuilder().addComponents(menu);

    await message.channel.send({
      embeds: [embed],
      components: [row1, row2]
    });
  }
});

// INTERACTIONS
client.on(Events.InteractionCreate, async (interaction) => {

  // REGISTER BUTTON
  if (interaction.isButton()) {

    // OPEN REGISTER
    if (interaction.customId === "register_profile") {

      const embed = new EmbedBuilder()
        .setColor("Blurple")
        .setTitle("📝 Profile Registration — Step 1/2")
        .setDescription("Select your account type below.");

      const menu = new StringSelectMenuBuilder()
        .setCustomId("account_select")
        .setPlaceholder("🔍 Select Account Type")
        .addOptions([
          {
            label: "Premium",
            emoji: "💎",
            description: "Premium Minecraft Account",
            value: "premium"
          },
          {
            label: "Cracked",
            emoji: "📦",
            description: "Cracked Minecraft Account",
            value: "cracked"
          }
        ]);

      const row = new ActionRowBuilder().addComponents(menu);

      return interaction.reply({
        embeds: [embed],
        components: [row],
        ephemeral: true
      });
    }

    // OPEN QUEUE PANEL
    if (interaction.customId === "queue_panel") {

      const embed = new EmbedBuilder()
        .setColor("Purple")
        .setTitle("🏆 PrimeTiers Queue")
        .setDescription(
`⚔️ Select a queue below.

🎮 Users are added in order.
👨‍⚖️ Only testers can use NEXT.
⏳ Wait patiently for your turn.`
        );

      const row = new ActionRowBuilder().addComponents(
        new StringSelectMenuBuilder()
          .setCustomId("queue_join")
          .setPlaceholder("📌 Select Queue")
          .addOptions([
            { label: "Sword", value: "sword", emoji: "⚔️" },
            { label: "Mace", value: "mace", emoji: "🔨" },
            { label: "Crystal", value: "crystal", emoji: "💎" },
            { label: "NethPot", value: "nethpot", emoji: "🧪" },
            { label: "SMP", value: "smp", emoji: "🌿" },
            { label: "Axe", value: "axe", emoji: "🪓" },
            { label: "SpearMace", value: "spearmace", emoji: "🛡️" }
          ])
      );

      const buttons = new ActionRowBuilder().addComponents(
        new ButtonBuilder()
          .setCustomId("leave_queue")
          .setLabel("Leave Queue")
          .setStyle(ButtonStyle.Danger),

        new ButtonBuilder()
          .setCustomId("next_queue")
          .setLabel("Next")
          .setStyle(ButtonStyle.Success)
      );

      return interaction.reply({
        embeds: [embed],
        components: [row, buttons],
        ephemeral: true
      });
    }

    // LEAVE QUEUE
    if (interaction.customId === "leave_queue") {

      Object.keys(queues).forEach(type => {
        queues[type] = queues[type].filter(id => id !== interaction.user.id);
      });

      return interaction.reply({
        content: "❌ You left all queues.",
        ephemeral: true
      });
    }

    // NEXT BUTTON
    if (interaction.customId === "next_queue") {

      if (!interaction.member.roles.cache.has(testerRole)) {
        return interaction.reply({
          content: "❌ Only testers can use this.",
          ephemeral: true
        });
      }

      let foundQueue = null;

      for (const key of Object.keys(queues)) {
        if (queues[key].length > 0) {
          foundQueue = key;
          break;
        }
      }

      if (!foundQueue) {
        return interaction.reply({
          content: "❌ All queues are empty.",
          ephemeral: true
        });
      }

      const nextUser = queues[foundQueue].shift();

      return interaction.reply({
        embeds: [
          new EmbedBuilder()
            .setColor("Green")
            .setTitle("🎮 Next User")
            .setDescription(
`👤 User: <@${nextUser}>
📌 Queue: ${foundQueue}`
            )
        ]
      });
    }
  }

  // SELECT MENUS
  if (interaction.isStringSelectMenu()) {

    // ACCOUNT TYPE
    if (interaction.customId === "account_select") {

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
        .setLabel("Skin URL (Optional)")
        .setStyle(TextInputStyle.Short)
        .setRequired(false);

      modal.addComponents(
        new ActionRowBuilder().addComponents(ign),
        new ActionRowBuilder().addComponents(skin)
      );

      return interaction.showModal(modal);
    }

    // WAITLIST ROLE
    if (interaction.customId === "role_select") {

      const value = interaction.values[0];

      await interaction.member.roles.add(roles[value]);

      return interaction.reply({
        content: `✅ You received the ${value} waitlist role.`,
        ephemeral: true
      });
    }

    // JOIN QUEUE
    if (interaction.customId === "queue_join") {

      const value = interaction.values[0];

      if (queues[value].includes(interaction.user.id)) {
        return interaction.reply({
          content: "❌ Already in queue.",
          ephemeral: true
        });
      }

      queues[value].push(interaction.user.id);

      return interaction.reply({
        embeds: [
          new EmbedBuilder()
            .setColor("Purple")
            .setTitle("✅ Joined Queue")
            .setDescription(
`📌 Queue: ${value}
📍 Position: ${queues[value].length}`
            )
        ],
        ephemeral: true
      });
    }
  }

  // MODAL SUBMIT
  if (interaction.isModalSubmit()) {

    if (interaction.customId.startsWith("register_modal_")) {

      const type = interaction.customId.split("_")[2];

      const ign = interaction.fields.getTextInputValue("ign");
      const skin = interaction.fields.getTextInputValue("skin");

      await Profile.findOneAndUpdate(
        { userId: interaction.user.id },
        {
          userId: interaction.user.id,
          ign,
          accountType: type,
          skinUrl: skin
        },
        { upsert: true }
      );

      return interaction.reply({
        embeds: [
          new EmbedBuilder()
            .setColor("Green")
            .setTitle("✅ Profile Registered")
            .setDescription(
`👤 Username: ${ign}
📦 Account Type: ${type}`
            )
        ],
        ephemeral: true
      });
    }
  }
});

client.login(process.env.TOKEN);
