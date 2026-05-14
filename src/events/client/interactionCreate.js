const {
    ModalBuilder,
    TextInputBuilder,
    TextInputStyle,
    ActionRowBuilder
} = require("discord.js");

module.exports = {
    name: "interactionCreate",

    async execute(interaction) {
        try {

            // BUTTON
            if (interaction.isButton()) {

                if (interaction.customId === "register") {

                    const modal = new ModalBuilder()
                        .setCustomId("register_modal")
                        .setTitle("Register Profile");

                    const username = new TextInputBuilder()
                        .setCustomId("username")
                        .setLabel("Minecraft Username")
                        .setStyle(TextInputStyle.Short)
                        .setRequired(true);

                    const accountType = new TextInputBuilder()
                        .setCustomId("account_type")
                        .setLabel("Premium or Cracked")
                        .setStyle(TextInputStyle.Short)
                        .setRequired(true);

                    const skinUrl = new TextInputBuilder()
                        .setCustomId("skin_url")
                        .setLabel("Skin URL")
                        .setStyle(TextInputStyle.Short)
                        .setRequired(false);

                    modal.addComponents(
                        new ActionRowBuilder().addComponents(username),
                        new ActionRowBuilder().addComponents(accountType),
                        new ActionRowBuilder().addComponents(skinUrl)
                    );

                    await interaction.showModal(modal);
                    return;
                }
            }

            // MODAL SUBMIT
            if (interaction.isModalSubmit()) {

                if (interaction.customId === "register_modal") {

                    const username = interaction.fields.getTextInputValue("username");
                    const accountType = interaction.fields.getTextInputValue("account_type");
                    const skinUrl = interaction.fields.getTextInputValue("skin_url") || "None";

                    await interaction.reply({
                        content:
`✅ Profile Registered

👤 Username: ${username}
📦 Account Type: ${accountType}
🎨 Skin URL: ${skinUrl}`,
                        ephemeral: true
                    });

                    return;
                }
            }

            // DROPDOWN
            if (interaction.isStringSelectMenu()) {

                if (interaction.customId === "gamemode_select") {

                    const value = interaction.values[0];

                    await interaction.reply({
                        content: `✅ You selected: ${value}`,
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
