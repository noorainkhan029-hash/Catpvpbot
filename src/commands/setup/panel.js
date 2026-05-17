const {
    ActionRowBuilder,
    ButtonBuilder,
    ButtonStyle,
    EmbedBuilder
} = require("discord.js");

module.exports = {

    name: "panel",

    async execute(message) {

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

        const embed = new EmbedBuilder()
            .setColor("#ff3131")
            .setTitle("📋 MCTiers Testing Waitlist & Roles")
            .setDescription(
`## 📝 Step 1: Register Your Profile
Click the **Register / Update Profile** button below.

## 🎮 Step 2: Choose Account Type
Select whether your Minecraft account is Premium or Cracked.

## 👤 Step 3: Enter Minecraft Username
Enter the username you will use during your tier test.

## 🎯 Step 4: Select Waitlist Role
After registration, the bot will automatically show the waitlist dropdown.

⚠️ Providing fake information may result in denied testing.

**MCTiers Queue System**`
            )
            .setFooter({
                text: "MCTiers • Professional Queue System"
            });

        await message.channel.send({
            embeds: [embed],
            components: [registerButton]
        });

        await message.delete().catch(() => null);
    }
};