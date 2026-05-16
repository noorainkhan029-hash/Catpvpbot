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

const {
    tierRoles,
    cooldownRoles
} = require('../../data/tierConfig');

const TESTER_ROLE_ID = '1501510241928609863';
const TEST_CATEGORY_ID = '1502168943585132605';
const RESULTS_CHANNEL_ID = '1501883031969861672';

module.exports = {
    name: Events.InteractionCreate,

    async execute(interaction) {

        // FIXED SLASH COMMANDS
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

        if (interaction.isStringSelectMenu()) {

            if (interaction.customId === 'tier_select') {

                const selectedTier = interaction.values[0];

                const memberMention = interaction.message.embeds[0]?.description?.match(/<@(\d+)>/)?.[1];

                if (!memberMention) {
                    return interaction.reply({
                        content: '❌ Failed to detect player.',
                        ephemeral: true
                    });
                }

                const member = await interaction.guild.members.fetch(memberMention).catch(() => null);

                if (!member) {
                    return interaction.reply({
                        content: '❌ Player not found.',
                        ephemeral: true
                    });
                }

                const mode = interaction.message.embeds[0]?.description?.includes('Sword')
                    ? 'sword'
                    : 'crystal';

                const tierRoleName = tierRoles?.[mode]?.[selectedTier] || selectedTier.toUpperCase();

                let role = interaction.guild.roles.cache.find(r => r.name === tierRoleName);

                if (!role) {
                    role = await interaction.guild.roles.create({
                        name: tierRoleName,
                        reason: 'Automatic tier role creation'
                    });
                }

                await member.roles.add(role).catch(() => null);

                const resultsChannel = interaction.guild.channels.cache.get(RESULTS_CHANNEL_ID);

                if (resultsChannel) {
                    await resultsChannel.send({
                        embeds: [
                            {
                                color: 0x00ff88,
                                title: '🏆 Test Results',
                                description:
                                    `👤 **Player**\n<@${member.id}>\n\n` +
                                    `🏅 **Tier Earned**\n${tierRoleName}\n\n` +
                                    `🧑‍💻 **Tester**\n<@${interaction.user.id}>`,
                                footer: {
                                    text: 'PrimeTiers Results'
                                }
                            }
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
    }
};

async function updateQueueMessage(message, queueData, config) {

    const queueList = queueData.players.length
        ? queueData.players.map((id, index) => `${index + 1}. <@${id}>`).join('\n')
        : 'No players in queue.';

    await message.edit({
        embeds: [
            {
                color: 0x00ff88,
                title: `${config.emoji} ${config.title} Queue Available!`,
                description:
                    `📋 **Queue**\n${queueList}\n\n` +
                    `🧑‍💻 **Active Tester**\n<@${queueData.activeTester}>`,
                footer: {
                    text: 'PrimeTiers Queue'
                }
            }
        ]
    });
}
