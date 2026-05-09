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
  if (!interaction.member.roles.cache.has(TESTER_ROLE_ID)) {
    return interaction.reply({
      content: "❌ Tester only command.",
      ephemeral: true
    });
  }

  const menu =
    new ActionRowBuilder().addComponents(
      new StringSelectMenuBuilder()
        .setCustomId("gamemode_select")
        .setPlaceholder("Select Gamemode")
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

  await interaction.reply({
    embeds: [
      new EmbedBuilder()
        .setColor("Blue")
        .setTitle("📋 PrimeTiers Testing Network")
        .setDescription(
          "✅ Register Profile\n\n✅ Select Gamemode\n\n✅ Wait for testers"
        )
    ],
    components: [menu]
  });
}

async function handleMenu(interaction) {
  const mode = interaction.values[0];

  queues[interaction.channel.id] = {
    mode,
    players: [],
    activeTester: interaction.user.id,
    closed: false,
    message: null
  };

  const msg = await interaction.channel.send({
    embeds: [createQueueEmbed(queues[interaction.channel.id])],
    components: [createButtons()]
  });

  queues[interaction.channel.id].message = msg;

  await interaction.reply({
    content: `✅ ${mode} queue created.`,
    ephemeral: true
  });
}

async function handleButtons(interaction) {
  const queue = queues[interaction.channel.id];

  if (!queue) {
    return interaction.reply({
      content: "❌ Queue not found.",
      ephemeral: true
    });
  }

  if (interaction.customId === "join") {

    if (
      interaction.member.roles.cache.has(TESTER_ROLE_ID)
    ) {
      return interaction.reply({
        content: "❌ Testers cannot join queue.",
        ephemeral: true
      });
    }

    if (queue.players.includes(interaction.user.id)) {
      return interaction.reply({
        content: "❌ Already in queue.",
        ephemeral: true
      });
    }

    queue.players.push(interaction.user.id);
  }

  if (interaction.customId === "leave") {
    queue.players =
      queue.players.filter(
        p => p !== interaction.user.id
      );
  }

  if (
    interaction.customId === "next"
  ) {
    if (
      !interaction.member.roles.cache.has(
        TESTER_ROLE_ID
      )
    ) {
      return interaction.reply({
        content: "❌ Tester only.",
        ephemeral: true
      });
    }

    if (queue.players.length === 0) {
      return interaction.reply({
        content: "❌ Queue empty.",
        ephemeral: true
      });
    }

    const nextPlayer = queue.players.shift();

    await interaction.channel.send(
      `✅ Next player: <@${nextPlayer}>`
    );
  }

  if (
    interaction.customId === "close"
  ) {
    if (
      !interaction.member.roles.cache.has(
        TESTER_ROLE_ID
      )
    ) {
      return interaction.reply({
        content: "❌ Tester only.",
        ephemeral: true
      });
    }

    queue.closed = true;

    const waitlistChannel =
      interaction.guild.channels.cache.get(
        WAITLIST_CHANNELS[queue.mode]
      );

    if (waitlistChannel) {
      await waitlistChannel.send({
        embeds: [
          new EmbedBuilder()
            .setColor("Red")
            .setTitle(
              `🔒 ${queue.mode.toUpperCase()} Queue Closed`
            )
            .setDescription(
              "This testing session has ended."
            )
        ]
      });
    }

    await interaction.message.delete();

    delete queues[interaction.channel.id];

    return interaction.reply({
      content: "❌ Queue closed.",
      ephemeral: true
    });
  }

  await queue.message.edit({
    embeds: [createQueueEmbed(queue)],
    components: [createButtons()]
  });

  return interaction.reply({
    content: "✅ Updated.",
    ephemeral: true
  });
}

module.exports = {
  queues,
  createQueue,
  handleMenu,
  handleButtons,

  queueCommand:
    new SlashCommandBuilder()
      .setName("queuepanel")
      .setDescription("Create queue")
};
