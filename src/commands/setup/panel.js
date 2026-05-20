const {
    ActionRowBuilder,
    ButtonBuilder,
    ButtonStyle,
    EmbedBuilder
} = require("discord.js");

const PANEL_CHANNEL_ID = "1501860819611422801";
const ALLOWED_ROLES = [
    "1498188043016999012",
    "1501510241928609863"
];

module.exports = {

    name: "panel",

    async execute(message) {

        if (message.channel.id !== PANEL_CHANNEL_ID) {
            return message.reply("❌ You can only use this command in the register channel.");
        }

        const hasPermission = message.member.roles.cache.some(role =>
            ALLOWED_ROLES.includes(role.id)
        );

        if (!hasPermission) {
            return message.reply("❌ You do not have permission to use this command.");
        }

        const messages = await message.channel.messages.fetch({ limit: 100 }).catch(() => null);

        if (messages) {
            const oldPanels = messages.filter(m => {
                if (m.author.id !== message.client.user.id) return false;
                if (!m.embeds.length) return false;

                const embed = m.embeds[0];

                return (
                    embed.title?.includes("MCTiers") ||
                    embed.description?.includes("PvP profile")
                );
            });

            for (const [, oldMsg] of oldPanels) {
                await oldMsg.delete().catch(() => null);
            }
        }

        const buttons = new ActionRowBuilder().addComponents(
            new ButtonBuilder()
                .setCustomId("register_profile")
                .setLabel("Register")
                .setEmoji("📝")
                .setStyle(ButtonStyle.Success),

            new ButtonBuilder()
                .setCustomId("register_profile")
                .setLabel("Update Profile")
                .setEmoji("🔄")
                .setStyle(ButtonStyle.Secondary),

            new ButtonBuilder()
                .setCustomId("rules_panel")
                .setLabel("Rules")
                .setEmoji("📜")
                .setStyle(ButtonStyle.Primary)
        );

        const embed = new EmbedBuilder()
            .setColor("#ff3131")
            .setTitle("📋 MCTiers v2 Registration")
            .setDescription(
`Welcome to **MCTiers v2**.\n\nRegister your PvP profile to:\n• Access tier-test queues\n• Unlock gamemode waitlists\n• Save your Minecraft username\n• Receive cooldown tracking\n• Update your profile anytime\n\nSelect an option below to continue.`
            )
            .setFooter({
                text: "MCTiers v2 • Professional Tier Test System"
            });

        await message.channel.send({
            embeds: [embed],
            components: [buttons]
        });

        await message.delete().catch(() => null);
    }
};
