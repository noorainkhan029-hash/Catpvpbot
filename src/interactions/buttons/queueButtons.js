const { EmbedBuilder } = require("discord.js");

module.exports = async (interaction, client) => {

    client.queues ??= new Map();

    const queue = client.queues.get(interaction.channel.id);

    if (!queue) {
        return interaction.followUp({
            content: "❌ Queue data not found.",
            ephemeral: true
        });
    }

    if (interaction.customId === "join_queue") {

        if (queue.players.includes(interaction.user.id)) {
            return interaction.followUp({
                content: "❌ You are already in queue.",
                ephemeral: true
            });
        }

        queue.players.push(interaction.user.id);

        if (!queue.activeTester) {
            queue.activeTester = interaction.user.id;
        }
    }

    if (interaction.customId === "leave_queue") {

        queue.players = queue.players.filter(
            id => id !== interaction.user.id
        );

        if (queue.activeTester === interaction.user.id) {
            queue.activeTester = queue.players[0] || null;
        }
    }

    if (interaction.customId === "next_queue") {

        if (queue.players.length > 0) {
            queue.players.shift();
            queue.activeTester = queue.players[0] || null;
        }
    }

    const queueList =
        queue.players.length > 0
            ? queue.players
                  .map((id, index) => `${index + 1}. <@${id}>`)
                  .join("\n")
            : "No players in queue.";

    const embed = new EmbedBuilder()
        .setColor("Green")
        .setTitle(`✅ ${queue.gamemode.toUpperCase()} Tester Available!`)
        .setDescription(
`📋 Queue

${queueList}

👨‍💻 Active Tester
${queue.activeTester ? `<@${queue.activeTester}>` : "None"}

🕒 Last Refresh
<t:${Math.floor(Date.now() / 1000)}:T>`
        )
        .setFooter({
            text: "CatPvP Queue System"
        });

    const message = await interaction.channel.messages.fetch(
        queue.messageId
    );

    await message.edit({
        embeds: [embed]
    });

    await interaction.followUp({
        content: "✅ Queue updated.",
        ephemeral: true
    });
};