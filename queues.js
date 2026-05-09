const {
  EmbedBuilder,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle
} = require("discord.js");

const queues = {};

function createButtons() {
  return new ActionRowBuilder().addComponents(
    new ButtonBuilder()
      .setCustomId("join_queue")
      .setLabel("Join")
      .setStyle(ButtonStyle.Success),

    new ButtonBuilder()
      .setCustomId("leave_queue")
      .setLabel("Leave")
      .setStyle(ButtonStyle.Secondary),

    new ButtonBuilder()
      .setCustomId("close_queue")
      .setLabel("Close")
      .setStyle(ButtonStyle.Danger)
  );
}

function createEmbed(queue) {
  return new EmbedBuilder()
    .setColor("Green")
    .setTitle(`✅ ${queue.mode.toUpperCase()} Tester Available!`)
    .setDescription(
      queue.players.length
        ? queue.players.map((x, i) => `${i + 1}. <@${x}>`).join("\n")
        : "No players yet."
    )
    .setFooter({
      text: `PrimeTiers Queue | ${queue.players.length} Players`
    });
}

async function createQueue(channel, mode, user) {
  if (queues[channel.id]) return;

  const queue = {
    mode,
    players: [],
    owner: user.id
  };

  const msg = await channel.send({
    embeds: [createEmbed(queue)],
    components: [createButtons()]
  });

  queue.message = msg;

  queues[channel.id] = queue;
}

async function handleButtons(interaction) {
  const queue = queues[interaction.channel.id];

  if (!queue) {
    return interaction.reply({
      content: "❌ Queue not found.",
      ephemeral: true
    });
  }

  if (interaction.customId === "join_queue") {
    if (!queue.players.includes(interaction.user.id)) {
      queue.players.push(interaction.user.id);
    }
  }

  if (interaction.customId === "leave_queue") {
    queue.players = queue.players.filter(
      x => x !== interaction.user.id
    );
  }

  if (interaction.customId === "close_queue") {
    if (interaction.user.id !== queue.owner) {
      return interaction.reply({
        content: "❌ Only tester can close queue.",
        ephemeral: true
      });
    }

    delete queues[interaction.channel.id];

    await interaction.message.delete().catch(() => {});

    return interaction.reply({
      content: "✅ Queue closed.",
      ephemeral: true
    });
  }

  await queue.message.edit({
    embeds: [createEmbed(queue)],
    components: [createButtons()]
  });

  await interaction.reply({
    content: "✅ Queue updated.",
    ephemeral: true
  });
}

module.exports = {
  createQueue,
  handleButtons
};
