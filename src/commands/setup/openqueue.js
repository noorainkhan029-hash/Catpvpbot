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
    .setDescription("Open a gamemode queue")
    .addStringOption(option =>
      option
        .setName("gamemode")
        .setDescription("Select gamemode")
        .setRequired(true)
        .addChoices(
          { name: "Sword", value: "Sword" },
          { name: "NethPot", value: "NethPot" },
          { name: "Crystal", value: "Crystal" },
          { name: "SMP", value: "SMP" },
          { name: "Axe", value: "Axe" },
          { name: "Mace", value: "Mace" },
          { name: "DiaSMP", value: "DiaSMP" }
        )
    ),

  async execute(interaction) {

    const gamemode = interaction.options.getString("gamemode");

    const embed = new EmbedBuilder()
      .setColor(0x00ff00)
      .setTitle(`✅ ${gamemode} Tester Available!`)
      .setDescription(
        `The queue is now open and updates in real-time.\n\n` +
        `📋 **Queue**\n` +
        `No players in queue.\n\n` +
        `🧑‍💻 **Active Tester**\n` +
        `${interaction.user}\n\n` +
        `🕒 **Last Refresh**\n` +
        `${new Date().toLocaleTimeString()}`
      )
      .setFooter({
        text: `${gamemode} Queue`
      });

    const row = new ActionRowBuilder()
      .addComponents(

        new ButtonBuilder()
          .setCustomId(`join_${gamemode}`)
          .setLabel("Join")
          .setStyle(ButtonStyle.Success),

        new ButtonBuilder()
          .setCustomId(`leave_${gamemode}`)
          .setLabel("Leave")
          .setStyle(ButtonStyle.Secondary),

        new ButtonBuilder()
          .setCustomId(`next_${gamemode}`)
          .setLabel("Next")
          .setStyle(ButtonStyle.Primary),

        new ButtonBuilder()
          .setCustomId(`close_${gamemode}`)
          .setLabel("Close")
          .setStyle(ButtonStyle.Danger)
      );

    await interaction.reply({
      content: `@here ${gamemode} queue is now open.`,
      embeds: [embed],
      components: [row]
    });
  }
};
