module.exports = {
  name: "interactionCreate",

  async execute(interaction) {

    /* =========================
       SLASH COMMANDS
    ========================= */

    if (interaction.isChatInputCommand()) {

      const command = interaction.client.commands.get(interaction.commandName);

      if (!command) return;

      try {
        await command.execute(interaction);
      } catch (err) {
        console.log(err);

        if (interaction.replied || interaction.deferred) {
          await interaction.followUp({
            content: "❌ Error while executing command.",
            ephemeral: true
          });
        } else {
          await interaction.reply({
            content: "❌ Error while executing command.",
            ephemeral: true
          });
        }
      }
    }

    /* =========================
       BUTTONS
    ========================= */

    if (interaction.isButton()) {

      const customId = interaction.customId;

      console.log(`🔘 Button clicked: ${customId}`);

    }

    /* =========================
       STRING SELECT MENU
    ========================= */

    if (interaction.isStringSelectMenu()) {

      console.log(`📋 Menu selected: ${interaction.customId}`);

    }

  }
};
