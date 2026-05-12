const {
    SlashCommandBuilder,
    EmbedBuilder,
    ActionRowBuilder,
    StringSelectMenuBuilder,
    ButtonBuilder,
    ButtonStyle
} = require("discord.js");

const Queue = require("../../models/Queue");;

module.exports = {
    data: new SlashCommandBuilder()
        .setName("setupqueue")
        .setDescription("Setup PrimeTiers queue system"),

    async execute(interaction) {

        const embed = new EmbedBuilder()
            .setColor("Purple")
            .setTitle("🏆 PrimeTiers Queue")
            .setDescription(
`⚔️ Select a queue below.

🎮 Users are added in order.
🧑‍💻 Only testers can use NEXT.
⏳ Wait patiently for your turn.`
            )
            .setFooter({
                text: "PrimeTiers System"
            });

        const menu = new StringSelectMenuBuilder()
            .setCustomId("queue_select")
            .setPlaceholder("Select Queue")
            .addOptions([
                {
                    label: "NoDebuff",
                    value: "nodebuff"
                },
                {
                    label: "SMP Kit",
                    value: "smp"
                },
                {
                    label: "Crystal",
                    value: "crystal"
                }
            ]);

        const row1 = new ActionRowBuilder().addComponents(menu);

        const row2 = new ActionRowBuilder().addComponents(
            new ButtonBuilder()
                .setCustomId("join_queue")
                .setLabel("Join")
                .setStyle(ButtonStyle.Success),

            new ButtonBuilder()
                .setCustomId("leave_queue")
                .setLabel("Leave")
                .setStyle(ButtonStyle.Secondary),

            new ButtonBuilder()
                .setCustomId("next_queue")
                .setLabel("Next")
                .setStyle(ButtonStyle.Primary),

            new ButtonBuilder()
                .setCustomId("close_queue")
                .setLabel("Close")
                .setStyle(ButtonStyle.Danger)
        );

        const message = await interaction.channel.send({
            embeds: [embed],
            components: [row1, row2]
        });

        await Queue.create({
            guildId: interaction.guild.id,
            channelId: interaction.channel.id,
            messageId: message.id,
            queueType: "nodebuff",
            users: [],
            activeTester: "None"
        });

        await interaction.reply({
            content: "✅ Queue system created.",
            ephemeral: true
        });
    }
};
