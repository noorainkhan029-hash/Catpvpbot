require("dotenv").config();

const {
  Client,
  GatewayIntentBits,
  Partials,
  EmbedBuilder,
  ActionRowBuilder,
  StringSelectMenuBuilder,
  ButtonBuilder,
  ButtonStyle,
  Events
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
    GatewayIntentBits.MessageContent
  ],
  partials: [Partials.Channel]
});

mongoose.connect(process.env.MONGO_URI)
.then(() => {
  console.log("✅ MongoDB Connected");
})
.catch((err) => {
  console.log("❌ MongoDB Error:", err);
});

client.once("ready", async () => {
  console.log(`✅ Logged in as ${client.user.tag}`);

  try {
    const channel = await client.channels.fetch(process.env.QUEUE_CHANNEL_ID);

    if (channel) {
      await updateQueueEmbed(channel);
      console.log("✅ Queue embed sent");
    }
  } catch (err) {
    console.log("❌ Queue Embed Error:", err);
  }
});

client.on(Events.InteractionCreate, async interaction => {

  if (interaction.isStringSelectMenu()) {

    if (interaction.customId === "queue_select") {

      const selected = interaction.values[0];

      let queue = await Queue.findOne({ mode: selected });

      if (!queue) {
        queue = await Queue.create({
          mode: selected,
          users: []
        });
      }

      if (queue.users.includes(interaction.user.id)) {
        return interaction.reply({
          content: "❌ You are already in this queue.",
          ephemeral: true
        });
      }

      queue.users.push(interaction.user.id);

      await queue.save();

      return interaction.reply({
        content: `✅ Joined ${selected} queue.\n📍 Position: #${queue.users.length}`,
        ephemeral: true
      });
    }
  }

  if (interaction.isButton()) {

    if (interaction.customId === "leave_queue") {

      const queues = await Queue.find();

      let removed = false;

      for (const queue of queues) {

        if (queue.users.includes(interaction.user.id)) {

          queue.users = queue.users.filter(
            id => id !== interaction.user.id
          );

          await queue.save();

          removed = true;
        }
      }

      if (!removed) {
        return interaction.reply({
          content: "❌ You are not in any queue.",
          ephemeral: true
        });
      }

      return interaction.reply({
        content: "📤 You left the queue.",
        ephemeral: true
      });
    }

    if (interaction.customId === "next_queue") {

      if (!interaction.member.permissions.has("Administrator")) {
        return interaction.reply({
          content: "❌ Only testers/admins can use this.",
          ephemeral: true
        });
      }

      const queue = await Queue.findOne({ mode: "sword" });

      if (!queue || queue.users.length === 0) {
        return interaction.reply({
          content: "❌ Queue is empty.",
          ephemeral: true
        });
      }

      const nextUser = queue.users.shift();

      await queue.save();

      return interaction.reply({
        content: `🎉 <@${nextUser}> is next for testing.`,
        allowedMentions: { parse: ["users"] }
      });
    }

    if (interaction.customId === "close_queue") {

      if (!interaction.member.permissions.has("Administrator")) {
        return interaction.reply({
          content: "❌ Only admins can close queues.",
          ephemeral: true
        });
      }

      await Queue.deleteMany({});

      return interaction.reply({
        content: "🔒 All queues closed.",
        ephemeral: true
      });
    }
  }
});

client.login(process.env.TOKEN);
