const {
    SlashCommandBuilder,
    EmbedBuilder,
    ActionRowBuilder,
    ButtonBuilder,
    ButtonStyle
} = require("discord.js");

module.exports = {
    data: new SlashCommandBuilder()
        .setName("openqueue")
        .setDescription("Open a testing queue")
        .addStringOption(option =>
            option
                .setName("gamemode")
                .setDescription("Select gamemode")
                .setRequired(true)
                .addChoices(
                    { name: "Sword", value: "sword" },
                    { name: "Axe", value: "axe" },
                    { name: "UHC", value: "uhc" },
                    { name: "Crystal", value: "crystal" },
                    { name: "Netherite Pot", value: "nethpot" },
                    { name: "Diamond Pot", value: "diapot" }
                )
        ),

    async execute(interaction) {

        const gamemode = interaction.options.getString("gamemode");

        const activeTester = interaction.user.id;

        const embed = new EmbedBuilder()
            .setColor("#57F287")
            .setTitle(`✅ ${gamemode.charAt(0).toUpperCase() + gamemode.slice(1)} Tester Available!`)
            .setDescription(
                `The queue is now open and updates in real-time.`
            )
            .addFields(
                {
                    name: "📋 Queue",
                    value: "No players in queue."
                },
                {
                    name: "👨‍💻 Active Tester",
                    value: `<@${activeTester}>`
                },
                {
                    name: "🕒 Last Refresh",
                    value: `<t:${Math.floor(Date.now() / 1000)}:T>`
                }
            );

        const buttons = new ActionRowBuilder()
            .addComponents(
                new ButtonBuilder()
                    .setCustomId(`join_${gamemode}`)
                    .setLabel("Join")
                    .setStyle(ButtonStyle.Success),

                new ButtonBuilder()
                    .setCustomId(`leave_${gamemode}`)
                    .setLabel("Leave")
                    .setStyle(ButtonStyle.Secondary),

                new ButtonBuilder()
                    .setCustomId(`next_${gamemode}`)
                    .setLabel("Next")
                    .setStyle(ButtonStyle.Primary),

                new ButtonBuilder()
                    .setCustomId(`close_${gamemode}`)
                    .setLabel("Close")
                    .setStyle(ButtonStyle.Danger)
            );

        await interaction.reply({
            content: `✅ Opened ${gamemode} queue.`,
            ephemeral: true
        });

        await interaction.channel.send({
            content: `@here ${gamemode.charAt(0).toUpperCase() + gamemode.slice(1)} queue is now open.`,
            embeds: [embed],
            components: [buttons]
        });
    }
};
