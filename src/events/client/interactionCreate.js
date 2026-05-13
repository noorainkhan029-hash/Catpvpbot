const {
  Events,
  ModalBuilder,
  TextInputBuilder,
  TextInputStyle,
  ActionRowBuilder,
  StringSelectMenuBuilder,
  EmbedBuilder
} = require("discord.js");

const profiles = new Map();
const queues = new Map();

module.exports = {
  name: Events.InteractionCreate,

  async execute(interaction) {

    // =========================
    // SLASH COMMANDS
    // =========================

    if (interaction.isChatInputCommand()) {

      const command =
        interaction.client.commands.get(
          interaction.commandName
        );

      if (!command) return;

      try {
        await command.execute(interaction);
      } catch (err) {
        console.log(err);

        if (!interaction.replied) {
          await interaction.reply({
            content: "Error.",
            ephemeral: true
          });
        }
      }
    }

    // =========================
    // REGISTER BUTTON
    // =========================

    if (interaction.isButton()) {

      // REGISTER BUTTON

      if (
        interaction.customId ===
        "register_profile"
      ) {

        const menu =
          new StringSelectMenuBuilder()
            .setCustomId(
              "account_select"
            )
            .setPlaceholder(
              "Choose account type"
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

      // JOIN QUEUE

      if (
        interaction.customId ===
        "join_queue"
      ) {

        const channelId =
          interaction.channel.id;

        if (!queues.has(channelId)) {
          queues.set(channelId, []);
        }

        const queue =
          queues.get(channelId);

        if (
          queue.includes(
            interaction.user.id
          )
        ) {
          return interaction.reply({
            content:
              "Already in queue.",
            ephemeral: true
          });
        }

        queue.push(
          interaction.user.id
        );

        return interaction.reply({
          content:
            "✅ Joined queue.",
          ephemeral: true
        });
      }

      // LEAVE QUEUE

      if (
        interaction.customId ===
        "leave_queue"
      ) {

        const channelId =
          interaction.channel.id;

        if (!queues.has(channelId)) {
          return interaction.reply({
            content:
              "Queue empty.",
            ephemeral: true
          });
        }

        const queue =
          queues.get(channelId);

        const index =
          queue.indexOf(
            interaction.user.id
          );

        if (index === -1) {
          return interaction.reply({
            content:
              "Not in queue.",
            ephemeral: true
          });
        }

        queue.splice(index, 1);

        return interaction.reply({
          content:
            "❌ Left queue.",
          ephemeral: true
        });
      }

      // NEXT BUTTON

      if (
        interaction.customId.startsWith(
          "next_"
        )
      ) {

        const channelId =
          interaction.channel.id;

        const queue =
          queues.get(channelId) || [];

        if (queue.length === 0) {
          return interaction.reply({
            content:
              "Queue empty.",
            ephemeral: true
          });
        }

        const nextUser =
          queue.shift();

        const categoryId =
          "1502168943585132605";

        const channel =
          await interaction.guild.channels.create({
            name:
              `test-${nextUser}`,
            type: 0,
            parent: categoryId,
            permissionOverwrites: [
              {
                id:
                  interaction.guild.id,
                deny: ["ViewChannel"]
              },
              {
                id: nextUser,
                allow: [
                  "ViewChannel",
                  "SendMessages"
                ]
              },
              {
                id:
                  interaction.user.id,
                allow: [
                  "ViewChannel",
                  "SendMessages"
                ]
              }
            ]
          });

        await channel.send(
`✅ Test started for <@${nextUser}>`
        );

        return interaction.reply({
          content:
            "Opened test channel.",
          ephemeral: true
        });
      }
    }

    // =========================
    // DROPDOWNS
    // =========================

    if (
      interaction.isStringSelectMenu()
    ) {

      // ACCOUNT TYPE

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

        modal.addComponents(
          new ActionRowBuilder().addComponents(
            username
          )
        );

        return interaction.showModal(
          modal
        );
      }

      // WAITLIST ROLE

      if (
        interaction.customId ===
        "gamemode_select"
      ) {

        const value =
          interaction.values[0];

        const roles = {

          sword:
            "1501876660272631889",

          nethpot:
            "1501876278536573108",

          crystal:
            "1501872130953052331",

          axe:
            "1501876832440422564",

          smp:
            "1501876369477472439",

          mace:
            "1501876948975095852",

          spearmace:
            "1501877128155631646"
        };

        const roleId =
          roles[value];

        if (!roleId) {
          return interaction.reply({
            content:
              "Role not found.",
            ephemeral: true
          });
        }

        await interaction.member.roles.add(
          roleId
        );

        return interaction.reply({
          content:
`✅ Waitlist granted for ${value}`,
          ephemeral: true
        });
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

        profiles.set(
          interaction.user.id,
          {
            username,
            type
          }
        );

        return interaction.reply({
          content:
`✅ Registered as ${username} (${type})

Now select your waitlist role.`,
          ephemeral: true
        });
      }
    }
  }
};
