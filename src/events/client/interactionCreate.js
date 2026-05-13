module.exports = {
  name: "interactionCreate",

  async execute(interaction, client) {

    if (!interaction.isChatInputCommand()) return;

    const command = client.commands.get(interaction.commandName);

    if (!command) {
      console.log("Command not found");
      return;
    }

    try {

      await command.execute(interaction);

    } catch (error) {

      console.log(error);

      if (interaction.replied || interaction.deferred) {
        await interaction.followUp({
          content: "Error executing command.",
          ephemeral: true
        });
      } else {
        await interaction.reply({
          content: "Error executing command.",
          ephemeral: true
        });
      }
    }
  }
};
