const {
    SlashCommandBuilder,
    EmbedBuilder,
    ActionRowBuilder,
    StringSelectMenuBuilder,
    ButtonBuilder,
    ButtonStyle
} = require("discord.js");

const Queue = require("../../models/Queue");

module.exports = {
    data: new SlashCommandBuilder()
        .setName("setupqueue")
        .setDescription("Setup the MCTiers queue panel"),

    async execute(interaction) {

        const embed = new EmbedBuilder()
            .setColor("#57F287")
            .setTitle("✅ Queue Available!")
            .setDescription(
`The queue is now open and updates in real-time.

## 📋 Queue
No users in queue.

## 🧑‍💻 Active Tester
No tester selected.

## 🕒 Last Refresh
<t:${Math.floor(Date.now() / 1000)}:R>`
            )
            .setFooter({
                text: "MCTiers Queue"
            });

        const selectMenu =
            new StringSelectMenuBuilder()
                .setCustomId("queue_select")
                .setPlaceholder("Select Queue")
                .addOptions([
                    {
                        label: "Nodebuff",
                        value: "nodebuff"
                    },
                    {
                        label: "Crystal",
                        value: "crystal"
                    },
                    {
                        label: "SMP",
                        value: "smp"
                    },
                    {
                        label: "Axe",
                        value: "axe"
                    }
                ]);

        const menuRow =
            new ActionRowBuilder().addComponents(
                selectMenu
            );

        const buttonRow =
            new ActionRowBuilder().addComponents(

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
            components: [menuRow, buttonRow]
        });

        await Queue.findOneAndDelete({
            channelId: interaction.channel.id
        });

        await Queue.create({
            channelId: interaction.channel.id,
            messageId: message.id,
            queueType: "nodebuff",
            users: [],
            activeTester: "No tester selected.",
            isClosed: false
        });

        return interaction.reply({
            content: "✅ MCTiers queue panel created.",
            ephemeral: true
        });
    }
};
