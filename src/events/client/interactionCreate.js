const {
  Events,
  ModalBuilder,
  TextInputBuilder,
  TextInputStyle,
  ActionRowBuilder,
  StringSelectMenuBuilder,
  ChannelType,
  PermissionFlagsBits
} = require("discord.js");

const Profile = require("../../models/Profile");
const roles = require("../../config/queueRoles.js");

const queues = new Map();

module.exports = {

  name: Events.InteractionCreate,

  async execute(interaction) {

    try {

      // COMMANDS

      if (interaction.isChatInputCommand()) {

        const command =
          interaction.client.commands.get(
            interaction.commandName
          );

        if (!command) return;

        return command.execute(interaction);
      }

      // REGISTER BUTTON

      if (
        interaction.isButton() &&
        interaction.customId ===
        "register_button"
      ) {

        const menu =
          new StringSelectMenuBuilder()

          .setCustomId(
            "account_select"
          )

          .setPlaceholder(
            "Select account type"
          )

          .addOptions([
            {
              label: "Premium",
              value: "premium"
            },
            {
              label: "Cracked",
              value: "cracked"
            }
          ]);

        const row =
          new ActionRowBuilder()
          .addComponents(menu);

        return interaction.reply({
          content:
            "Select account type.",
          components: [row],
          ephemeral: true
        });
      }

      // SELECT MENUS

      if (
        interaction.isStringSelectMenu()
      ) {

        // ACCOUNT SELECT

        if (
          interaction.customId ===
          "account_select"
        ) {

          const type =
            interaction.values[0];

          const modal =
            new ModalBuilder()

            .setCustomId(
              `register_modal_${type}`
            )

            .setTitle(
              "Register Profile"
            );

          const username =
            new TextInputBuilder()

            .setCustomId(
              "minecraft_username"
            )

            .setLabel(
              "Minecraft Username"
            )

            .setStyle(
              TextInputStyle.Short
            )

            .setRequired(true);

          const row =
            new ActionRowBuilder()
            .addComponents(username);

          modal.addComponents(row);

          return interaction.showModal(
            modal
          );
        }

        // WAITLIST SELECT

        if (
          interaction.customId ===
          "waitlist_select"
        ) {

          await interaction.deferReply({
            ephemeral: true
          });

          const gamemode =
            interaction.values[0];

          const roleId =
            roles[gamemode];

          if (!roleId) {

            return interaction.editReply({
              content:
                "❌ Invalid gamemode."
            });
          }

          await interaction.member.roles.add(
            roleId
          );

          return interaction.editReply({
            content:
`✅ Waitlist granted for ${gamemode}`
          });
        }

        // TIER RESULT SELECT

        if (
          interaction.customId.startsWith(
            "tier_select_"
          )
        ) {

          await interaction.deferReply({
            ephemeral: true
          });

          const userId =
            interaction.customId.replace(
              "tier_select_",
              ""
            );

          const result =
            interaction.values[0];

          const member =
            await interaction.guild.members.fetch(
              userId
            );

          let role =
            interaction.guild.roles.cache.find(
              r => r.name === result
            );

          if (!role) {

            role =
              await interaction.guild.roles.create({
                name: result
              });
          }

          await member.roles.add(role);

          return interaction.editReply({
            content:
`✅ ${member.user.username} received ${result}`
          });
        }
      }

      // MODAL SUBMIT

      if (
        interaction.isModalSubmit()
      ) {

        if (
          interaction.customId.startsWith(
            "register_modal_"
          )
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
              userId:
                interaction.user.id
            },
            {
              userId:
                interaction.user.id,
              username,
              accountType
            },
            {
              upsert: true
            }
          );

          return interaction.reply({
            content:
`✅ Registered as ${username}`,
            ephemeral: true
          });
        }
      }

    } catch (err) {

      console.log(err);

      if (!interaction.replied) {

        return interaction.reply({
          content:
            "❌ Interaction failed.",
          ephemeral: true
        });
      }
    }
  }
};
