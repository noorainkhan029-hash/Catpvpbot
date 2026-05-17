const {
    ActionRowBuilder,
    ButtonBuilder,
    ButtonStyle,
    StringSelectMenuBuilder,
    EmbedBuilder
} = require("discord.js");

module.exports = {

    name: "panel",

    async execute(message) {

        // Delete old panel messages from bot
        const messages = await message.channel.messages.fetch({ limit: 20 }).catch(() => null);

        if (messages) {
            const oldPanels = messages.filter(
                m =>
                    m.author.id === message.client.user.id &&
                    m.embeds.length > 0 &&
                    m.embeds[0].title?.includes("PrimeTiers Testing Waitlist")
            );

            for (const [, oldMsg] of oldPanels) {
                await oldMsg.delete().catch(() => null);
            }
        }

        const registerButton =
            new ActionRowBuilder()
                .addComponents(

                    new ButtonBuilder()
                        .setCustomId("register")
                        .setLabel("Register / Update Profile")
                        .setEmoji("📝")
                        .setStyle(ButtonStyle.Success)
                );

        const waitlistDropdown =
            new ActionRowBuilder()
                .addComponents(

                    new StringSelectMenuBuilder()
                        .setCustomId("waitlist_select")
                        .setPlaceholder(
                            "Select a gamemode to get the waitlist role"
                        )
                        .addOptions(
                            {
                                label: "NethPot",
                                value: "nethpot",
                                emoji: "⚔️"
                            },
                            {
                                label: "Crystal",
                                value: "crystal",
                                emoji: "💎"
                            },
                            {
                                label: "Sword",
                                value: "sword",
                                emoji: "🗡️"
                            },
                            {
                                label: "Axe",
                                value: "axe",
                                emoji: "🪓"
                            },
                            {
                                label: "Mace",
                                value: "mace",
                                emoji: "🔨"
                            },
                            {
                                label: "SMP",
                                value: "smp",
                                emoji: "🌍"
                            }
                        )
                );

        const embed = new EmbedBuilder()
            .setColor("#ED4245")
            .setTitle("📋 PrimeTiers Testing Waitlist & Roles")
            .setDescription(
`## Step 1: Register Your Profile
Click the **Register / Update Profile** button to save your IGN and account type.

## Step 2: Get a Waitlist Role
After registering, use the dropdown to select a gamemode and receive its waitlist role (**5-day cooldown** per gamemode).

• **Username:** the account you will be testing on
• **Account Type:** Premium or Cracked

## 👾 Skin URL (Cracked Only)
• Mineskin.org → upload skin → Generate
• Copy Image Address from the preview
• Paste that URL in the register form

⚠️ Failure to provide authentic information may result in a denied test.

PrimeTiers | Queue System`
            );

        await message.channel.send({
            embeds: [embed],
            components: [
                registerButton,
                waitlistDropdown
            ]
        });

        await message.reply({
            content: "✅ Professional register panel sent."
        }).catch(() => null);

        await message.delete().catch(() => {});
    }
};
