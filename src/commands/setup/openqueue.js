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
    .setDescription("Open queue"),

  async execute(interaction) {

    try {

      const embed = new EmbedBuilder()
        .setColor(0x00ff00)
        .setTitle("✅ Sword Tester Available!")
        .setDescription("Queue is now open.");

      const row = new ActionRowBuilder()
        .addComponents(
          new ButtonBuilder()
            .setCustomId("join_queue")
            .setLabel("Join")
            .setStyle(ButtonStyle.Success),

          new ButtonBuilder()
            .setCustomId("next_queue")
            .setLabel("Next")
            .setStyle(ButtonStyle.Primary)
        );

      await interaction.reply({
        embeds: [embed],
        components: [row]
      });

    } catch (err) {

      console.log(err);

      if (!interaction.replied) {
        await interaction.reply({
          content: "Error happened.",
          ephemeral: true
        });
      }
    }
  }
};
