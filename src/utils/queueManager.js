const {
    EmbedBuilder,
    ActionRowBuilder,
    ButtonBuilder,
    ButtonStyle
} = require("discord.js");

async function updateQueueMessage(client, queueData) {

    const channel = await client.channels.fetch(
        queueData.channelId
    );

    if (!channel) return;

    let message;

    try {

        message = await channel.messages.fetch(
            queueData.messageId
        );

    } catch {

        return;
    }

    let queueList = "No users in queue.";

    if (queueData.users.length > 0) {

        queueList = queueData.users
            .map((userId, index) => {
                return `\`${index + 1}.\` <@${userId}>`;
            })
            .join("\n");
    }

    const embed = new EmbedBuilder()
        .setColor("#57F287")
        .setTitle(
            `🎮 MCTiers ${queueData.queueType} Queue`
        )
        .setDescription(
`The queue is currently open and updates in real-time.

## 📋 Queue
${queueList}

## 🧑‍💻 Active Tester
${queueData.activeTester}

## 🕒 Last Refresh
<t:${Math.floor(Date.now() / 1000)}:R>`
        )
        .setFooter({
            text: "MCTiers Queue"
        });

    const row =
        new ActionRowBuilder().addComponents(

            new ButtonBuilder()
                .setCustomId("join_queue")
                .setLabel("Join")
                .setStyle(ButtonStyle.Success),

            new ButtonBuilder()
                .setCustomId("leave_queue")
                .setLabel("Leave")
                .setStyle(ButtonStyle.Secondary),

            new ButtonBuilder()
                .setCustomId("next_queue")
                .setLabel("Next")
                .setStyle(ButtonStyle.Primary),

            new ButtonBuilder()
                .setCustomId("close_queue")
                .setLabel("Close")
                .setStyle(ButtonStyle.Danger)
        );

    await message.edit({
        embeds: [embed],
        components: [row]
    });
}

module.exports = {
    updateQueueMessage
};
