const {
    SlashCommandBuilder,
    EmbedBuilder,
    ActionRowBuilder,
    ButtonBuilder,
    ButtonStyle,
    PermissionFlagsBits
} = require('discord.js');

const activeQueues = new Map();

const queueConfigs = {
    sword: {
        channelId: '1501875903846682634',
        roleId: '1501876660272631889',
        emoji: '<:sword:1505123350585016350>',
        title: 'Sword'
    },

    crystal: {
        channelId: '1501875818224423093',
        roleId: '1501872130953052331',
        emoji: '<:diapot:1505123466507059200>',
        title: 'Crystal'
    },

    nethpot: {
        channelId: '1505102908822261860',
        roleId: '1501876278536573108',
        emoji: '<:nethpot:1505123275578150953>',
        title: 'NethPot'
    },

    axe: {
        channelId: '1501875962655146014',
        roleId: '1501876832440422564',
        emoji: '<:Axe:1505123877221826580>',
        title: 'Axe'
    },

    smp: {
        channelId: '1501876179043483648',
        roleId: '1501876369477472439',
        emoji: '<:SMP:1505123561206190242>',
        title: 'SMP'
    },

    mace: {
        channelId: '1501876037443911800',
        roleId: '1501876948975095852',
        emoji: '<:Mace:1505123512455794790>',
        title: 'Mace'
    },

    uhc: {
        channelId: '1501875903846682634',
        roleId: '1501876660272631889',
        emoji: '<:UHC:1505123828412715029>',
        title: 'UHC'
    },

    spearmace: {
        channelId: '1501878748285239346',
        roleId: '1501877128155631646',
        emoji: '⚔️',
        title: 'Spear & Mace'
    }
};

module.exports = {
    data: new SlashCommandBuilder()
        .setName('openqueue')
        .setDescription('Open a queue')
        .addStringOption(option =>
            option
                .setName('mode')
                .setDescription('Queue mode')
                .setRequired(true)
                .addChoices(
                    { name: 'Sword', value: 'sword' },
                    { name: 'Crystal', value: 'crystal' },
                    { name: 'NethPot', value: 'nethpot' },
                    { name: 'Axe', value: 'axe' },
                    { name: 'SMP', value: 'smp' },
                    { name: 'Mace', value: 'mace' },
                    { name: 'UHC', value: 'uhc' },
                    { name: 'Spear & Mace', value: 'spearmace' }
                )
        )
        .setDefaultMemberPermissions(PermissionFlagsBits.ManageChannels),

    async execute(interaction) {

        const mode = interaction.options.getString('mode');
        const config = queueConfigs[mode];

        if (!config) {
            return interaction.reply({
                content: 'Invalid gamemode.',
                ephemeral: true
            });
        }

        const channel = interaction.guild.channels.cache.get(config.channelId);

        if (!channel) {
            return interaction.reply({
                content: 'Queue channel not found.',
                ephemeral: true
            });
        }

        if (activeQueues.has(mode)) {
            return interaction.reply({
                content: 'This queue is already open.',
                ephemeral: true
            });
        }

        const queueData = {
            players: [],
            activeTester: interaction.user.id,
            mode,
            createdAt: Date.now()
        };

        const embed = createQueueEmbed(queueData, config);

        const row1 = new ActionRowBuilder().addComponents(
            new ButtonBuilder()
                .setCustomId(`join_${mode}`)
                .setLabel('Join Queue')
                .setEmoji('✅')
                .setStyle(ButtonStyle.Success),

            new ButtonBuilder()
                .setCustomId(`leave_${mode}`)
                .setLabel('Leave Queue')
                .setEmoji('🚪')
                .setStyle(ButtonStyle.Secondary)
        );

        const row2 = new ActionRowBuilder().addComponents(
            new ButtonBuilder()
                .setCustomId(`next_${mode}`)
                .setLabel('Next Player')
                .setEmoji('⏭️')
                .setStyle(ButtonStyle.Primary),

            new ButtonBuilder()
                .setCustomId(`close_${mode}`)
                .setLabel('Close Queue')
                .setEmoji('🔒')
                .setStyle(ButtonStyle.Danger)
        );

        const message = await channel.send({
            content: `## ${config.emoji} ${config.title} Queue Opened\n<@&${config.roleId}>`,
            embeds: [embed],
            components: [row1, row2]
        });

        queueData.messageId = message.id;
        queueData.channelId = channel.id;

        activeQueues.set(mode, queueData);

        await interaction.reply({
            content: `✅ ${config.title} queue opened successfully in ${channel}`,
            ephemeral: true
        });
    },

    activeQueues,
    queueConfigs
};

function createQueueEmbed(queueData, config) {

    const queueList = queueData.players.length
        ? queueData.players
            .map((id, index) => `> ${index + 1}. <@${id}>`)
            .join('\n')
        : '> No players in queue.';

    return new EmbedBuilder()
        .setColor('#2b2d31')
        .setTitle(`${config.emoji} ${config.title} Testing Queue`)
        .setDescription(
            `### 📋 Queue List\n${queueList}\n\n` +
            `### 👑 Active Tester\n> <@${queueData.activeTester}>\n\n` +
            `### 📊 Queue Stats\n` +
            `> Players Waiting: ${queueData.players.length}\n` +
            `> Gamemode: ${config.title}\n\n` +
            `### 🕒 Queue Opened\n` +
            `> <t:${Math.floor(queueData.createdAt / 1000)}:R>`
        )
        .setFooter({
            text: 'PrimeTiers Queue System'
        })
        .setTimestamp();
}
