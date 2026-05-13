const {
  Events,
  ModalBuilder,
  TextInputBuilder,
  TextInputStyle,
  ActionRowBuilder,
  StringSelectMenuBuilder,
  EmbedBuilder
} = require("discord.js");

const mongoose = require("mongoose");

const profileSchema = new mongoose.Schema({
  userId: String,
  username: String,
  accountType: String
});

const Profile =
  mongoose.models.Profile ||
  mongoose.model("Profile", profileSchema);

module.exports = {
  name: Events.InteractionCreate,

  async execute(interaction) {

    // REGISTER BUTTON
    if (
      interaction.isButton() &&
      interaction.customId === "register_profile"
    ) {

      const menu =
        new ActionRowBuilder().addComponents(
          new StringSelectMenuBuilder()
            .setCustomId("account_select")
            .setPlaceholder("Select account type")
            .addOptions([
              {
                label: "Premium",
                value: "premium",
                description: "Premium Minecraft account"
              },
              {
                label: "Cracked",
                value: "cracked",
                description: "Cracked Minecraft account"
              }
            ])
        );

      return interaction.reply({
        content: "Select your account type:",
        components: [menu],
        ephemeral: true
      });
    }

    // ACCOUNT SELECT
    if (
      interaction.isStringSelectMenu() &&
      interaction.customId === "account_select"
    ) {

      const selected =
        interaction.values[0];

      const modal = new ModalBuilder()
        .setCustomId(`register_modal_${selected}`)
        .setTitle("MCTiers Registration");

      const usernameInput =
        new TextInputBuilder()
          .setCustomId("minecraft_username")
          .setLabel("Minecraft Username")
          .setStyle(TextInputStyle.Short)
          .setRequired(true);

      const row =
        new ActionRowBuilder()
          .addComponents(usernameInput);

      modal.addComponents(row);

      await interaction.showModal(modal);
    }

    // REGISTER MODAL
    if (
      interaction.isModalSubmit() &&
      interaction.customId.startsWith("register_modal_")
    ) {

      const accountType =
        interaction.customId.replace(
          "register_modal_",
          ""
        );

      const username =
        interaction.fields.getTextInputValue(
          "minecraft_username"
        );

      await Profile.findOneAndUpdate(
        {
          userId: interaction.user.id
        },
        {
          userId: interaction.user.id,
          username,
          accountType
        },
        {
          upsert: true
        }
      );

      const embed =
        new EmbedBuilder()
          .setColor("Green")
          .setTitle("✅ Registration Complete")
          .setDescription(
`Username: **${username}**
Account Type: **${accountType}**

Now go and select your waitlist role below 😈`
          );

      return interaction.reply({
        embeds: [embed],
        ephemeral: true
      });
    }

    // WAITLIST SELECT
    if (
      interaction.isStringSelectMenu() &&
      interaction.customId === "waitlist_select"
    ) {

      const gamemode =
        interaction.values[0];

      const profile =
        await Profile.findOne({
          userId: interaction.user.id
        });

      if (!profile) {
        return interaction.reply({
          content:
            "❌ You must register first.",
          ephemeral: true
        });
      }

      return interaction.reply({
        content:
`✅ Waitlist granted for ${gamemode}!`,
        ephemeral: true
      });
    }

  }
};
