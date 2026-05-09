const {
  SlashCommandBuilder,
  EmbedBuilder,
  ActionRowBuilder,
  StringSelectMenuBuilder
} = require("discord.js");

const {
  TESTER_ROLE_ID,
  WAITLIST_CHANNELS
} = require("./config");

const {
  createQueueEmbed,
  createButtons
} = require("./utils");

const queues = {};

async function createQueue(interaction) {

  if (
    !interaction.member.roles.cache.has(
      TESTER_ROLE_ID
    )
  ) {
    return interaction.reply({
      content: "❌ Tester only command.",
      ephemeral: true
    });
  }

  const menu =
    new ActionRowBuilder().addComponents(
      new StringSelectMenuBuilder()
        .setCustomId("gamemode_select")
        .setPlaceholder(
          "Select Gamemode"
        )
        .addOptions([
          {
            label: "Sword",
            value: "sword",
            description:
              "Join sword waitlist"
          },
          {
            label: "Crystal",
            value: "crystal",
            description:
              "Join crystal waitlist"
          },
          {
            label: "Nethpot",
            value: "nethpot",
            description:
              "Join nethpot waitlist"
          },
          {
            label: "Axe",
            value: "axe",
            description:
              "Join axe waitlist"
          },
          {
            label: "Mace",
            value: "mace",
            description:
              "Join mace waitlist"
          },
          {
            label: "SMP",
            value: "smp",
            description:
              "Join smp waitlist"
          },
          {
            label: "Spear Mace",
            value: "spearmace",
            description:
              "Join spear mace waitlist"
          }
        ])
    );

  await interaction.reply({
    embeds: [
      new EmbedBuilder()
        .setColor("Blue")
        .setTitle(
          "📋 PrimeTiers Testing Network"
        )
        .setDescription(
`✅ Register Profile

✅ Select Gamemode

✅ Wait for testers`
        )
    ],
    components: [menu]
  });
}

async function handleMenu(
  interaction
) {

  const mode =
    interaction.values[0];

  if (
    queues[interaction.channel.id]
  ) {
    return interaction.reply({
      content:
        "❌ Queue already exists in this channel.",
      ephemeral: true
    });
  }

  queues[interaction.channel.id] = {
    mode,
    players: [],
    activeTester:
      interaction.user.id,
    closed: false,
    message: null
  };

  const msg =
    await interaction.channel.send({
      embeds: [
        createQueueEmbed(
          queues[
            interaction.channel.id
          ]
        )
      ],
      components: [createButtons()]
    });

  queues[
    interaction.channel.id
  ].message = msg;

  await interaction.reply({
    content:
      `✅ ${mode} queue created.`,
    ephemeral: true
  });
}

async function handleButtons(
  interaction
) {

  const queue =
    queues[
      interaction.channel.id
    ];

  if (!queue) {
    return interaction.reply({
      content:
        "❌ Queue not found.",
      ephemeral: true
    });
  }

  if (
    interaction.customId ===
    "join"
  ) {

    if (
      interaction.member.roles.cache.has(
        TESTER_ROLE_ID
      )
    ) {
      return interaction.reply({
        content:
          "❌ Testers cannot join queue.",
        ephemeral: true
      });
    }

    if (
      queue.players.includes(
        interaction.user.id
      )
    ) {
      return interaction.reply({
        content:
          "❌ Already in queue.",
        ephemeral: true
      });
    }

    queue.players.push(
      interaction.user.id
    );

    await interaction.reply({
      content:
        "✅ Joined queue.",
      ephemeral: true
    });
  }

  else if (
    interaction.customId ===
    "leave"
  ) {

    queue.players =
      queue.players.filter(
        p =>
          p !==
          interaction.user.id
      );

    await interaction.reply({
      content:
        "✅ Left queue.",
      ephemeral: true
    });
  }

  else if (
    interaction.customId ===
    "next"
  ) {

    if (
      !interaction.member.roles.cache.has(
        TESTER_ROLE_ID
      )
    ) {
      return interaction.reply({
        content:
          "❌ Tester only.",
        ephemeral: true
      });
    }

    if (
      queue.players.length ===
      0
    ) {
      return interaction.reply({
        content:
          "❌ Queue empty.",
        ephemeral: true
      });
    }

    const nextPlayer =
      queue.players.shift();

    await interaction.channel.send(
      `✅ Next player: <@${nextPlayer}>`
    );

    await interaction.reply({
      content:
        "✅ Next player selected.",
      ephemeral: true
    });
  }

  else if (
    interaction.customId ===
    "close"
  ) {

    if (
      !interaction.member.roles.cache.has(
        TESTER_ROLE_ID
      )
    ) {
      return interaction.reply({
        content:
          "❌ Tester only.",
        ephemeral: true
      });
    }

    queue.closed = true;

    const waitlistChannel =
      interaction.guild.channels.cache.get(
        WAITLIST_CHANNELS[
          queue.mode
        ]
      );

    if (
      waitlistChannel
    ) {

      await waitlistChannel.send({
        embeds: [
          new EmbedBuilder()
            .setColor("Red")
            .setTitle(
              `🔒 ${queue.mode.toUpperCase()} Queue Closed`
            )
            .setDescription(
`This testing session has ended.

Thank you for testing!`
            )
        ]
      });
    }

    await queue.message.delete();

    delete queues[
      interaction.channel.id
    ];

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
}

module.exports = {
  queues,
  createQueue,
  handleMenu,
  handleButtons,

  queueCommand:
    new SlashCommandBuilder()
      .setName(
        "queuepanel"
      )
      .setDescription(
        "Create queue panel"
      )
};
