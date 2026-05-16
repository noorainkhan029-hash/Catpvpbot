const {
    Events
} = require('discord.js');

const {
    activeQueues,
    queueConfigs
} = require('../../commands/setup/openqueue');

module.exports = {
    name: Events.InteractionCreate,

    async execute(interaction) {

        if (interaction.isChatInputCommand()) {

            const command = interaction.client.commands.get(interaction.commandName);

            if (!command) return;

            try {
                await command.execute(interaction);
            } catch (error) {
                console.error(error);

                return interaction.reply({
                    content: 'Command error.',
                    ephemeral: true
                });
            }

            return;
        }

        if (!interaction.isButton()) return;

        const [action, mode] = interaction.customId.split('_');

        const queueData = activeQueues.get(mode);

        if (!queueData) {
            return interaction.reply({
                content: 'Queue is not active.',
                ephemeral: true
            });
        }

        const config = queueConfigs[mode];

        const channel = interaction.guild.channels.cache.get(queueData.channelId);

        const message = await channel.messages.fetch(queueData.messageId);

        if (action === 'join') {

            if (queueData.players.includes(interaction.user.id)) {
                return interaction.reply({
                    content: 'You are already in queue.',
                    ephemeral: true
                });
            }

            queueData.players.push(interaction.user.id);

            await updateQueueMessage(message, queueData, config);

            return interaction.reply({
                content: '✅ Joined queue.',
                ephemeral: true
            });
        }

        if (action === 'leave') {

            queueData.players = queueData.players.filter(
                id => id !== interaction.user.id
            );

            await updateQueueMessage(message, queueData, config);

            return interaction.reply({
                content: '🚪 Left queue.',
                ephemeral: true
            });
        }

        if (action === 'next') {

            if (!interaction.member.permissions.has('ManageChannels')) {
                return interaction.reply({
                    content: 'No permission.',
                    ephemeral: true
                });
            }

            queueData.players.shift();

            await updateQueueMessage(message, queueData, config);

            return interaction.reply({
                content: '⏭️ Moved to next player.',
                ephemeral: true
            });
        }

        if (action === 'close') {

            if (!interaction.member.permissions.has('ManageChannels')) {
                return interaction.reply({
                    content: 'No permission.',
                    ephemeral: true
                });
            }

            activeQueues.delete(mode);

            await message.edit({
                content: `🔒 ${config.title} closed.`,
                embeds: [],
                components: []
            });

            return interaction.reply({
                content: '🔒 Queue closed.',
                ephemeral: true
            });
        }
    }
};

async function updateQueueMessage(message, queueData, config) {

    const queueList = queueData.players.length
        ? queueData.players
            .map((id, index) => `${index + 1}. <@${id}>`)
            .join('\n')
        : 'No players in queue.';

    await message.edit({
        embeds: [
            {
                color: 0x00ff88,

                title: `${config.emoji} ${config.title} Available!`,

                description:
                    `The queue is now open and updates in real-time.\n\n` +
                    `📋 **Queue**\n${queueList}\n\n` +
                    `🧑‍💻 **Active Tester**\n<@${queueData.activeTester}>\n\n` +
                    `🕒 **Last Refresh**\n<t:${Math.floor(Date.now() / 1000)}:T>`,

                footer: {
                    text: 'PrimeTiers Queue'
                }
            }
        ]
    });
}
