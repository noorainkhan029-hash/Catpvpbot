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

        let queueData = activeQueues.get(mode);

        if (!queueData) {
            const queueChannel = interaction.guild.channels.cache.find(
                c => c.name.toLowerCase() === `waitlist-${mode}`
            );

            if (queueChannel) {
                const messages = await queueChannel.messages.fetch({ limit: 10 }).catch(() => null);

                const queueMessage = messages?.find(
                    m => m.author.id === interaction.client.user.id
                );

                if (queueMessage) {
                    queueData = {
                        channelId: queueChannel.id,
                        messageId: queueMessage.id,
                        players: [],
                        activeTester: interaction.user.id
                    };

                    activeQueues.set(mode, queueData);
                }
            }
        }

        if (!queueData) {
            return interaction.reply({
                content: '❌ Queue not active.',
                ephemeral: true
            });
        }

        const config = queueConfigs[mode];
        const queueChannel = interaction.guild.channels.cache.get(queueData.channelId);
        const queueMessage = await queueChannel.messages.fetch(queueData.messageId).catch(() => null);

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
            queueData.players = queueData.players.filter(id => id !== interaction.user.id);
            await updateQueue(queueMessage, queueData, config);

            return interaction.reply({
                content: '✅ Left queue.',
                ephemeral: true
            });
        }

        if (action === 'close') {
            activeQueues.delete(mode);

            await queueMessage.edit({
                embeds: [
                    new EmbedBuilder()
                        .setColor('#ff0000')
                        .setTitle(`🔒 ${config.title} Queue Closed`)
                        .setDescription('Queue closed by tester.')
                ],
                components: []
            });

            return interaction.reply({
                content: '✅ Queue closed.',
                ephemeral: true
            });
        }
    }
};

async function updateQueue(message, queueData, config) {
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
