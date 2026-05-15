const activeQueues = new Map();

async function openQueue(interaction, gamemode) {
    try {
        // Check existing queue
        const existingQueue = activeQueues.get(gamemode);

        if (existingQueue) {
            // Check if channel still exists
            const existingChannel =
                interaction.guild.channels.cache.get(existingQueue.channelId);

            // If channel deleted -> clear stale queue
            if (!existingChannel) {
                activeQueues.delete(gamemode);
            } else {
                return interaction.reply({
                    content: "❌ Queue already open.",
                    ephemeral: true
                });
            }
        }

        // Create queue channel
        const channel = await interaction.guild.channels.create({
            name: `queue-${gamemode}`,
            type: 0,
            parent: "1502168943585132605"
        });

        // Save queue
        activeQueues.set(gamemode, {
            channelId: channel.id,
            openedAt: Date.now()
        });

        return interaction.reply({
            content: `✅ ${gamemode} queue opened.`,
            ephemeral: true
        });

    } catch (err) {
        console.error(err);

        return interaction.reply({
            content: "❌ Failed to open queue.",
            ephemeral: true
        });
    }
}
