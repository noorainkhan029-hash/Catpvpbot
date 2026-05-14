const {
    SlashCommandBuilder,
    ActionRowBuilder,
    ButtonBuilder,
    ButtonStyle
} = require("discord.js");

const Queue = require("../models/Queue");

module.exports = {
    data: new SlashCommandBuilder()
        .setName("openqueue")
        .setDescription("Open Queue")
        .addStringOption(o =>
            o.setName("gamemode")
                .setDescription("Gamemode")
                .setRequired(true)
                .addChoices(
                    { name: "NethPot", value: "nethpot" },
                    { name: "Crystal", value: "crystal" },
                    { name: "Sword", value: "sword" },
                    { name: "Axe", value: "axe" },
                    { name: "Mace", value: "mace" },
                    { name: "SMP", value: "smp" }
                )
        ),

    async execute(interaction) {

        const gamemode = interaction.options.getString("gamemode");

        const row = new ActionRowBuilder().addComponents(
            new ButtonBuilder()
                .setCustomId("join")
                .setLabel("Join")
                .setStyle(ButtonStyle.Success),

            new ButtonBuilder()
                .setCustomId("leave")
                .setLabel("Leave")
                .setStyle(ButtonStyle.Danger),

            new ButtonBuilder()
                .setCustomId("next")
                .setLabel("Next")
                .setStyle(ButtonStyle.Primary),

            new ButtonBuilder()
                .setCustomId("close")
                .setLabel("Close")
                .setStyle(ButtonStyle.Secondary)
        );

        const msg = await interaction.reply({
            content: "@here",
            embeds: [{
                color: 0x57F287,
                title: `✅ ${gamemode.toUpperCase()} Queue Open`,
                description:
`📋 Queue
No players yet.

🧑‍💻 Active Tester
<@${interaction.user.id}>

⏰ Updated: <t:${Math.floor(Date.now()/1000)}:R>`
            }],
            components: [row],
            fetchReply: true
        });

        await Queue.create({
            gamemode,
            players: [],
            active: interaction.user.id,
            messageId: msg.id,
            channelId: interaction.channel.id
        });
    }
};
