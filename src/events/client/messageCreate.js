const {
    EmbedBuilder,
    ActionRowBuilder,
    ButtonBuilder,
    ButtonStyle,
    ChannelType,
    PermissionFlagsBits
} = require("discord.js");

module.exports = {

    name: "messageCreate",

    async execute(message) {

        if (message.author.bot) return;

        // Tester Role
        const testerRole =
            "1501510241928609863";

        // !panel
        if (message.content === "!panel") {

            if (
                !message.member.roles.cache.has(
                    testerRole
                )
            ) {

                return message.reply({

                    content:
                        "❌ Only testers can use this command."
                });
            }

            const embed =
                new EmbedBuilder()

                    .setColor("#5865F2")

                    .setTitle(
                        "🎮 MCTiers Registration"
                    )

                    .setDescription(
`Welcome to the MCTiers registration system.

Click the button below to begin registration.

📋 Requirements:
• Valid Minecraft account
• Fair play
• Respect testers

Good luck.`
                    )

                    .setFooter({

                        text:
                            "MCTiers System"
                    });

            const row =
                new ActionRowBuilder().addComponents(

                    new ButtonBuilder()

                        .setCustomId(
                            "register_panel"
                        )

                        .setLabel("Register")

                        .setEmoji("📝")

                        .setStyle(
                            ButtonStyle.Success
                        )
                );

            return message.channel.send({

                embeds: [embed],

                components: [row]
            });
        }
    }
};
