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

const {
    tierRoles
} = require('../../data/tierConfig');

const TESTER_ROLE_ID = '1501510241928609863';
const TEST_CATEGORY_ID = '1502168943585132605';
const RESULTS_CHANNEL_ID = '1501883031969861672';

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

        // TIER DROPDOWN
        if (interaction.isStringSelectMenu()) {

            if (interaction.customId === 'tier_select') {

                const selectedTier = interaction.values[0];

                const desc = interaction.message.embeds[0]?.description || '';

                const playerId = desc.match(/<@(\d+)>/)?.[1];

                if (!playerId) {
                    return interaction.reply({
                        content: '❌ Player not found.',
                        ephemeral: true
                    });
                }

                const member = await interaction.guild.members.fetch(playerId).catch(() => null);

                if (!member) {
                    return interaction.reply({
                        content: '❌ Member missing.',
                        ephemeral: true
                    });
                }

                const mode = desc.includes('Sword') ? 'sword' : 'crystal';

                const tierRoleName = tierRoles?.[mode]?.[selectedTier] || selectedTier.toUpperCase();

                let role = interaction.guild.roles.cache.find(r => r.name === tierRoleName);

                if (!role) {
                    role = await interaction.guild.roles.create({
                        name: tierRoleName,
                        reason: 'Auto created tier role'
                    });
                }

                await member.roles.add(role).catch(() => null);

                const resultsChannel = interaction.guild.channels.cache.get(RESULTS_CHANNEL_ID);

                if (resultsChannel) {
                    await resultsChannel.send({
                        embeds: [
                            new EmbedBuilder()
                                .setColor('#f1c40f')
                                .setTitle('🏆 Tier Result')
                                .setDescription(
                                    `👤 **Player**\n<@${member.id}>\n\n` +
                                    `🏅 **Rank Earned**\n${tierRoleName}\n\n` +
                                    `🧑‍💻 **Tester**\n<@${interaction.user.id}>`
                                )
                        ]
                    });
                }

                await interaction.reply({
                    content: `✅ Assigned ${tierRoleName}`,
                    ephemeral: true
                });

                setTimeout(async () => {
                    await interaction.channel.delete().catch(() => null);
                }, 5000);

                return;
            }
        }

        if (!interaction.isButton()) return;

        const [action, mode] = interaction.customId.split('_');

        const queueData = activeQueues.get(mode);

        if (!queueData) {
            return interaction.reply({
                content: '❌ Queue not active.',
                ephemeral: true
            });
        }

        const config = queueConfigs[mode];

        const queueChannel = interaction.guild.channels.cache.get(queueData.channelId);

        const queueMessage = await queueChannel.messages.fetch(queueData.messageId).catch(() => null);

        // JOIN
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

        // LEAVE
        if (action === 'leave') {

            queueData.players = queueData.players.filter(id => id !== interaction.user.id);

            await updateQueue(queueMessage, queueData, config);

            return interaction.reply({
                content: '✅ Left queue.',
                ephemeral: true
            });
        }

        // TESTER ONLY
        if (interaction.user.id !== queueData.activeTester) {
            return interaction.reply({
                content: '❌ Only tester can use this.',
                ephemeral: true
            });
        }

        // NEXT PLAYER
        if (action === 'next') {

            const playerId = queueData.players.shift();

            if (!playerId) {
                return interaction.reply({
                    content: '❌ Queue empty.',
                    ephemeral: true
                });
            }

            const member = await interaction.guild.members.fetch(playerId).catch(() => null);

            const channel = await interaction.guild.channels.create({
                name: `test-${member?.user?.username || 'player'}`,
                type: ChannelType.GuildText,
                parent: TEST_CATEGORY_ID,
                permissionOverwrites: [
                    {
                        id: interaction.guild.id,
                        deny: [PermissionFlagsBits.ViewChannel]
                    },
                    {
                        id: playerId,
                        allow: [
                            PermissionFlagsBits.ViewChannel,
                            PermissionFlagsBits.SendMessages
                        ]
                    },
                    {
                        id: TESTER_ROLE_ID,
                        allow: [
                            PermissionFlagsBits.ViewChannel,
                            PermissionFlagsBits.SendMessages
                        ]
                    }
                ]
            });

            const row = new ActionRowBuilder().addComponents(
                new StringSelectMenuBuilder()
                    .setCustomId('tier_select')
                    .setPlaceholder('Select tier')
                    .addOptions([
                        { label: 'HT1', value: 'ht1' },
                        { label: 'LT1', value: 'lt1' },
                        { label: 'HT2', value: 'ht2' },
                        { label: 'LT2', value: 'lt2' },
                        { label: 'HT3', value: 'ht3' },
                        { label: 'LT3', value: 'lt3' },
                        { label: 'HT4', value: 'ht4' },
                        { label: 'LT4', value: 'lt4' },
                        { label: 'HT5', value: 'ht5' },
                        { label: 'LT5', value: 'lt5' }
                    ])
            );

            await channel.send({
                embeds: [
                    new EmbedBuilder()
                        .setColor('#2b2d31')
                        .setTitle('🧪 Test Started')
                        .setDescription(
                            `👤 **Player**\n<@${playerId}>\n\n` +
                            `🧑‍💻 **Tester**\n<@${interaction.user.id}>\n\n` +
                            `⚔️ **Gamemode**\n${config.title}`
                        )
                ],
                components: [row]
            });

            await updateQueue(queueMessage, queueData, config);

            return interaction.reply({
                content: `✅ Test channel created for <@${playerId}>`,
                ephemeral: true
            });
        }

        // CLOSE QUEUE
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
                    `📋 **Queue**\n${queueList}\n\n` +
                    `🧑‍💻 **Active Tester**\n<@${queueData.activeTester}>`
                )
                .setFooter({ text: 'PrimeTiers Queue' })
        ]
    });
}
