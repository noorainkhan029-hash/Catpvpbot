const {
  SlashCommandBuilder,
  EmbedBuilder,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
} = require("discord.js");

const Queue = require("../../models/Queue.js");
const User = require("../../models/User.js");

module.exports = {
  data: new SlashCommandBuilder()
    .setName("openqueue")
    .setDescription("Open a queue")
    .addStringOption(option =>
      option
        .setName("gamemode")
        .setDescription("Select gamemode")
        .setRequired(true)
        .addChoices(
          { name: "⚔️ Sword", value: "sword" },
          { name: "🪓 Axe", value: "axe" },
          { name: "🏹 SMP", value: "smp" },
          { name: "💎 Crystal", value: "crystal" },
          { name: "🔱 Nethpot", value: "nethpot" },
          { name: "🛡️ Mace", value: "mace" }
        )
    ),

  async execute(interaction) {

    const gamemode = interaction.options.getString("gamemode");

    const existingQueue = await Queue.findOne({ gamemode });

    if (existingQueue) {
      return interaction.reply({
        content: "❌ Queue already open.",
        ephemeral: true,
      });
    }

    await Queue.create({
      gamemode,
      players: [],
      activeTester: interaction.user.id,
      openedAt: Date.now(),
    });

    const embed = new EmbedBuilder()
      .setColor("#57F287")
      .setTitle(`✅ ${gamemode.toUpperCase()} Queue Open`)
      .setDescription(
        `📋 Queue\nNo players yet.\n\n🧑‍💻 Active Tester\n<@${interaction.user.id}>`
      )
      .setFooter({
        text: "Queue System",
      })
      .setTimestamp();

    const buttons = new ActionRowBuilder().addComponents(
      new ButtonBuilder()
        .setCustomId(`join_${gamemode}`)
        .setLabel("Join")
        .setStyle(ButtonStyle.Success),

      new ButtonBuilder()
        .setCustomId(`leave_${gamemode}`)
        .setLabel("Leave")
        .setStyle(ButtonStyle.Danger),

      new ButtonBuilder()
        .setCustomId(`next_${gamemode}`)
        .setLabel("Next")
        .setStyle(ButtonStyle.Primary),

      new ButtonBuilder()
        .setCustomId(`close_${gamemode}`)
        .setLabel("Close")
        .setStyle(ButtonStyle.Secondary)
    );

    await interaction.reply({
      content: "@here",
      embeds: [embed],
      components: [buttons],
    });
  },
};
