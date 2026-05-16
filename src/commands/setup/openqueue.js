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

        // Fix stale queues
        const existing = activeQueues.get(gamemode);

        if (existing) {

            const existingChannel =
                interaction.guild.channels.cache.get(existing);

            if (existingChannel) {
                return interaction.reply({
                    content: "❌ Queue already open.",
                    ephemeral: true
                });
            }

            activeQueues.delete(gamemode);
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
