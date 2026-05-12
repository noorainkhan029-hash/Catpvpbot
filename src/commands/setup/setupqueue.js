const {
  SlashCommandBuilder,
  ActionRowBuilder,
  StringSelectMenuBuilder,
  ButtonBuilder,
  ButtonStyle
} = require("discord.js");

const { queueEmbed } = require("../../config/embeds");

module.exports = {
  data: new SlashCommandBuilder()
    .setName("setupqueue")
    .setDescription("Setup the PrimeTiers queue panel"),

  async execute(interaction) {

    const menu = new StringSelectMenuBuilder()
      .setCustomId("queue_select")
      .setPlaceholder("⚔️ Select Queue")
      .addOptions([
        {
          label: "NoDebuff",
          description: "Join NoDebuff Queue",
          value: "nodebuff"
        },
        {
          label: "Crystal",
          description: "Join Crystal Queue",
          value: "crystal"
        },
        {
          label: "Sword",
          description: "Join Sword Queue",
          value: "sword"
        }
      ]);

    const buttons = new ActionRowBuilder().addComponents(
      new ButtonBuilder()
        .setCustomId("leave_queue")
        .setLabel("Leave")
        .setEmoji("📤")
        .setStyle(ButtonStyle.Secondary),

      new ButtonBuilder()
        .setCustomId("next_queue")
        .setLabel("Next")
        .setEmoji("⏭️")
        .setStyle(ButtonStyle.Success),

      new ButtonBuilder()
        .setCustomId("close_queue")
        .setLabel("Close")
        .setEmoji("🔒")
        .setStyle(ButtonStyle.Danger)
    );

    const row = new ActionRowBuilder().addComponents(menu);

    await interaction.reply({
      embeds: [queueEmbed()],
      components: [row, buttons]
    });
  }
};
