const {
    SlashCommandBuilder
} = require("discord.js");

const activeQueues = new Map();

const queueChannels = {
    crystal: "1501875818224423093",
    nethpot: "1505102908822261860",
    axe: "1501875962655146014",
    mace: "1501876037443911800",
    sword: "1501875903846682634",
    smp: "1501876179043483648",
    spearmace: "1501878748285239346"
};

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

        const existing = activeQueues.get(gamemode);

        if (existing) {
            return interaction.reply({
                content: "❌ Queue already open.",
                ephemeral: true
            });
        }

        const channelId = queueChannels[gamemode];

        if (!channelId) {
            return interaction.reply({
                content: "❌ Invalid gamemode.",
                ephemeral: true
            });
        }

        const channel = interaction.guild.channels.cache.get(channelId);

        if (!channel) {
            return interaction.reply({
                content: "❌ Queue channel not found.",
                ephemeral: true
            });
        }

        activeQueues.set(gamemode, channel.id);

        await interaction.reply({
            content: `✅ Queue opened in ${channel}`,
            ephemeral: true
        });
    }
};
