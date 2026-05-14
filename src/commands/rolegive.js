const { SlashCommandBuilder } = require('discord.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('giverole')
        .setDescription('Give gamemode role to a member')
        .addUserOption(option =>
            option.setName('member')
                .setDescription('Member to give role')
                .setRequired(true))
        .addRoleOption(option =>
            option.setName('role')
                .setDescription('Gamemode role')
                .setRequired(true)),

    async execute(interaction) {
        const member = interaction.options.getMember('member');
        const role = interaction.options.getRole('role');

        if (!member || !role) {
            return interaction.reply({
                content: '❌ Invalid member or role.',
                ephemeral: true
            });
        }

        await member.roles.add(role).catch(() => {});

        await interaction.reply({
            content: `✅ Gave ${role} to ${member.user.tag}`,
            ephemeral: true
        });
    }
};