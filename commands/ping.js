module.exports = {
  name: "ping",

  async execute(interaction) {

    await interaction.reply({
      content: "🏓 Pong! Bot is working.",
      ephemeral: true
    });

  }
};
