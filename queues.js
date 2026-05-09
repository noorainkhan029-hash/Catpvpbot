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
      .setCustomId("next_queue")
      .setLabel("Next")
      .setStyle(ButtonStyle.Primary),

    new ButtonBuilder()
      .setCustomId("close_queue")
      .setLabel("Close")
      .setStyle(ButtonStyle.Danger)
  );
}

function createQueueEmbed(queue) {

  return new EmbedBuilder()
    .setColor("Green")
    .setTitle(
      "✅ Sword Tester Available!"
    )
    .setDescription(
`📋 Queue
${
  queue.players.length
    ? queue.players
        .map(
          (p, i) =>
            `${i + 1}. ${p}`
        )
        .join("\n")
    : "No players yet."
}

🧑‍💻 Active Tester
${queue.tester || "None"}

🕒 Last Refresh
<t:${Math.floor(Date.now() / 1000)}:T>`
    )
    .setFooter({
      text:
        `PrimeTiers Queue | ${queue.players.length} Players`
    });
}

async function createQueuePanel(
  interaction
) {

  const queue = {
    players: [],
    tester: interaction.user.username
  };

  const msg =
    await interaction.channel.send({
      embeds: [
        createQueueEmbed(queue)
      ],
      components: [createButtons()]
    });

  queue.message = msg;

  queues[
    interaction.channel.id
  ] = queue;

  return interaction.reply({
    content:
      "✅ Queue panel created.",
    ephemeral: true
  });
}

async function handleQueueInteraction(
  interaction
) {

  const queue =
    queues[
      interaction.channel.id
    ];

  if (!queue) {
    return interaction.reply({
      content:
        "❌ Queue closed.",
      ephemeral: true
    });
  }

  // JOIN
  if (
    interaction.customId ===
    "join_queue"
  ) {

    if (
      queue.players.includes(
        interaction.user.username
      )
    ) {
      return interaction.reply({
        content:
          "❌ Already in queue.",
        ephemeral: true
      });
    }

    queue.players.push(
      interaction.user.username
    );
  }

  // LEAVE
  if (
    interaction.customId ===
    "leave_queue"
  ) {

    queue.players =
      queue.players.filter(
        p =>
          p !==
          interaction.user.username
      );
  }

  // NEXT
  if (
    interaction.customId ===
    "next_queue"
  ) {

    queue.players.shift();
  }

  // CLOSE
  if (
    interaction.customId ===
    "close_queue"
  ) {

    delete queues[
      interaction.channel.id
    ];

    await queue.message.edit({
      embeds: [
        new EmbedBuilder()
          .setColor("Red")
          .setTitle(
            "🔒 SWORD Queue Closed"
          )
          .setDescription(
            "This testing session has ended."
          )
      ],
      components: []
    });

    return interaction.reply({
      content:
        "❌ Queue closed.",
      ephemeral: true
    });
  }

  await queue.message.edit({
    embeds: [
      createQueueEmbed(queue)
    ],
    components: [createButtons()]
  });

  return interaction.reply({
    content: "✅ Updated.",
    ephemeral: true
  });
}

module.exports = {
  handleQueueInteraction,
  createQueuePanel
};
