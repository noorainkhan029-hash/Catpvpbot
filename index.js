require("dotenv").config();

const {
  Client,
  GatewayIntentBits,
  Partials,
  EmbedBuilder,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  SlashCommandBuilder,
  REST,
  Routes,
  PermissionFlagsBits,
} = require("discord.js");

const mongoose = require("mongoose");

const Profile = require("./models/Profile");
const Queue = require("./models/Queue");
const updateQueueEmbed = require("./utils/updateQueueEmbed.js");

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.GuildMembers,
  ],
  partials: [Partials.Channel],
});

mongoose
  .connect(process.env.MONGO_URI)
  .then(() => console.log("MongoDB Connected"))
  .catch(console.error);

const TESTER_ROLE_ID = "PUT_TESTER_ROLE_ID_HERE";

const queueData = {
  Sword: {
    roleId: "1501876660272631889",
    channelId: "1501876088605773934",
  },

  Mace: {
    roleId: "1501876948975095852",
    channelId: "1501876037443911800",
  },

  Crystal: {
    roleId: "1501872130953052331",
    channelId: "1501875818224423093",
  },

  NethPot: {
    roleId: "1501876278536573108",
    channelId: "1501875903846682634",
  },

  SMP: {
    roleId: "1501876369477472439",
    channelId: "1501876179043483648",
  },

  Axe: {
    roleId: "1501876832440422564",
    channelId: "1501875962655146014",
  },

  SpearMace: {
    roleId: "1501877128155631646",
    channelId: "1501878748285239346",
  },
};

client.once("ready", async () => {
  console.log(`${client.user.tag} Online`);

  const commands = [
    new SlashCommandBuilder()
      .setName("setupqueue")
      .setDescription("Setup PrimeTiers Queue")
      .setDefaultMemberPermissions(
        PermissionFlagsBits.Administrator
      ),
  ].map((cmd) => cmd.toJSON());

  const rest = new REST({ version: "10" }).setToken(
    process.env.TOKEN
  );

  try {
    await rest.put(
      Routes.applicationCommands(client.user.id),
      { body: commands }
    );

    console.log("Slash Commands Registered");
  } catch (err) {
    console.log(err);
  }
});

client.on("interactionCreate", async (interaction) => {
  if (interaction.isChatInputCommand()) {
    if (interaction.commandName === "setupqueue") {
      const embed = new EmbedBuilder()
        .setColor("#8b5cf6")
        .setTitle("🏆 PrimeTiers Queue")
        .setDescription(
          "⚔️ Select a queue below.\n\n🎮 Users are added in order.\n🧑‍🔬 Only testers can use NEXT.\n⏳ Wait patiently for your turn."
        );

      const row1 = new ActionRowBuilder().addComponents(
        new ButtonBuilder()
          .setCustomId("join_sword")
          .setLabel("Sword")
          .setEmoji("⚔️")
          .setStyle(ButtonStyle.Secondary),

        new ButtonBuilder()
          .setCustomId("join_mace")
          .setLabel("Mace")
          .setEmoji("⛏️")
          .setStyle(ButtonStyle.Secondary),

        new ButtonBuilder()
          .setCustomId("join_crystal")
          .setLabel("Crystal")
          .setEmoji("💎")
          .setStyle(ButtonStyle.Secondary)
      );

      const row2 = new ActionRowBuilder().addComponents(
        new ButtonBuilder()
          .setCustomId("join_nethpot")
          .setLabel("NethPot")
          .setEmoji("🧪")
          .setStyle(ButtonStyle.Secondary),

        new ButtonBuilder()
          .setCustomId("join_smp")
          .setLabel("SMP")
          .setEmoji("🌿")
          .setStyle(ButtonStyle.Secondary),

        new ButtonBuilder()
          .setCustomId("join_axe")
          .setLabel("Axe")
          .setEmoji("🪓")
          .setStyle(ButtonStyle.Secondary)
      );

      const controls = new ActionRowBuilder().addComponents(
        new ButtonBuilder()
          .setCustomId("leave_queue")
          .setLabel("Leave")
          .setEmoji("📤")
          .setStyle(ButtonStyle.Danger),

        new ButtonBuilder()
          .setCustomId("next_queue")
          .setLabel("Next")
          .setEmoji("⏭️")
          .setStyle(ButtonStyle.Success),

        new ButtonBuilder()
          .setCustomId("close_queue")
          .setLabel("Close")
          .setEmoji("🔒")
          .setStyle(ButtonStyle.Secondary)
      );

      const msg = await interaction.channel.send({
        embeds: [embed],
        components: [row1, row2, controls],
      });

      for (const queueName of Object.keys(queueData)) {
        let queue = await Queue.findOne({ queueName });

        if (!queue) {
          queue = await Queue.create({
            queueName,
            users: [],
            messageId: msg.id,
            channelId: interaction.channel.id,
            open: true,
          });
        }

        await updateQueueEmbed(client, queueName);
      }

      return interaction.reply({
        content: "✅ Queue setup complete.",
        ephemeral: true,
      });
    }
  }
});

client.login(process.env.TOKEN);
