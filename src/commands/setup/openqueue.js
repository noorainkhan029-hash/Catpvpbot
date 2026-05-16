const {
    SlashCommandBuilder,
    ChannelType,
    PermissionFlagsBits
} = require("discord.js");

const activeQueues = new Map();

module.exports = {
    data: new SlashCommandBuilder()
        .setName("openqueue")
        .setDescription("Open a queue")
        .addStringOption(option =>
            option
                .setName("gamemode")
                .setDescription("Gamemode name")
                .setRequired(true)
        ),

    async execute(interaction) {

        const gamemode = interaction.options
            .getString("gamemode")
            .toLowerCase();

        // Check existing queue from memory
        const existing = activeQueues.get(gamemode);

        if (existing) {
            const existingChannel = interaction.guild.channels.cache.get(existing);

            if (existingChannel) {
                // Give access instead of blocking
                await existingChannel.permissionOverwrites.edit(interaction.user.id, {
                    ViewChannel: true,
                    SendMessages: true
                });

                return interaction.reply({
                    content: `✅ Queue already exists: ${existingChannel}`,
                    ephemeral: true
                });
            }

            activeQueues.delete(gamemode);
        }

        // Check if channel already exists after bot restart
        const foundChannel = interaction.guild.channels.cache.find(
            c => c.name === `waitlist-${gamemode}`
        );

        if (foundChannel) {
            activeQueues.set(gamemode, foundChannel.id);

            await foundChannel.permissionOverwrites.edit(interaction.user.id, {
                ViewChannel: true,
                SendMessages: true
            });

            return interaction.reply({
                content: `✅ Existing queue found: ${foundChannel}`,
                ephemeral: true
            });
        }

        // Create queue channel
        const channel = await interaction.guild.channels.create({
            name: `waitlist-${gamemode}`,
            type: ChannelType.GuildText,
            permissionOverwrites: [
                {
                    id: interaction.guild.roles.everyone,
                    deny: [PermissionFlagsBits.ViewChannel]
                },
                {
                    id: interaction.user.id,
                    allow: [
                        PermissionFlagsBits.ViewChannel,
                        PermissionFlagsBits.SendMessages
                    ]
                }
            ]
        });

        // Save queue
        activeQueues.set(gamemode, channel.id);

        // Auto role give
        const role = interaction.guild.roles.cache.find(
            r => r.name.toLowerCase() === `waitlist-${gamemode}`
        );

        if (role) {
            await interaction.member.roles.add(role);
        }

        await interaction.reply({
            content: `✅ Queue opened: ${channel}`,
            ephemeral: true
        });
    }
};