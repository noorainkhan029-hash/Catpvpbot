const {
    ActionRowBuilder,
    ButtonBuilder,
    ButtonStyle,
    StringSelectMenuBuilder
} = require("discord.js");

const emojis = require("../../config/emojis");

module.exports = {

    name: "panel",

    async execute(message) {

        const registerButton =
            new ActionRowBuilder()
                .addComponents(

                    new ButtonBuilder()
                        .setCustomId("register")
                        .setLabel(
                            "Register / Update Profile"
                        )
                        .setStyle(
                            ButtonStyle.Success
                        )
                );

        const waitlistDropdown =
            new ActionRowBuilder()
                .addComponents(

                    new StringSelectMenuBuilder()
                        .setCustomId(
                            "waitlist_select"
                        )

                        .setPlaceholder(
"Select a gamemode to get the waitlist role"
                        )

                        .addOptions(

                            {
                                label: "NethPot",
                                value: "nethpot",
                                emoji: {
                                    id: "1337343461665275905"
                                }
                            },

                            {
                                label: "Crystal",
                                value: "crystal",
                                emoji: {
                                    id: "1388725885829517484"
                                }
                            },

                            {
                                label: "Sword",
                                value: "sword",
                                emoji: {
                                    id: "1389192870824513648"
                                }
                            },

                            {
                                label: "Axe",
                                value: "axe",
                                emoji: {
                                    id: "1337343463670153226"
                                }
                            },

                            {
                                label: "Mace",
                                value: "mace",
                                emoji: {
                                    id: "1360563645465231441"
                                }
                            },

                            {
                                label: "SMP",
                                value: "smp",
                                emoji: {
                                    id: "1337343467386441738"
                                }
                            }
                        )
                );

        await message.channel.send({

            embeds: [{

                color: 0xED4245,

                title:
"📋 MCTiers Testing Waitlist & Roles",

                description:

`# Step 1: Register Your Profile

Click the Register / Update Profile button to save your IGN and account type.

# Step 2: Get a Waitlist Role

After registering, use the dropdown to select a gamemode and receive its waitlist role.

• Username: the account you will be testing on
• Account Type: Premium or Cracked

# 👾 Skin URL (Cracked Only)

• Mineskin.org → upload skin → Generate
• Copy Image Address from the preview
• Paste that URL in the register form

⚠️ Failure to provide authentic information may result in a denied test.

MCTiers Queue System`
            }],

            components: [
                registerButton,
                waitlistDropdown
            ]
        });

        await message.delete().catch(() => {});
    }
};
