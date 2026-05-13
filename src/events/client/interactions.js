const {
    Events,
    EmbedBuilder
} = require("discord.js");

module.exports = {
    name: Events.InteractionCreate,

    async execute(interaction) {

        if (!interaction.isButton()) return;

        // =========================
        // JOIN BUTTON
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
                    content: "❌ You are already in queue.",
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

            await interaction.update({
                embeds: [newEmbed]
            });
        }

        // =========================
        // LEAVE BUTTON
        // =========================

        if (interaction.customId.startsWith("leave_")) {

            const embed = interaction.message.embeds[0];

            let queueField = embed.fields.find(f =>
                f.name.includes("Queue")
            );

            let queueText = queueField.value;

            if (queueText === "No players in queue.") {
                return interaction.reply({
                    content: "❌ Queue is empty.",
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

            await interaction.update({
                embeds: [newEmbed]
            });
        }

        // =========================
        // NEXT BUTTON
        // =========================

        if (interaction.customId.startsWith("next_")) {

            const embed = interaction.message.embeds[0];

            let queueField = embed.fields.find(f =>
                f.name.includes("Queue")
            );

            let queueText = queueField.value;

            if (queueText === "No players in queue.") {
                return interaction.reply({
                    content: "❌ Queue is empty.",
                    ephemeral: true
                });
            }

            let players = queueText
                .split("\n")
                .map(x => x.replace(/^\d+\.\s*/, "").trim());

            const firstPlayer = players.shift();

            const testerField = embed.fields.find(f =>
                f.name.includes("Active Tester")
            );

            const testerId = testerField.value.replace(/[<@>]/g, "");

            const tester = await interaction.guild.members.fetch(testerId);

            const username = firstPlayer
                .replace(/[<@!>]/g, "");

            const channel = await interaction.guild.channels.create({
                name: `test-${username}`,
                type: 0,
                permissionOverwrites: [
                    {
                        id: interaction.guild.id,
                        deny: ["ViewChannel"]
                    },
                    {
                        id: tester.id,
                        allow: ["ViewChannel", "SendMessages"]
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

            await channel.send(
                `✅ Test started for ${firstPlayer}`
            );
        }

        // =========================
        // CLOSE BUTTON
        // =========================

        if (interaction.customId.startsWith("close_")) {

            await interaction.message.edit({
                components: []
            });

            await interaction.reply({
                content: "🔒 Queue closed.",
                ephemeral: true
            });
        }
    }
};
