const Queue = require("../models/Queue");

async function updateQueueEmbed(interaction, queue) {

    const channel = interaction.guild.channels.cache.get(queue.channelId);

    const msg = await channel.messages.fetch(queue.messageId);

    const players =
        queue.players.length > 0
            ? queue.players.map((p, i) => `${i + 1}. <@${p}>`).join("\n")
            : "No players yet.";

    await msg.edit({
        embeds: [{
            color: 0x57F287,
            title: `✅ ${queue.gamemode.toUpperCase()} Queue Open`,
            description:
`📋 Queue
${players}

🧑‍💻 Active Tester
${queue.active ? `<@${queue.active}>` : "None"}

⏰ Updated: <t:${Math.floor(Date.now()/1000)}:R>`
        }]
    });
}

module.exports = { updateQueueEmbed };
