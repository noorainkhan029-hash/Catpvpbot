const {
  EmbedBuilder,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle
} = require("discord.js");

function createQueueEmbed(queueData) {
  return new EmbedBuilder()
    .setColor("Green")
    .setTitle(`✅ ${queueData.mode.toUpperCase()} Tester Available!`)
    .setDescription("The queue is now open and updates in real-time.")
    .addFields(
      {
        name: "📋 Queue",
        value:
          queueData.players.length > 0
            ? queueData.players
                .map((p, i) => `${i + 1}. <@${p}>`)
                .join("\n")
            : "No players yet."
      },
      {
        name: "🧑‍💻 Active Tester",
        value: queueData.activeTester
          ? `<@${queueData.activeTester}>`
          : "None"
      },
      {
        name: "🕒 Last Refresh",
        value: `<t:${Math.floor(Date.now() / 1000)}:T>`
      }
    )
    .setFooter({
      text: `PrimeTiers Queue | ${queueData.players.length} Players`
    });
}

function createButtons() {
  return new ActionRowBuilder().addComponents(
    new ButtonBuilder()
      .setCustomId("join")
      .setLabel("Join")
      .setStyle(ButtonStyle.Success),

    new ButtonBuilder()
      .setCustomId("leave")
      .setLabel("Leave")
      .setStyle(ButtonStyle.Secondary),

    new ButtonBuilder()
      .setCustomId("next")
      .setLabel("Next")
      .setStyle(ButtonStyle.Primary),

    new ButtonBuilder()
      .setCustomId("close")
      .setLabel("Close")
      .setStyle(ButtonStyle.Danger)
  );
}

module.exports = {
  createQueueEmbed,
  createButtons
};
