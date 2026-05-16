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

        if (interaction.isStringSelectMenu()) {

            if (interaction.customId.startsWith('tier_select_')) {

                const mode = interaction.customId.split('_')[2];
                const selectedTier = interaction.values[0].toUpperCase();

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

                let role = interaction.guild.roles.cache.find(r => r.name === selectedTier);

                if (!role) {
                    role = await interaction.guild.roles.create({
                        name: selectedTier,
                        icon: modeEmojis[mode],
                        reason: 'Auto created tier role'
                    }).catch(async () => {
                        return await interaction.guild.roles.create({
                            name: `${selectedTier}`,
                            reason: 'Fallback tier role'
                        });
                    });
                }

                await member.roles.add(role).catch(() => null);

                const resultsChannel = interaction.guild.channels.cache.get(RESULTS_CHANNEL_ID);

                if (resultsChannel) {
                    await resultsChannel.send({
                        embeds: [
                            new EmbedBuilder()
                                .setColor('#f1c40f')
                                .setTitle('🏆 Tier Update')
                                .setDescription(
                                    `👤 **Player**\n<@${member.id}>\n\n` +
                                    `⚔️ **Gamemode**\n${mode}\n\n` +
                                    `🏅 **Rank Earned**\n${selectedTier}\n\n` +
                                    `🧑‍💻 **Tester**\n<@${interaction.user.id}>`
                                )
                        ]
                    });
                }

                await interaction.reply({
                    content: `✅ Assigned ${selectedTier}`,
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

        if (interaction.user.id !== queueData.activeTester) {
            return interaction.reply({
                content: '❌ Only tester can use this.',
                ephemeral: true
            });
        }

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
                        allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages]
                    },
                    {
                        id: TESTER_ROLE_ID,
                        allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages]
                    }
                ]
            });

            const emojiId = modeEmojis[mode];

            const row = new ActionRowBuilder().addComponents(
                new StringSelectMenuBuilder()
                    .setCustomId(`tier_select_${mode}`)
                    .setPlaceholder('Select tier')
                    .addOptions([
                        { label: 'HT1', value: 'ht1', emoji: { id: emojiId } },
                        { label: 'LT1', value: 'lt1', emoji: { id: emojiId } },
                        { label: 'HT2', value: 'ht2', emoji: { id: emojiId } },
                        { label: 'LT2', value: 'lt2', emoji: { id: emojiId } },
                        { label: 'HT3', value: 'ht3', emoji: { id: emojiId } },
                        { label: 'LT3', value: 'lt3', emoji: { id: emojiId } },
                        { label: 'HT4', value: 'ht4', emoji: { id: emojiId } },
                        { label: 'LT4', value: 'lt4', emoji: { id: emojiId } },
                        { label: 'HT5', value: 'ht5', emoji: { id: emojiId } },
                        { label: 'LT5', value: 'lt5', emoji: { id: emojiId } }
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
