const {
    EmbedBuilder,
    ActionRowBuilder,
    StringSelectMenuBuilder
} = require("discord.js");

module.exports = {

    name: "messageCreate",

    async execute(message) {

        if (message.author.bot) return;

        const testerRole =
            "1501510241928609863";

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

Select a registration type below to continue.

📋 Requirements
• Valid Minecraft account
• Fair play
• Respect testers

Good luck.`
                    )

                    .setFooter({

                        text:
                            "MCTiers System"
                    });

            const menu =
                new StringSelectMenuBuilder()

                    .setCustomId(
                        "register_select"
                    )

                    .setPlaceholder(
                        "Select Registration Type"
                    )

                    .addOptions([
                        {

                            label:
                                "Java Edition",

                            value:
                                "java",

                            emoji:
                                "☕"
                        },

                        {

                            label:
                                "Bedrock Edition",

                            value:
                                "bedrock",

                            emoji:
                                "🪨"
                        },

                        {

                            label:
                                "Crystal PvP",

                            value:
                                "crystal",

                            emoji:
                                "💎"
                        },

                        {

                            label:
                                "Sword PvP",

                            value:
                                "sword",

                            emoji:
                                "⚔️"
                        }
                    ]);

            const row =
                new ActionRowBuilder()
                    .addComponents(menu);

            return message.channel.send({

                embeds: [embed],

                components: [row]
            });
        }
    }
};
