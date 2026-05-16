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
        title: '<:sword:1505123350585016350> Sword Queue'
    },

    crystal: {
        channelId: '1501875818224423093',
        roleId: '1501872130953052331',
        emoji: '<:diapot:1505123466507059200>',
        title: '<:diapot:1505123466507059200> Crystal Queue'
    },

    nethpot: {
        channelId: '1505102908822261860',
        roleId: '1501876278536573108',
        emoji: '<:nethpot:1505123275578150953>',
        title: '<:nethpot:1505123275578150953> NethPot Queue'
    },

    axe: {
        channelId: '1501875962655146014',
        roleId: '1501876832440422564',
        emoji: '<:Axe:1505123877221826580>',
        title: '<:Axe:1505123877221826580> Axe Queue'
    },

    smp: {
        channelId: '1501876179043483648',
        roleId: '1501876369477472439',
        emoji: '<:SMP:1505123561206190242>',
        title: '<:SMP:1505123561206190242> SMP Queue'
    },

    mace: {
        channelId: '1501876037443911800',
        roleId: '1501876948975095852',
        emoji: '<:Mace:1505123512455794790>',
        title: '<:Mace:1505123512455794790> Mace Queue'
    },

    uhc: {
        channelId: '1501875903846682634',
        roleId: '1501876660272631889',
        emoji: '<:UHC:1505123828412715029>',
        title: '<:UHC:1505123828412715029> UHC Queue'
    },

    spearmace: {
        channelId: '1501878748285239346',
        roleId: '1501877128155631646',
        emoji: '⚔️',
        title: '⚔️ Spear & Mace Queue'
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
            mode
        };

        const embed = createQueueEmbed(queueData, config);

        const row1 = new ActionRowBuilder().addComponents(
            new ButtonBuilder()
                .setCustomId(`join_${mode}`)
                .setLabel('Join')
                .setEmoji('✅')
                .setStyle(ButtonStyle.Success),

            new ButtonBuilder()
                .setCustomId(`leave_${mode}`)
                .setLabel('Leave')
                .setEmoji('🚪')
                .setStyle(ButtonStyle.Secondary)
        );

        const row2 = new ActionRowBuilder().addComponents(
            new ButtonBuilder()
                .setCustomId(`next_${mode}`)
                .setLabel('Next')
                .setEmoji('⏭️')
                .setStyle(ButtonStyle.Primary),

            new ButtonBuilder()
                .setCustomId(`close_${mode}`)
                .setLabel('Close')
                .setEmoji('🔒')
                .setStyle(ButtonStyle.Danger)
        );

        const message = await channel.send({
            content: `<@&${config.roleId}> ${config.emoji} ${config.title} is now open.`,
            embeds: [embed],
            components: [row1, row2]
        });

        queueData.messageId = message.id;
        queueData.channelId = channel.id;

        activeQueues.set(mode, queueData);

        await interaction.reply({
            content: `✅ Queue opened in ${channel}`,
            ephemeral: true
        });
    },

    activeQueues,
    queueConfigs
};

function createQueueEmbed(queueData, config) {

    const queueList = queueData.players.length
        ? queueData.players
            .map((id, index) => `${index + 1}. <@${id}>`)
            .join('\n')
        : 'No players in queue.';

    return new EmbedBuilder()
        .setColor('#00ff88')
        .setTitle(`${config.title} Available!`)
        .setDescription(
            `The queue is now open and updates in real-time.\n\n` +
            `📋 **Queue**\n${queueList}\n\n` +
            `🧑‍💻 **Active Tester**\n<@${queueData.activeTester}>\n\n` +
            `🕒 **Last Refresh**\n<t:${Math.floor(Date.now() / 1000)}:T>`
        )
        .setFooter({
            text: 'PrimeTiers Queue'
        });
}
