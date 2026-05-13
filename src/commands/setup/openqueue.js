const {
    SlashCommandBuilder,
    EmbedBuilder,
    ActionRowBuilder,
    ButtonBuilder,
    ButtonStyle
} = require("discord.js");

const queues = {};

const configs = {

    sword: {
        channel: "1501876088605773934",
        name: "Sword"
    },

    axe: {
        channel: "1501875962655146014",
        name: "Axe"
    },

    crystal: {
        channel: "1501875818224423093",
        name: "Crystal"
    },

    smp: {
        channel: "1501876179043483648",
        name: "SMP"
    },

    nethpot: {
        channel: "1501875903846682634",
        name: "NetherPot"
    },

    mace: {
        channel: "1501876037443911800",
        name: "Mace"
    },

    spearmace: {
        channel: "1501878748285239346",
        name: "Spear & Mace"
    }
};

module.exports = {

    data: new SlashCommandBuilder()

        .setName("openqueue")
        .setDescription("Open a queue")

        .addStringOption(option =>

            option
            .setName("gamemode")
            .setDescription("Select gamemode")
            .setRequired(true)

            .addChoices(

                { name: "Sword", value: "sword" },
                { name: "Axe", value: "axe" },
                { name: "Crystal", value: "crystal" },
                { name: "SMP", value: "smp" },
                { name: "NetherPot", value: "nethpot" },
                { name: "Mace", value: "mace" },
                { name: "Spear & Mace", value: "spearmace" }

            )
        ),

    async execute(interaction) {

        try {

            const gamemode =
                interaction.options.getString(
                    "gamemode"
                );

            const config =
                configs[gamemode];

            if (!config) {

                return interaction.reply({

                    content:
                        "❌ Invalid gamemode.",

                    ephemeral: true
                });
            }

            const channel =
                interaction.guild.channels.cache.get(
                    config.channel
                );

            if (!channel) {

                return interaction.reply({

                    content:
                        "❌ Queue channel not found.",

                    ephemeral: true
                });
            }

            if (!queues[gamemode]) {
                queues[gamemode] = [];
            }

            const embed =
                new EmbedBuilder()

                .setColor("Green")

                .setTitle(
                    `✅ ${config.name} Tester Available!`
                )

                .setDescription(
                    `The queue is now open and updates in real-time.`
                )

                .addFields(

                    {
                        name: "📋 Queue",
                        value:
                            "No players in queue.",
                    },

                    {
                        name: "🧑‍💻 Active Tester",
                        value: "None"
                    },

                    {
                        name: "🕒 Last Refresh",
                        value:
                            `<t:${Math.floor(Date.now()/1000)}:T>`
                    }
                );

            const row =
                new ActionRowBuilder()

                .addComponents(

                    new ButtonBuilder()
                    .setCustomId(
                        `join_${gamemode}`
                    )
                    .setLabel("Join")
                    .setStyle(
                        ButtonStyle.Success
                    ),

                    new ButtonBuilder()
                    .setCustomId(
                        `leave_${gamemode}`
                    )
                    .setLabel("Leave")
                    .setStyle(
                        ButtonStyle.Secondary
                    ),

                    new ButtonBuilder()
                    .setCustomId(
                        `next_${gamemode}`
                    )
                    .setLabel("Next")
                    .setStyle(
                        ButtonStyle.Primary
                    ),

                    new ButtonBuilder()
                    .setCustomId(
                        `close_${gamemode}`
                    )
                    .setLabel("Close")
                    .setStyle(
                        ButtonStyle.Danger
                    )
                );

            await channel.send({

                content:
                    `@here ${config.name} queue is now open.`,

                embeds: [embed],
                components: [row]
            });

            await interaction.reply({

                content:
                    `✅ Opened ${config.name} queue.`,

                ephemeral: true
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
