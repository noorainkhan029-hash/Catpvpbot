const {
    Events
} = require("discord.js");

module.exports = {

    name: Events.InteractionCreate,

    async execute(interaction, client) {

        // =========================
        // SLASH COMMANDS
        // =========================

        if (interaction.isChatInputCommand()) {

            const command =
                client.commands.get(
                    interaction.commandName
                );

            if (!command) return;

            try {

                // IMPORTANT FIX
                await command.execute(
                    interaction,
                    client
                );

            } catch (err) {

                console.log(err);

                if (
                    interaction.replied ||
                    interaction.deferred
                ) {

                    await interaction.followUp({

                        content:
                            "❌ Command crashed.",

                        ephemeral: true
                    });

                } else {

                    await interaction.reply({

                        content:
                            "❌ Command crashed.",

                        ephemeral: true
                    });
                }
            }
        }

        // =========================
        // BUTTONS / DROPDOWNS
        // =========================

        if (
            interaction.isButton() ||
            interaction.isStringSelectMenu() ||
            interaction.isModalSubmit()
        ) {

            try {

                const event =
                    require("./interactions");

                await event.execute(
                    interaction,
                    client
                );

            } catch (err) {

                console.log(err);

                if (
                    interaction.replied ||
                    interaction.deferred
                ) return;

                await interaction.reply({

                    content:
                        "❌ Interaction crashed.",

                    ephemeral: true
                });
            }
        }
    }
};
