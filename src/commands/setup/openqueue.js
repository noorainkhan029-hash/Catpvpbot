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

        const queueName = `waitlist-${gamemode}`;

        // If command used inside a waitlist channel,
        // rename and reuse current channel instead of creating new one
        if (interaction.channel.name.startsWith("waitlist-")) {

            await interaction.channel.setName(queueName);

            activeQueues.set(gamemode, interaction.channel.id);

            return interaction.reply({
                content: `✅ Queue opened in this channel: ${interaction.channel}`,
                ephemeral: true
            });
        }

        // Check existing queue from memory
        const existing = activeQueues.get(gamemode);

        if (existing) {
            const existingChannel = interaction.guild.channels.cache.get(existing);

            if (existingChannel) {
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

        // Check existing channel after restart
        const foundChannel = interaction.guild.channels.cache.find(
            c => c.name === queueName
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

        // Create new queue channel
        const channel = await interaction.guild.channels.create({
            name: queueName,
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

        activeQueues.set(gamemode, channel.id);

        const role = interaction.guild.roles.cache.find(
            r => r.name.toLowerCase() === queueName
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