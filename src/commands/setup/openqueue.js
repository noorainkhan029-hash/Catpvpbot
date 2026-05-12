const {
    SlashCommandBuilder,
    EmbedBuilder,
    ActionRowBuilder,
    ButtonBuilder,
    ButtonStyle
} = require("discord.js");

const Queue = require("../../models/Queue");

module.exports = {

    data: new SlashCommandBuilder()
        .setName("openqueue")
        .setDescription("Open an MCTiers queue")

        .addStringOption(option =>
            option
                .setName("gamemode")
                .setDescription("Select gamemode")
                .setRequired(true)
                .addChoices(
                    {
                        name: "Nodebuff",
                        value: "Nodebuff"
                    },
                    {
                        name: "Crystal",
                        value: "Crystal"
                    },
                    {
                        name: "SMP",
                        value: "SMP"
                    },
                    {
                        name: "Axe",
                        value: "Axe"
                    }
                )
        ),

    async execute(interaction) {

        const gamemode =
            interaction.options.getString(
                "gamemode"
            );

        const embed = new EmbedBuilder()

            .setColor("#57F287")

            .setTitle(
                `✅ ${gamemode} Queue Available`
            )

            .setDescription(
`The queue is now open and updates in real-time.

## 📋 Queue
No users in queue.

## 🧑‍💻 Active Tester
<@${interaction.user.id}>

## 🕒 Last Refresh
<t:${Math.floor(Date.now() / 1000)}:R>`
            )

            .setFooter({
                text: "MCTiers Queue"
            });

        const buttons =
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

        const message =
            await interaction.channel.send({

                embeds: [embed],

                components: [buttons]
            });

        await Queue.findOneAndDelete({
            channelId: interaction.channel.id
        });

        await Queue.create({

            guildId: interaction.guild.id,

            channelId: interaction.channel.id,

            messageId: message.id,

            gamemode,

            testerId: interaction.user.id,

            users: [],

            isOpen: true
        });

        await interaction.reply({

            content:
                `✅ ${gamemode} queue opened.`,

            ephemeral: true
        });
    }
};
