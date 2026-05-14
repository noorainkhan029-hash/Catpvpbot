const {
  ModalBuilder,
  TextInputBuilder,
  TextInputStyle,
  ActionRowBuilder
} = require("discord.js");

module.exports = {
  name: "interactionCreate",

  async execute(interaction) {

    // ================= REGISTER BUTTON =================

    if (
      interaction.isButton() &&
      interaction.customId === "register"
    ) {

      const modal =
        new ModalBuilder()
          .setCustomId("register_modal")
          .setTitle("Register Profile");

      const username =
        new TextInputBuilder()
          .setCustomId("minecraft_username")
          .setLabel("Minecraft Username")
          .setStyle(TextInputStyle.Short)
          .setRequired(true);

      const accountType =
        new TextInputBuilder()
          .setCustomId("account_type")
          .setLabel("Premium or Cracked")
          .setStyle(TextInputStyle.Short)
          .setRequired(true);

      const skinUrl =
        new TextInputBuilder()
          .setCustomId("skin_url")
          .setLabel("Skin URL (Optional)")
          .setStyle(TextInputStyle.Short)
          .setRequired(false);

      modal.addComponents(
        new ActionRowBuilder()
          .addComponents(username),

        new ActionRowBuilder()
          .addComponents(accountType),

        new ActionRowBuilder()
          .addComponents(skinUrl)
      );

      return interaction.showModal(modal);
    }

    // ================= WAITLIST DROPDOWN =================

    if (
      interaction.isStringSelectMenu() &&
      interaction.customId === "waitlist_select"
    ) {

      await interaction.deferReply({
        ephemeral: true
      });

      const roleId =
        interaction.values[0];

      const role =
        interaction.guild.roles.cache.get(roleId);

      if (!role) {

        return interaction.editReply({
          content: "Role not found."
        });
      }

      await interaction.member.roles.add(role);

      return interaction.editReply({
        content:
`✅ You received ${role.name}`
      });
    }

    // ================= REGISTER MODAL =================

    if (
      interaction.isModalSubmit() &&
      interaction.customId === "register_modal"
    ) {

      await interaction.deferReply({
        ephemeral: true
      });

      const username =
        interaction.fields.getTextInputValue(
          "minecraft_username"
        );

      const accountType =
        interaction.fields.getTextInputValue(
          "account_type"
        );

      const skinUrl =
        interaction.fields.getTextInputValue(
          "skin_url"
        );

      return interaction.editReply({

        content:

`✅ Profile Registered

👤 Username:
${username}

💎 Account:
${accountType}

🖼️ Skin:
${skinUrl || "None"}`
      });
    }
  }
};
