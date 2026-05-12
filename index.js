require("dotenv").config();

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
  PermissionsBitField
} = require("discord.js");

const mongoose = require("mongoose");

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMembers,
    GatewayIntentBits.GuildMessages
  ]
});

// =========================
// MONGODB
// =========================

mongoose.connect(process.env.MONGO_URI)
.then(() => console.log("✅ MongoDB Connected"))
.catch(err => console.log(err));

// =========================
// PROFILE SCHEMA
// =========================

const profileSchema = new mongoose.Schema({
  userId: String,
  ign: String,
  accountType: String,
  skinUrl: String
});

const Profile = mongoose.model("Profile", profileSchema);

// =========================
// QUEUES
// =========================

const queues = {
  sword: [],
  mace: [],
  crystal: [],
  nethpot: [],
  smp: [],
  axe: [],
  spearmace: []
};

// =========================
// ROLE IDS
// =========================

const roles = {
  sword: "1501876660272631889",
  mace: "1501876948975095852",
  crystal: "1501872130953052331",
  nethpot: "1501876278536573108",
  smp: "1501876369477472439",
  axe: "1501876832440422564",
  spearmace: "1501877128155631646"
};

// =========================
// WAITLIST CHANNEL IDS
// =========================

const waitlistChannels = {
  sword: "1501876088605773934",
  mace: "1501876037443911800",
  crystal: "1501875818224423093",
  nethpot: "1501875903846682634",
  smp: "1501876179043483648",
  axe: "1501875962655146014",
  spearmace: "1501878748285239346"
};

// =========================
// TESTER ROLE
// =========================

const TESTER_ROLE_ID = "PUT_TESTER_ROLE_ID";

// =========================
// READY
// =========================

client.once("ready", async () => {

  console.log(`${client.user.tag} Online`);

  await client.application.commands.set([
    {
      name: "setupqueue",
      description: "Setup PrimeTiers queue panel"
    },
    {
      name: "setupregister",
      description: "Setup register panel"
    }
  ]);

  console.log("✅ Slash Commands Registered");
});

// =========================
// INTERACTIONS
// =========================

client.on("interactionCreate", async (interaction) => {

  // =========================
  // SLASH COMMANDS
  // =========================

  if (interaction.isChatInputCommand()) {

    // =========================
    // SETUP REGISTER PANEL
    // =========================

    if (interaction.commandName === "setupregister") {

      const embed = new EmbedBuilder()
        .setColor("#8b5cf6")
        .setTitle("📋 PrimeTiers Testing Waitlist & Roles")
        .setDescription(
`### Step 1: Register Your Profile
Click the button below to register your Minecraft profile.

### Step 2: Get Queue Roles
Select a gamemode from the dropdown.

⚠️ Failure to provide correct information may result in denied tests.

PrimeTiers Queue System`
        );

      const registerButton = new ButtonBuilder()
        .setCustomId("register_profile")
        .setLabel("Register / Update Profile")
        .setStyle(ButtonStyle.Success);

      const menu = new StringSelectMenuBuilder()
        .setCustomId("waitlist_roles")
        .setPlaceholder("🔨 Select Waitlist Roles")
        .addOptions([
          {
            label: "Sword",
            emoji: "⚔️",
            value: "sword"
          },
          {
            label: "Mace",
            emoji: "🔨",
            value: "mace"
          },
          {
            label: "Crystal",
            emoji: "💎",
            value: "crystal"
          },
          {
            label: "NethPot",
            emoji: "🧪",
            value: "nethpot"
          },
          {
            label: "SMP",
            emoji: "🌿",
            value: "smp"
          },
          {
            label: "Axe",
            emoji: "🪓",
            value: "axe"
          },
          {
            label: "SpearMace",
            emoji: "🛡️",
            value: "spearmace"
          }
        ]);

      const row1 = new ActionRowBuilder().addComponents(registerButton);
      const row2 = new ActionRowBuilder().addComponents(menu);

      await interaction.channel.send({
        embeds: [embed],
        components: [row1, row2]
      });

      return interaction.reply({
        content: "✅ Register panel sent.",
        ephemeral: true
      });
    }

    // =========================
    // SETUP QUEUE PANEL
    // =========================

    if (interaction.commandName === "setupqueue") {

      const embed = new EmbedBuilder()
        .setColor("#8b5cf6")
        .setTitle("🏆 PrimeTiers Queue")
        .setDescription(
`⚔️ Select a queue below.

🎮 Users are added in order.
🧑‍⚖️ Only testers can use NEXT.
⏳ Wait patiently for your turn.`
        );

      const menu = new StringSelectMenuBuilder()
        .setCustomId("queue_join")
        .setPlaceholder("⚔️ Select Queue")
        .addOptions([
          {
            label: "Sword",
            emoji: "⚔️",
            value: "sword"
          },
          {
            label: "Mace",
            emoji: "🔨",
            value: "mace"
          },
          {
            label: "Crystal",
            emoji: "💎",
            value: "crystal"
          },
          {
            label: "NethPot",
            emoji: "🧪",
            value: "nethpot"
          },
          {
            label: "SMP",
            emoji: "🌿",
            value: "smp"
          },
          {
            label: "Axe",
            emoji: "🪓",
            value: "axe"
          },
          {
            label: "SpearMace",
            emoji: "🛡️",
            value: "spearmace"
          }
        ]);

      const row1 = new ActionRowBuilder().addComponents(menu);

      const row2 = new ActionRowBuilder().addComponents(

        new ButtonBuilder()
          .setCustomId("leave_queue")
          .setLabel("Leave")
          .setEmoji("📤")
          .setStyle(ButtonStyle.Secondary),

        new ButtonBuilder()
          .setCustomId("next_queue")
          .setLabel("Next")
          .setEmoji("⏭️")
          .setStyle(ButtonStyle.Success),

        new ButtonBuilder()
          .setCustomId("close_queue")
          .setLabel("Close")
          .setEmoji("🔒")
          .setStyle(ButtonStyle.Danger)
      );

      await interaction.channel.send({
        embeds: [embed],
        components: [row1, row2]
      });

      return interaction.reply({
        content: "✅ Queue panel sent.",
        ephemeral: true
      });
    }
  }

  // =========================
  // REGISTER BUTTON
  // =========================

  if (interaction.isButton()) {

    if (interaction.customId === "register_profile") {

      const modal = new ModalBuilder()
        .setCustomId("register_modal")
        .setTitle("Profile Registration");

      const ign = new TextInputBuilder()
        .setCustomId("ign")
        .setLabel("Minecraft Username")
        .setStyle(TextInputStyle.Short)
        .setRequired(true);

      const type = new TextInputBuilder()
        .setCustomId("type")
        .setLabel("Premium or Cracked")
        .setStyle(TextInputStyle.Short)
        .setRequired(true);

      const skin = new TextInputBuilder()
        .setCustomId("skin")
        .setLabel("Skin URL (optional)")
        .setStyle(TextInputStyle.Short)
        .setRequired(false);

      modal.addComponents(
        new ActionRowBuilder().addComponents(ign),
        new ActionRowBuilder().addComponents(type),
        new ActionRowBuilder().addComponents(skin)
      );

      return interaction.showModal(modal);
    }

    // =========================
    // LEAVE QUEUE
    // =========================

    if (interaction.customId === "leave_queue") {

      for (const queueName in queues) {

        queues[queueName] =
          queues[queueName].filter(id => id !== interaction.user.id);
      }

      return interaction.reply({
        content: "📤 You left all queues.",
        ephemeral: true
      });
    }

    // =========================
    // NEXT QUEUE
    // =========================

    if (interaction.customId === "next_queue") {

      if (!interaction.member.roles.cache.has(TESTER_ROLE_ID)) {

        return interaction.reply({
          content: "❌ Tester only.",
          ephemeral: true
        });
      }

      let found = false;

      for (const queueName in queues) {

        if (queues[queueName].length > 0) {

          const nextUser = queues[queueName].shift();

          found = true;

          const channel =
            interaction.guild.channels.cache.get(
              waitlistChannels[queueName]
            );

          if (channel) {

            channel.send(
              `🎉 <@${nextUser}> it's your turn for **${queueName}** queue.`
            );
          }

          break;
        }
      }

      if (!found) {

        return interaction.reply({
          content: "❌ All queues are empty.",
          ephemeral: true
        });
      }

      return interaction.reply({
        content: "✅ Moved queue forward.",
        ephemeral: true
      });
    }

    // =========================
    // CLOSE QUEUE
    // =========================

    if (interaction.customId === "close_queue") {

      if (!interaction.member.permissions.has(
        PermissionsBitField.Flags.Administrator
      )) {

        return interaction.reply({
          content: "❌ Admin only.",
          ephemeral: true
        });
      }

      for (const queueName in queues) {
        queues[queueName] = [];
      }

      return interaction.reply({
        content: "🔒 All queues closed.",
        ephemeral: true
      });
    }
  }

  // =========================
  // MODAL SUBMIT
  // =========================

  if (interaction.isModalSubmit()) {

    if (interaction.customId === "register_modal") {

      const ign =
        interaction.fields.getTextInputValue("ign");

      const type =
        interaction.fields.getTextInputValue("type");

      const skin =
        interaction.fields.getTextInputValue("skin");

      await Profile.findOneAndUpdate(
        {
          userId: interaction.user.id
        },
        {
          ign,
          accountType: type,
          skinUrl: skin
        },
        {
          upsert: true
        }
      );

      return interaction.reply({
        content:
`✅ Profile Saved

👤 IGN: ${ign}
📦 Type: ${type}`,
        ephemeral: true
      });
    }
  }

  // =========================
  // SELECT MENUS
  // =========================

  if (interaction.isStringSelectMenu()) {

    // =========================
    // WAITLIST ROLE MENU
    // =========================

    if (interaction.customId === "waitlist_roles") {

      const value = interaction.values[0];

      const roleId = roles[value];

      const role =
        interaction.guild.roles.cache.get(roleId);

      if (!role) {

        return interaction.reply({
          content: "❌ Role not found.",
          ephemeral: true
        });
      }

      await interaction.member.roles.add(role);

      return interaction.reply({
        content:
`🎉 You received the ${role.name} role!`,
        ephemeral: true
      });
    }

    // =========================
    // QUEUE JOIN
    // =========================

    if (interaction.customId === "queue_join") {

      const queueName = interaction.values[0];

      if (queues[queueName].includes(interaction.user.id)) {

        return interaction.reply({
          content: "❌ You are already in this queue.",
          ephemeral: true
        });
      }

      queues[queueName].push(interaction.user.id);

      const position =
        queues[queueName].length;

      return interaction.reply({
        content:
`✅ Joined ${queueName} queue.

📍 Position: #${position}`,
        ephemeral: true
      });
    }
  }
});

// =========================
// LOGIN
// =========================

client.login(process.env.TOKEN);
