const {
    Events,
    ChannelType,
    PermissionFlagsBits,
    ActionRowBuilder,
    StringSelectMenuBuilder
} = require('discord.js');

const {
    activeQueues,
    queueConfigs
} = require('../../commands/setup/openqueue');

const TESTER_ROLE_ID = '1501510241928609863';
const TEST_CATEGORY_ID = '1502168943585132605';

module.exports = {
    name: Events.InteractionCreate,

    async execute(interaction) {

        // SLASH COMMANDS
        if (interaction.isChatInputCommand()) {

            const command = interaction.client.commands.get(interaction.commandName);

            if (!command) return;

            try {
                await command.execute(interaction);
            } catch (error) {
                console.error(error);

                if (interaction.replied || interaction.deferred) {
                    return interaction.followUp({
                        content: '❌ Command error.',
                        ephemeral: true
                    });
                }

                return interaction.reply({
                    content: '❌ Command error.',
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
                content: '❌ Queue is not active.',
                ephemeral: true
            });
        }

        const config = queueConfigs[mode];

        const channel = interaction.guild.channels.cache.get(queueData.channelId);

        if (!channel) {
            return interaction.reply({
                content: '❌ Queue channel not found.',
                ephemeral: true
            });
        }

        const message = await channel.messages.fetch(queueData.messageId).catch(() => null);

        if (!message) {
            return interaction.reply({
                content: '❌ Queue message not found.',
                ephemeral: true
            });
        }

        if (action === 'join') {

            if (queueData.players.includes(interaction.user.id)) {
                return interaction.reply({
                    content: '❌ You are already in queue.',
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

            queueData.players = queueData.players.filter(id => id !== interaction.user.id);

            await updateQueueMessage(message, queueData, config);

            return interaction.reply({
                content: '🚪 Left queue.',
                ephemeral: true
            });
        }

        if (action === 'next') {

            if (!interaction.member.roles.cache.has(TESTER_ROLE_ID)) {
                return interaction.reply({
                    content: '❌ Only testers can use this button.',
                    ephemeral: true
                });
            }

            const nextPlayer = queueData.players.shift();

            if (!nextPlayer) {
                return interaction.reply({
                    content: '❌ Queue is empty.',
                    ephemeral: true
                });
            }

            const member = await interaction.guild.members.fetch(nextPlayer).catch(() => null);

            if (member) {

                const createdChannel = await interaction.guild.channels.create({
                    name: `test-${member.user.username}`,
                    type: ChannelType.GuildText,
                    parent: TEST_CATEGORY_ID,

                    permissionOverwrites: [
                        {
                            id: interaction.guild.id,
                            deny: [PermissionFlagsBits.ViewChannel]
                        },
                        {
                            id: member.id,
                            allow: [
                                PermissionFlagsBits.ViewChannel,
                                PermissionFlagsBits.SendMessages,
                                PermissionFlagsBits.ReadMessageHistory
                            ]
                        },
                        {
                            id: interaction.user.id,
                            allow: [
                                PermissionFlagsBits.ViewChannel,
                                PermissionFlagsBits.SendMessages,
                                PermissionFlagsBits.ReadMessageHistory,
                                PermissionFlagsBits.ManageChannels
                            ]
                        }
                    ]
                });

                const tierMenu = new ActionRowBuilder().addComponents(
                    new StringSelectMenuBuilder()
                        .setCustomId('tier_select')
                        .setPlaceholder('Select test result tier')
                        .addOptions([
                            {
                                label: 'HT1',
                                value: 'ht1',
                                emoji: '⚔️'
                            },
                            {
                                label: 'LT1',
                                value: 'lt1',
                                emoji: '🧪'
                            },
                            {
                                label: 'HT2',
                                value: 'ht2',
                                emoji: '⚔️'
                            },
                            {
                                label: 'LT2',
                                value: 'lt2',
                                emoji: '🧪'
                            },
                            {
                                label: 'HT3',
                                value: 'ht3',
                                emoji: '⚔️'
                            },
                            {
                                label: 'LT3',
                                value: 'lt3',
                                emoji: '🧪'
                            },
                            {
                                label: 'HT4',
                                value: 'ht4',
                                emoji: '⚔️'
                            },
                            {
                                label: 'LT4',
                                value: 'lt4',
                                emoji: '🧪'
                            },
                            {
                                label: 'HT5',
                                value: 'ht5',
                                emoji: '⚔️'
                            },
                            {
                                label: 'LT5',
                                value: 'lt5',
                                emoji: '🧪'
                            }
                        ])
                );

                await createdChannel.send({
                    embeds: [
                        {
                            color: 0x00ff88,
                            title: `${config.emoji} Test Started`,
                            description:
                                `👤 **Player**\n<@${member.id}>\n\n` +
                                `🧑‍💻 **Tester**\n<@${interaction.user.id}>\n\n` +
                                `⚔️ **Gamemode**\n${config.title}`,
                            footer: {
                                text: 'PrimeTiers Test Session'
                            }
                        }
                    ],
                    components: [tierMenu]
                });
            }

            await updateQueueMessage(message, queueData, config);

            return interaction.reply({
                content: `⏭️ Started test for <@${nextPlayer}>`,
                ephemeral: true
            });
        }

        if (action === 'close') {

            if (!interaction.member.roles.cache.has(TESTER_ROLE_ID)) {
                return interaction.reply({
                    content: '❌ Only testers can close queues.',
                    ephemeral: true
                });
            }

            activeQueues.delete(mode);

            await message.edit({
                content: '',
                embeds: [
                    {
                        color: 0xff3b30,
                        title: `🔒 ${config.title} Queue Closed`,
                        description:
                            `This testing session has ended. You will be notified here when a new queue opens.\n\n` +
                            `📋 **Reason**\nQueue manually ended by tester\n\n` +
                            `⏰ **Session Ended**\n<t:${Math.floor(Date.now() / 1000)}:F>`,
                        footer: {
                            text: 'Thank you for testing!'
                        }
                    }
                ],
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
                title: `${config.emoji} ${config.title} Queue Available!`,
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
