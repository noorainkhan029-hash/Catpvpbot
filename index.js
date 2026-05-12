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
  console.log(err);
});

client.once("ready", async () => {
  console.log(`✅ Logged in as ${client.user.tag}`);

  try {

    const channel = await client.channels.fetch(
      process.env.QUEUE_CHANNEL_ID
    );

    const embed = new EmbedBuilder()
      .setColor("#8b5cf6")
      .setTitle("🏆 PrimeTiers Queue")
      .setDescription(
        "⚔️ Select a queue below.\n\n🎮 Users are added in order.\n🧑‍⚖️ Only testers can use NEXT.\n⏳ Wait patiently for your turn."
      );

    const select = new StringSelectMenuBuilder()
      .setCustomId("queue_select")
      .setPlaceholder("⚔️ Select Queue")
      .addOptions([
        {
          label: "Sword",
          value: "sword",
          emoji: "⚔️"
        },
        {
          label: "Mace",
          value: "mace",
          emoji: "🪓"
        }
      ]);

    const row1 =
      new ActionRowBuilder().addComponents(select);

    const row2 =
      new ActionRowBuilder().addComponents(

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

    await channel.send({
      embeds: [embed],
      components: [row1, row2]
    });

    console.log("✅ Queue panel sent");

  } catch (err) {
    console.log(err);
  }
});

client.on(Events.InteractionCreate, async interaction => {

  if (interaction.isStringSelectMenu()) {

    if (interaction.customId === "queue_select") {

      const selected = interaction.values[0];

      let queue = await Queue.findOne({
        mode: selected
      });

      if (!queue) {

        queue = await Queue.create({
          mode: selected,
          users: []
        });
      }

      if (queue.users.includes(interaction.user.id)) {

        return interaction.reply({
          content: "❌ Already in queue.",
          ephemeral: true
        });
      }

      queue.users.push(interaction.user.id);

      await queue.save();

      return interaction.reply({
        content:
          `✅ Joined ${selected} queue.\n📍 Position: #${queue.users.length}`,
        ephemeral: true
      });
    }
  }

  if (interaction.isButton()) {

    if (interaction.customId === "leave_queue") {

      const queues = await Queue.find();

      for (const queue of queues) {

        queue.users =
          queue.users.filter(
            id => id !== interaction.user.id
          );

        await queue.save();
      }

      return interaction.reply({
        content: "📤 Left queue.",
        ephemeral: true
      });
    }

    if (interaction.customId === "close_queue") {

      await Queue.deleteMany({});

      return interaction.reply({
        content: "🔒 Queue closed.",
        ephemeral: true
      });
    }

    if (interaction.customId === "next_queue") {

      const queue =
        await Queue.findOne({ mode: "sword" });

      if (!queue || queue.users.length === 0) {

        return interaction.reply({
          content: "❌ Queue empty.",
          ephemeral: true
        });
      }

      const nextUser = queue.users.shift();

      await queue.save();

      return interaction.reply({
        content:
          `🎉 <@${nextUser}> is next.`,
        allowedMentions: {
          parse: ["users"]
        }
      });
    }
  }
});

client.login(process.env.TOKEN);
