const {
    EmbedBuilder,
    ActionRowBuilder,
    ButtonBuilder,
    ButtonStyle,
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

                    .setColor("#ED4245")

                    .setTitle(
                        "📋 MCTiers Testing Waitlist & Roles"
                    )

                    .setDescription(
`**Step 1: Register Your Profile**
Click the **Register / Update Profile** button to save your IGN and account type.

**Step 2: Get a Waitlist Role**
After registering, use the dropdown to select a gamemode and receive its waitlist role.

• **Username:** the account you will be testing on
• **Account Type:** Premium or Cracked

👾 **Skin URL (Cracked Only)**
• Mineskin.org → upload skin → Generate
• Copy Image Address from preview
• Paste that URL in the register form

⚠️ Failure to provide authentic information may result in a denied test.`
                    )

                    .setFooter({

                        text:
                            "MCTiers System"
                    });

            // Register Button
            const buttonRow =
                new ActionRowBuilder()

                    .addComponents(

                        new ButtonBuilder()

                            .setCustomId(
                                "register_profile"
                            )

                            .setLabel(
                                "Register / Update Profile"
                            )

                            .setStyle(
                                ButtonStyle.Success
                            )
                    );

            // Dropdown
            const menu =
                new StringSelectMenuBuilder()

                    .setCustomId(
                        "waitlist_select"
                    )

                    .setPlaceholder(
                        "Select a gamemode to get the waitlist role"
                    )

                    .addOptions([

                        {

                            label:
                                "Crystal",

                            value:
                                "crystal",

                            emoji:
                                "💎"
                        },

                        {

                            label:
                                "Sword",

                            value:
                                "sword",

                            emoji:
                                "⚔️"
                        },

                        {

                            label:
                                "Axe",

                            value:
                                "axe",

                            emoji:
                                "🪓"
                        },

                        {

                            label:
                                "SMP",

                            value:
                                "smp",

                            emoji:
                                "🛏️"
                        },

                        {

                            label:
                                "Nethpot",

                            value:
                                "nethpot",

                            emoji:
                                "🧪"
                        },

                        {

                            label:
                                "Mace",

                            value:
                                "mace",

                            emoji:
                                "🔨"
                        },

                        {

                            label:
                                "Spear & Mace",

                            value:
                                "spearmace",

                            emoji:
                                "🗡️"
                        }
                    ]);

            const menuRow =
                new ActionRowBuilder()

                    .addComponents(menu);

            return message.channel.send({

                embeds: [embed],

                components: [
                    buttonRow,
                    menuRow
                ]
            });
        }
    }
};
