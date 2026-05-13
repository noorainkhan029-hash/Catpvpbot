const {
  SlashCommandBuilder,
  EmbedBuilder,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle
} = require("discord.js");

module.exports = {
  data: new SlashCommandBuilder()
    .setName("openqueue")
    .setDescription("Open sword queue"),

  async execute(interaction) {

    const embed = new EmbedBuilder()
      .setColor("Green")
      .setTitle("✅ Sword Tester Available!")
      .setDescription(
        "The queue is now open and updates in real-time.\n\n" +
        "📋 **Queue**\n" +
        "No players in queue.\n\n" +
        "🧑‍💻 **Active Tester**\n" +
        `${interaction.user}\n\n` +
        "🕒 **Last Refresh**\n" +
        `${new Date().toLocaleTimeString()}`
      );

    const buttons =
      new ActionRowBuilder().addComponents(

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

    await interaction.reply({
      content: "@here sword queue is now open.",
      embeds: [embed],
      components: [buttons]
    });
  }
};
