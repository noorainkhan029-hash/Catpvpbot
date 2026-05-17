module.exports = {

  name: "messageCreate",

  async execute(message) {

    if (message.author.bot) return;

    // !panel command is handled in src/commands/setup/panel.js
    // Prevent duplicate register panels
  }
};
