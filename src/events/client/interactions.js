const {
    Events,
    EmbedBuilder,
    ActionRowBuilder,
    StringSelectMenuBuilder
} = require("discord.js");

module.exports = {
    name: Events.InteractionCreate,

    async execute(interaction) {

        // =========================
        // BUTTONS ONLY
        // =========================

        if (!interaction.isButton()) return;

        // =========================
        // JOIN
        // =========================

        if (interaction.customId.startsWith("join_")) {

            const embed = interaction.message.embeds[0];

            let queueField = embed.fields.find(f =>
                f.name.includes("Queue")
            );

            let queueText = queueField.value;

            let players = [];

            if (queueText !== "No players in queue.") {
                players = queueText
                    .split("\n")
                    .map(x => x.replace(/^\d+\.\s*/, "").trim());
            }

            const mention = `<@${interaction.user.id}>`;

            if (players.includes(mention)) {
                return interaction.reply({
                    content: "❌ Already in queue.",
                    ephemeral: true
                });
            }

            players.push(mention);

            const newQueue = players
                .map((p, i) => `${i + 1}. ${p}`)
                .join("\n");

            const testerField = embed.fields.find(f =>
                f.name.includes("Active Tester")
            );

            const testerValue = testerField.value;

            const newEmbed = EmbedBuilder.from(embed)
                .setFields(
                    {
                        name: "📋 Queue",
                        value: newQueue
                    },
                    {
                        name: "👨‍💻 Active Tester",
                        value: testerValue
                    },
                    {
                        name: "🕒 Last Refresh",
                        value: `<t:${Math.floor(Date.now() / 1000)}:T>`
                    }
                );

            return interaction.update({
                embeds: [newEmbed]
            });
        }

        // =========================
        // LEAVE
        // =========================

        if (interaction.customId.startsWith("leave_")) {

            const embed = interaction.message.embeds[0];

            let queueField = embed.fields.find(f =>
                f.name.includes("Queue")
            );

            let queueText = queueField.value;

            if (queueText === "No players in queue.") {
                return interaction.reply({
                    content: "❌ Queue empty.",
                    ephemeral: true
                });
            }

            let players = queueText
                .split("\n")
                .map(x => x.replace(/^\d+\.\s*/, "").trim());

            const mention = `<@${interaction.user.id}>`;

            players = players.filter(p => p !== mention);

            const newQueue =
                players.length > 0
                    ? players.map((p, i) => `${i + 1}. ${p}`).join("\n")
                    : "No players in queue.";

            const testerField = embed.fields.find(f =>
                f.name.includes("Active Tester")
            );

            const testerValue = testerField.value;

            const newEmbed = EmbedBuilder.from(embed)
                .setFields(
                    {
                        name: "📋 Queue",
                        value: newQueue
                    },
                    {
                        name: "👨‍💻 Active Tester",
                        value: testerValue
                    },
                    {
                        name: "🕒 Last Refresh",
                        value: `<t:${Math.floor(Date.now() / 1000)}:T>`
                    }
                );

            return interaction.update({
                embeds: [newEmbed]
            });
        }

        // =========================
        // NEXT
        // =========================

        if (interaction.customId.startsWith("next_")) {

            // TESTER ROLE ID
            const testerRole = "PUT_TESTER_ROLE_ID";

            if (!interaction.member.roles.cache.has(testerRole)) {
                return interaction.reply({
                    content: "❌ Tester only.",
                    ephemeral: true
                });
            }

            const embed = interaction.message.embeds[0];

            let queueField = embed.fields.find(f =>
                f.name.includes("Queue")
            );

            let queueText = queueField.value;

            if (queueText === "No players in queue.") {
                return interaction.reply({
                    content: "❌ Queue empty.",
                    ephemeral: true
                });
            }

            let players = queueText
                .split("\n")
                .map(x => x.replace(/^\d+\.\s*/, "").trim());

            const firstPlayer = players.shift();

            const playerId = firstPlayer.replace(/[<@!>]/g, "");

            const testerField = embed.fields.find(f =>
                f.name.includes("Active Tester")
            );

            const testerId = testerField.value.replace(/[<@>]/g, "");

            const tester = await interaction.guild.members.fetch(testerId);

            const channel = await interaction.guild.channels.create({
                name: `test-${playerId}`,
                type: 0,

                parent: "1502168943585132605",

                permissionOverwrites: [
                    {
                        id: interaction.guild.id,
                        deny: ["ViewChannel"]
                    },
                    {
                        id: tester.id,
                        allow: [
                            "ViewChannel",
                            "SendMessages"
                        ]
                    },
                    {
                        id: playerId,
                        allow: [
                            "ViewChannel",
                            "SendMessages"
                        ]
                    }
                ]
            });

            let newQueue =
                players.length > 0
                    ? players.map((p, i) => `${i + 1}. ${p}`).join("\n")
                    : "No players in queue.";

            const newEmbed = EmbedBuilder.from(embed)
                .setFields(
                    {
                        name: "📋 Queue",
                        value: newQueue
                    },
                    {
                        name: "👨‍💻 Active Tester",
                        value: `<@${tester.id}>`
                    },
                    {
                        name: "🕒 Last Refresh",
                        value: `<t:${Math.floor(Date.now() / 1000)}:T>`
                    }
                );

            await interaction.update({
                embeds: [newEmbed]
            });

            const rankMenu = new ActionRowBuilder()
                .addComponents(
                    new StringSelectMenuBuilder()
                        .setCustomId("rank_select")
                        .setPlaceholder("Select HT/LT Rank")
                        .addOptions([
                            {
                                label: "High Tier 1",
                                value: "HT1"
                            },
                            {
                                label: "High Tier 2",
                                value: "HT2"
                            },
                            {
                                label: "High Tier 3",
                                value: "HT3"
                            },
                            {
                                label: "Low Tier 1",
                                value: "LT1"
                            },
                            {
                                label: "Low Tier 2",
                                value: "LT2"
                            },
                            {
                                label: "Low Tier 3",
                                value: "LT3"
                            }
                        ])
                );

            await channel.send({
                content: `✅ Test started for <@${playerId}>`,
                components: [rankMenu]
            });
        }

        // =========================
        // CLOSE
        // =========================

        if (interaction.customId.startsWith("close_")) {

            await interaction.message.edit({
                components: []
            });

            return interaction.reply({
                content: "🔒 Queue closed.",
                ephemeral: true
            });
        }
    }
};
