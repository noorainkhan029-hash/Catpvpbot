const {
  EmbedBuilder,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  StringSelectMenuBuilder
} = require("discord.js");

const queues = {};

function createButtons() {

  return new ActionRowBuilder()
    .addComponents(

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
      `✅ ${queue.mode.toUpperCase()} Tester Available!`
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
${queue.tester}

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

  // PREVENT DUPLICATE
  if (
    queues[
      interaction.channel.id
    ]
  ) {

    return interaction.reply({
      content:
        "❌ Queue already exists in this channel.",
      ephemeral: true
    });
  }

  const menu =
    new ActionRowBuilder()
      .addComponents(

        new StringSelectMenuBuilder()
          .setCustomId(
            "queue_gamemode_select"
          )
          .setPlaceholder(
            "Select Gamemode"
          )
          .addOptions([
            {
              label: "Sword",
              value: "sword"
            },
            {
              label: "Crystal",
              value: "crystal"
            },
            {
              label: "Nethpot",
              value: "nethpot"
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
              label: "SMP",
              value: "smp"
            },
            {
              label: "Spear Mace",
              value: "spearmace"
            }
          ])
      );

  return interaction.reply({
    content:
      "Select queue gamemode.",
    components: [menu],
    ephemeral: true
  });
}

async function handleQueueInteraction(
  interaction
) {

  // CREATE QUEUE
  if (
    interaction.isStringSelectMenu() &&
    interaction.customId ===
      "queue_gamemode_select"
  ) {

    await interaction.deferReply({
      ephemeral: true
    });

    const mode =
      interaction.values[0];

    const queue = {
      mode,
      players: [],
      tester:
        interaction.user.username
    };

    const msg =
      await interaction.channel.send({
        embeds: [
          createQueueEmbed(queue)
        ],
        components: [
          createButtons()
        ]
      });

    queue.message = msg;

    queues[
      interaction.channel.id
    ] = queue;

    return interaction.editReply({
      content:
        `✅ ${mode} queue created.`
    });
  }

  const queue =
    queues[
      interaction.channel.id
    ];

  // EXPIRED QUEUE
  if (!queue) {

    return interaction.reply({
      content:
        "⚠️ This queue is expired. Create a new one.",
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
            `🔒 ${queue.mode.toUpperCase()} Queue Closed`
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

  // UPDATE
  await queue.message.edit({
    embeds: [
      createQueueEmbed(queue)
    ],
    components: [
      createButtons()
    ]
  });

  return interaction.reply({
    content:
      "✅ Queue updated.",
    ephemeral: true
  });
}

module.exports = {
  handleQueueInteraction,
  createQueuePanel
};
