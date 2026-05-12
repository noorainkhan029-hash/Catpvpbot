const { EmbedBuilder } = require("discord.js");

module.exports = {
  queueEmbed: () => {
    return new EmbedBuilder()
      .setColor("#8b5cf6")
      .setTitle("🏆 PrimeTiers Queue")
      .setDescription(
        [
          "⚔️ Select a queue below.",
          "",
          "🎮 Users are added in order.",
          "🧑‍⚖️ Only testers can use NEXT.",
          "⏳ Wait patiently for your turn."
        ].join("\n")
      )
      .setFooter({ text: "PrimeTiers System" });
  }
};
