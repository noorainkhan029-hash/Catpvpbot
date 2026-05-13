const {
    SlashCommandBuilder,
    EmbedBuilder
} = require("discord.js");

module.exports = {

    data: new SlashCommandBuilder()
        .setName("openqueue")
        .setDescription("Open sword waitlist queue"),

    async execute(interaction) {

        try {

            const embed =
                new EmbedBuilder()
                .setColor("Red")
                .setTitle("⚔️ Sword Queue Open")
                .setDescription(
                    "✅ Sword queue is now OPEN.\n\nPlayers can now join the waitlist."
                );

            await interaction.reply({
                embeds: [embed]
            });

        } catch (err) {

            console.log(err);

            await interaction.reply({

                content:
                    `❌ ${err.message}`,

                ephemeral: true
            });
        }
    }
};
