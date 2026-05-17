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

        // Delete old register panels
        const messages = await message.channel.messages.fetch({ limit: 100 }).catch(() => null);

        if (messages) {
            const oldPanels = messages.filter(m => {
                if (m.author.id !== message.client.user.id) return false;
                if (!m.embeds.length) return false;

                const embed = m.embeds[0];

                return (
                    embed.title?.includes("MCTiers") ||
                    embed.description?.includes("Register Your Profile") ||
                    embed.description?.includes("waitlist role")
                );
            });

            for (const [, oldMsg] of oldPanels) {
                await oldMsg.delete().catch(() => null);
            }
        }

        const registerButton = new ActionRowBuilder().addComponents(
            new ButtonBuilder()
                .setCustomId("register")
                .setLabel("Register / Update Profile")
                .setEmoji("📝")
                .setStyle(ButtonStyle.Success)
        );

        const waitlistDropdown = new ActionRowBuilder().addComponents(
            new StringSelectMenuBuilder()
                .setCustomId("waitlist_select")
                .setPlaceholder("Select Your Gamemode")
                .addOptions(
                    {
                        label: "Sword",
                        value: "sword",
                        emoji: {
                            id: "1505123350585016350",
                            name: "sword"
                        }
                    },
                    {
                        label: "Crystal",
                        value: "crystal",
                        emoji: {
                            id: "1505170405831217192",
                            name: "Crystal"
                        }
                    },
                    {
                        label: "NethPot",
                        value: "nethpot",
                        emoji: {
                            id: "1505123275578150953",
                            name: "nethpot"
                        }
                    },
                    {
                        label: "Axe",
                        value: "axe",
                        emoji: {
                            id: "1505123877221826580",
                            name: "Axe"
                        }
                    },
                    {
                        label: "SMP",
                        value: "smp",
                        emoji: {
                            id: "1505123561206190242",
                            name: "SMP"
                        }
                    },
                    {
                        label: "Mace",
                        value: "mace",
                        emoji: {
                            id: "1505123512455794790",
                            name: "Mace"
                        }
                    },
                    {
                        label: "UHC",
                        value: "uhc",
                        emoji: {
                            id: "1505123828412715029",
                            name: "UHC"
                        }
                    }
                )
        );

        const embed = new EmbedBuilder()
            .setColor("#ff3131")
            .setTitle("📋 MCTiers Testing Waitlist & Roles")
            .setDescription(
`## 📝 Step 1: Register Your Profile
Click the **Register / Update Profile** button to save your IGN and account type.

## 🎮 Step 2: Get a Waitlist Role
After registering, use the dropdown below to receive your gamemode waitlist role.

### 📌 Registration Information
• **Username:** Minecraft account you will test on
• **Account Type:** Premium or Cracked

### 👾 Skin URL (Cracked Only)
• Upload your skin on Mineskin.org
• Copy the generated image address
• Paste it into the register form

⚠️ Failure to provide authentic information may result in a denied test.

**MCTiers Queue System**`
            )
            .setFooter({
                text: "MCTiers • Professional Queue System"
            });

        await message.channel.send({
            embeds: [embed],
            components: [registerButton, waitlistDropdown]
        });

        await message.delete().catch(() => null);
    }
};