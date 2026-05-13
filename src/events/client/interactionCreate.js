const {
  ModalBuilder,
  TextInputBuilder,
  TextInputStyle,
  ActionRowBuilder,
  EmbedBuilder,
  ChannelType,
  PermissionsBitField
} = require("discord.js");

module.exports = {
  name: "interactionCreate",

  async execute(interaction, client) {

    // =========================
    // REGISTER BUTTON
    // =========================

    if (
      interaction.isButton() &&
      interaction.customId === "register_button"
    ) {

      const select =
        new ActionRowBuilder()
          .addComponents(
            new StringSelectMenuBuilder()
              .setCustomId("account_select")
              .setPlaceholder("Select account type")
              .addOptions([
                {
                  label: "Premium",
                  value: "premium"
                },
                {
                  label: "Cracked",
                  value: "cracked"
                }
              ])
          );

      return interaction.reply({
        content: "Select account type.",
        components: [select],
        ephemeral: true
      });
    }

    // =========================
    // DROPDOWNS
    // =========================

    if (interaction.isStringSelectMenu()) {

      // ACCOUNT SELECT

      if (
        interaction.customId === "account_select"
      ) {

        const type =
          interaction.values[0];

        const modal =
          new ModalBuilder()
            .setCustomId(
              `register_modal_${type}`
            )
            .setTitle("Register");

        const username =
          new TextInputBuilder()
            .setCustomId("minecraft_username")
            .setLabel("Minecraft Username")
            .setStyle(
              TextInputStyle.Short
            )
            .setRequired(true);

        const row =
          new ActionRowBuilder()
            .addComponents(username);

        modal.addComponents(row);

        return interaction.showModal(modal);
      }

      // GAMEMODE SELECT

      if (
        interaction.customId === "gamemode_select"
      ) {

        try {

          const value =
            interaction.values[0];

          const roles = {

            crystal:
            "1501872130953052331",

            nethpot:
            "1501876278536573108",

            smp:
            "1501876369477472439",

            sword:
            "1501876660272631889",

            axe:
            "1501876832440422564",

            mace:
            "1501876948975095852",

            spearmace:
            "1501877128155631646"
          };

          const roleId =
            roles[value];

          const role =
            interaction.guild.roles.cache.get(roleId);

          if (!role) {

            return interaction.reply({
              content:
              "❌ Role not found.",
              ephemeral: true
            });
          }

          await interaction.member.roles.add(role);

          return interaction.reply({
            content:
`✅ Waitlist granted for ${value}`,
            ephemeral: true
          });

        } catch (err) {

          console.log(err);

          return interaction.reply({
            content:
            "❌ Failed to give role.",
            ephemeral: true
          });
        }
      }
    }

    // =========================
    // MODAL SUBMIT
    // =========================

    if (interaction.isModalSubmit()) {

      if (
        interaction.customId.startsWith(
          "register_modal_"
        )
      ) {

        const type =
          interaction.customId.replace(
            "register_modal_",
            ""
          );

        const username =
          interaction.fields.getTextInputValue(
            "minecraft_username"
          );

        return interaction.reply({
          content:
`✅ Registered as ${username} (${type})`,
          ephemeral: true
        });
      }
    }
  }
};
