module.exports = {
  name: "ping",
  description: "Check bot ping",

  async execute(interaction) {

    await interaction.reply({
      content: "🏓 Pong! Bot is online.",
      ephemeral: true
    });

  }
};
