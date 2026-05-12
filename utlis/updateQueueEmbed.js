const {
  EmbedBuilder,
  ActionRowBuilder,
  StringSelectMenuBuilder,
  ButtonBuilder,
  ButtonStyle
} = require("discord.js");

async function updateQueueEmbed(channel) {
  if (!channel) return;

  const embed = new EmbedBuilder()
    .setColor("#8b5cf6")
    .setTitle("🏆 PrimeTiers Queue")
    .setDescription(
      "⚔️ Select a queue below.\n\n🎮 Users are added in order.\n🧑‍⚖️ Only testers can use NEXT.\n⏳ Wait patiently for your turn."
    );

  const select = new StringSelectMenuBuilder()
    .setCustomId("queue_select")
    .setPlaceholder("⚔️ Select Queue")
    .addOptions([
      {
        label: "Sword",
        value: "sword",
        emoji: "⚔️"
      },
      {
        label: "Mace",
        value: "mace",
        emoji: "🪓"
      }
    ]);

  const row1 = new ActionRowBuilder().addComponents(select);

  const row2 = new ActionRowBuilder().addComponents(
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

  await channel.send({
    embeds: [embed],
    components: [row1, row2]
  });
}

module.exports = updateQueueEmbed;
