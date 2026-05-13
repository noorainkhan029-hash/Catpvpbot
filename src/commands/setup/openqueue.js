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
    .setDescription("Open queue")
    .addStringOption(option =>
      option
        .setName("gamemode")
        .setDescription("Gamemode")
        .setRequired(true)
        .addChoices(
          { name: "Sword", value: "sword" },
          { name: "Nethpot", value: "nethpot" },
          { name: "Crystal", value: "crystal" },
          { name: "Axe", value: "axe" }
        )
    ),

  async execute(interaction) {

    const gamemode =
      interaction.options.getString(
        "gamemode"
      );

    const embed =
      new EmbedBuilder()
        .setColor("Green")
        .setTitle(
          `✅ ${gamemode} Tester Available!`
        )
        .setDescription(
`The queue is now open and updates in real-time.`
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
          .setStyle(ButtonStyle.Danger),

        new ButtonBuilder()
          .setCustomId(
            `next_${interaction.user.id}`
          )
          .setLabel("Next")
          .setStyle(ButtonStyle.Primary)
      );

    await interaction.reply({
      embeds: [embed],
      components: [buttons]
    });

  }
};
