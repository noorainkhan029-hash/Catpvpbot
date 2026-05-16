const {
    Events,
    ChannelType,
    PermissionFlagsBits,
    ActionRowBuilder,
    StringSelectMenuBuilder,
    EmbedBuilder
} = require('discord.js');

const {
    activeQueues,
    queueConfigs
} = require('../../commands/setup/openqueue');

const TESTER_ROLE_ID = '1501510241928609863';
const TEST_CATEGORY_ID = '1502168943585132605';
const RESULTS_CHANNEL_ID = '1501883031969861672';

const modeEmojis = {
    sword: '1505123350585016350',
    axe: '1505123877221826580',
    crystal: '1505123466507059200',
    nethpot: '1505123275578150953',
    smp: '1505123561206190242',
    mace: '1505123512455794790',
    uhc: '1505123828412715029'
};

module.exports = {
    name: Events.InteractionCreate,

    async execute(interaction) {

        if (interaction.isChatInputCommand()) {
            const command = interaction.client.commands.get(interaction.commandName);
            if (!command) return;

            try {
                await command.execute(interaction);
            } catch (err) {
                console.error(err);
            }

            return;
        }

        if (interaction.isStringSelectMenu()) return;
        if (!interaction.isButton()) return;

        const [action, mode] = interaction.customId.split('_');

        // Ignore non-queue buttons
        if (!['join', 'leave', 'next', 'close'].includes(action)) {
            return;
        }

        const config = queueConfigs[mode];

        if (!config) {
            return interaction.reply({
                content: '❌ Invalid queue mode.',
                ephemeral: true
            });
        }

        // Only allow queue buttons inside actual queue channels
        if (interaction.channel.id !== config.channelId) {
            return interaction.reply({
                content: '❌ This queue button only works inside the active queue channel.',
                ephemeral: true
            });
        }

        let queueData = activeQueues.get(mode);

        // Auto rebuild queue after restart
        if (!queueData) {

            const messages = await interaction.channel.messages.fetch({ limit: 20 }).catch(() => null);

            const queueMessage = messages?.find(
                m =>
                    m.author.id === interaction.client.user.id &&
                    m.components?.length
            );

            if (queueMessage) {

                queueData = {
                    channelId: interaction.channel.id,
                    messageId: queueMessage.id,
                    players: [],
                    activeTester: interaction.user.id,
                    mode,
                    createdAt: Date.now()
                };

                activeQueues.set(mode, queueData);
            }
        }

        if (!queueData) {
            return interaction.reply({
                content: '❌ Queue not active.',
                ephemeral: true
            });
        }

        const queueMessage = await interaction.channel.messages.fetch(queueData.messageId).catch(() => null);

        if (action === 'join') {

            if (queueData.players.includes(interaction.user.id)) {
                return interaction.reply({
                    content: '❌ Already in queue.',
                    ephemeral: true
                });
            }

            queueData.players.push(interaction.user.id);

            await updateQueue(queueMessage, queueData, config);

            return interaction.reply({
                content: '✅ Joined queue.',
                ephemeral: true
            });
        }

        if (action === 'leave') {

            queueData.players = queueData.players.filter(
                id => id !== interaction.user.id
            );

            await updateQueue(queueMessage, queueData, config);

            return interaction.reply({
                content: '✅ Left queue.',
                ephemeral: true
            });
        }

        if (action === 'close') {

            activeQueues.delete(mode);

            if (queueMessage) {
                await queueMessage.edit({
                    embeds: [
                        new EmbedBuilder()
                            .setColor('#ff0000')
                            .setTitle(`🔒 ${config.title} Queue Closed`)
                            .setDescription('Queue closed by tester.')
                    ],
                    components: []
                });
            }

            return interaction.reply({
                content: '✅ Queue closed.',
                ephemeral: true
            });
        }
    }
};

async function updateQueue(message, queueData, config) {

    if (!message) return;

    const queueList = queueData.players.length
        ? queueData.players.map((id, i) => `${i + 1}. <@${id}>`).join('\n')
        : 'No players in queue.';

    await message.edit({
        embeds: [
            new EmbedBuilder()
                .setColor('#2ecc71')
                .setTitle(`${config.emoji} ${config.title} Queue Available!`)
                .setDescription(
                    `📋 **Queue**\n${queueList}\n\n🧑‍💻 **Active Tester**\n<@${queueData.activeTester}>`
                )
                .setFooter({ text: 'PrimeTiers Queue' })
        ]
    });
}
