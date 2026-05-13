const {
    EmbedBuilder,
    ActionRowBuilder,
    StringSelectMenuBuilder
} = require("discord.js");

async function sendTestPanel(
    channel,
    user,
    tester,
    gamemode
) {

    const embed =
        new EmbedBuilder()

            .setColor("#5865F2")

            .setTitle(
                "🎮 MCTiers Test Panel"
            )

            .setDescription(
`${user}

Your test is now starting.

## 📋 Information
• Tester: ${tester}
• Gamemode: **${gamemode}**

Select the final result below after testing is completed.`
            )

            .setFooter({

                text:
                    "MCTiers Testing System"
            })

            .setTimestamp();

    const menu =
        new StringSelectMenuBuilder()

            .setCustomId(
                `test_result_${user.id}_${gamemode}`
            )

            .setPlaceholder(
                "Select HT/LT Result"
            )

            .addOptions([

                {
                    label: "HT1",
                    value: "ht1",
                    emoji: "🏆"
                },

                {
                    label: "HT2",
                    value: "ht2",
                    emoji: "🔥"
                },

                {
                    label: "HT3",
                    value: "ht3",
                    emoji: "⚡"
                },

                {
                    label: "HT4",
                    value: "ht4",
                    emoji: "💫"
                },

                {
                    label: "HT5",
                    value: "ht5",
                    emoji: "👑"
                },

                {
                    label: "LT1",
                    value: "lt1",
                    emoji: "🥉"
                },

                {
                    label: "LT2",
                    value: "lt2",
                    emoji: "🥈"
                },

                {
                    label: "LT3",
                    value: "lt3",
                    emoji: "🥇"
                },

                {
                    label: "LT4",
                    value: "lt4",
                    emoji: "⚔️"
                },

                {
                    label: "LT5",
                    value: "lt5",
                    emoji: "💀"
                }
            ]);

    const row =
        new ActionRowBuilder()
            .addComponents(menu);

    await channel.send({

        embeds: [embed],

        components: [row]
    });
}

module.exports = {
    sendTestPanel
};
