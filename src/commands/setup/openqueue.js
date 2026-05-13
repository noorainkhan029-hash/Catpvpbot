const {
    SlashCommandBuilder,
    EmbedBuilder,
    ActionRowBuilder,
    StringSelectMenuBuilder
} = require("discord.js");

module.exports = {

    data: new SlashCommandBuilder()
        .setName("openqueue")
        .setDescription("Open a waitlist queue"),

    async execute(interaction) {

        try {

            const menu =
                new StringSelectMenuBuilder()
                .setCustomId("open_queue_select")
                .setPlaceholder(
                    "Select gamemode"
                )
                .addOptions([
                    {
                        label: "Sword",
                        value: "sword"
                    },
                    {
                        label: "Axe",
                        value: "axe"
                    },
                    {
                        label: "Crystal",
                        value: "crystal"
                    },
                    {
                        label: "SMP",
                        value: "smp"
                    },
                    {
                        label: "Netherpot",
                        value: "nethpot"
                    },
                    {
                        label: "Mace",
                        value: "mace"
                    },
                    {
                        label: "Spear & Mace",
                        value: "spearmace"
                    }
                ]);

            const row =
                new ActionRowBuilder()
                .addComponents(menu);

            const embed =
                new EmbedBuilder()
                .setTitle(
                    "⚔️ Open Queue"
                )
                .setDescription(
                    "Select a gamemode below to open the queue."
                )
                .setColor("Red");

            await interaction.reply({

                embeds: [embed],
                components: [row]

            });

        } catch (err) {

            console.log(err);

            if (
                interaction.replied ||
                interaction.deferred
            ) {

                await interaction.followUp({

                    content:
                        `❌ ${err.message}`,

                    ephemeral: true
                });

            } else {

                await interaction.reply({

                    content:
                        `❌ ${err.message}`,

                    ephemeral: true
                });
            }
        }
    }
};
