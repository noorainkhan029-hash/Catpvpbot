const {
    ModalBuilder,
    TextInputBuilder,
    TextInputStyle,
    ActionRowBuilder,
    StringSelectMenuBuilder
} = require("discord.js");

module.exports = {
    name: "interactionCreate",

    async execute(interaction, client) {
        try {

            // SLASH COMMANDS
            if (interaction.isChatInputCommand()) {

                const command = client.commands.get(interaction.commandName);

                if (!command) {
                    return interaction.reply({
                        content: "❌ This slash command is not registered correctly.",
                        ephemeral: true
                    });
                }

                await command.execute(interaction, client);
                return;
            }

            // BUTTONS
            if (interaction.isButton()) {

                await interaction.deferUpdate().catch(() => {});

                // REGISTER BUTTON
                if (interaction.customId === "register") {

                    const selectMenu = new StringSelectMenuBuilder()
                        .setCustomId("account_type_select")
                        .setPlaceholder("🔎 Select your account type")
                        .addOptions([
                            {
                                label: "Premium",
                                description: "Register with premium account",
                                value: "Premium"
                            },
                            {
                                label: "Cracked",
                                description: "Register with cracked account",
                                value: "Cracked"
                            }
                        ]);

                    const row = new ActionRowBuilder().addComponents(selectMenu);

                    await interaction.followUp({
                        content: "# 📝 Profile Registration — Step 1/2\n👀 Select your **account type** below to continue.",
                        components: [row],
                        ephemeral: true
                    });

                    return;
                }

                // QUEUE BUTTONS
                if (interaction.customId === "join_queue") {
                    await interaction.followUp({
                        content: "✅ You joined the queue.",
                        ephemeral: true
                    });
                    return;
                }

                if (interaction.customId === "leave_queue") {
                    await interaction.followUp({
                        content: "📤 You left the queue.",
                        ephemeral: true
                    });
                    return;
                }

                if (interaction.customId === "next_queue") {
                    await interaction.followUp({
                        content: "⏭️ Queue moved to the next player.",
                        ephemeral: true
                    });
                    return;
                }

                if (interaction.customId === "close_queue") {
                    await interaction.followUp({
                        content: "🔒 Queue closed successfully.",
                        ephemeral: true
                    });
                    return;
                }
            }

            // SELECT MENUS
            if (interaction.isStringSelectMenu()) {

                // ACCOUNT TYPE SELECT
                if (interaction.customId === "account_type_select") {

                    const accountType = interaction.values[0];

                    const modal = new ModalBuilder()
                        .setCustomId(`register_modal_${accountType}`)
                        .setTitle("Register Profile");

                    const username = new TextInputBuilder()
                        .setCustomId("username")
                        .setLabel("Minecraft Username")
                        .setStyle(TextInputStyle.Short)
                        .setRequired(true);

                    const skinUrl = new TextInputBuilder()
                        .setCustomId("skin_url")
                        .setLabel("Skin URL (optional)")
                        .setStyle(TextInputStyle.Short)
                        .setRequired(false);

                    modal.addComponents(
                        new ActionRowBuilder().addComponents(username),
                        new ActionRowBuilder().addComponents(skinUrl)
                    );

                    await interaction.showModal(modal);
                    return;
                }

                if (
                    interaction.customId === "gamemode_select" ||
                    interaction.customId === "waitlist_select"
                ) {

                    const value = interaction.values[0];

                    await interaction.reply({
                        content: `✅ Successfully joined the ${value} waitlist queue.`,
                        ephemeral: true
                    });

                    return;
                }
            }

            // MODAL SUBMIT
            if (interaction.isModalSubmit()) {

                if (interaction.customId.startsWith("register_modal_")) {

                    const accountType = interaction.customId.replace("register_modal_", "");

                    const username = interaction.fields.getTextInputValue("username");
                    const skinUrl = interaction.fields.getTextInputValue("skin_url") || "None";

                    await interaction.reply({
                        content:
`✅ Profile Registered\n\n👤 Username: ${username}\n📦 Account Type: ${accountType}\n🎨 Skin URL: ${skinUrl}`,
                        ephemeral: true
                    });

                    return;
                }
            }

        } catch (error) {
            console.error("Interaction Error:", error);

            if (interaction.replied || interaction.deferred) {
                await interaction.followUp({
                    content: "❌ Something went wrong while processing this interaction.",
                    ephemeral: true
                }).catch(() => {});
            } else {
                await interaction.reply({
                    content: "❌ Something went wrong while processing this interaction.",
                    ephemeral: true
                }).catch(() => {});
            }
        }
    }
};