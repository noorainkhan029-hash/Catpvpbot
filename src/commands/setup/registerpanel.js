const {
    SlashCommandBuilder,
    PermissionFlagsBits,
    EmbedBuilder,
    ActionRowBuilder,
    ButtonBuilder,
    ButtonStyle,
    StringSelectMenuBuilder
} = require('discord.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('registerpanel')
        .setDescription('Send register panel')
        .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild),

    async execute(interaction) {

        const registerEmbed = new EmbedBuilder()
            .setColor('#2b2d31')
            .setTitle('PrimePVP Register Panel')
            .setDescription(
                'Register your Minecraft profile before joining queues.\n\n' +
                '• Save your IGN permanently\n' +
                '• Join waitlists\n' +
                '• Track your ranks\n' +
                '• Store test history\n\n' +
                'Click the button below to register.'
            )
            .setFooter({
                text: 'PrimePVP Registration System'
            });

        const registerButton = new ActionRowBuilder().addComponents(
            new ButtonBuilder()
                .setCustomId('start_register')
                .setLabel('Register / Update Profile')
                .setStyle(ButtonStyle.Success)
                .setEmoji('📝')
        );

        const waitlistDropdown = new ActionRowBuilder().addComponents(
            new StringSelectMenuBuilder()
                .setCustomId('waitlist_select')
                .setPlaceholder('Select your waitlist role')
                .addOptions([
                    {
                        label: 'Sword',
                        value: 'sword',
                        emoji: '⚔️'
                    },
                    {
                        label: 'Crystal',
                        value: 'crystal',
                        emoji: '💎'
                    },
                    {
                        label: 'NethPot',
                        value: 'nethpot',
                        emoji: '🧪'
                    },
                    {
                        label: 'Axe',
                        value: 'axe',
                        emoji: '🪓'
                    },
                    {
                        label: 'SMP',
                        value: 'smp',
                        emoji: '🌍'
                    },
                    {
                        label: 'Mace',
                        value: 'mace',
                        emoji: '🔨'
                    },
                    {
                        label: 'Spear',
                        value: 'spear',
                        emoji: '🔱'
                    }
                ])
        );

        await interaction.channel.send({
            embeds: [registerEmbed],
            components: [registerButton, waitlistDropdown]
        });

        return interaction.reply({
            content: '✅ Register panel sent.',
            ephemeral: true
        });
    }
};