const {
  Events,
  ModalBuilder,
  TextInputBuilder,
  TextInputStyle,
  ActionRowBuilder,
  StringSelectMenuBuilder,
  EmbedBuilder,
  ChannelType,
  PermissionFlagsBits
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
                value: "premium"
              },
              {
                label: "Cracked",
                value: "cracked"
              }
            ])
        );

      return interaction.reply({
        content: "Select account type",
        components: [menu],
        ephemeral: true
      });
    }

    // ACCOUNT SELECT
    if (
      interaction.isStringSelectMenu() &&
      interaction.customId === "account_select"
    ) {

      const type =
        interaction.values[0];

      const modal =
        new ModalBuilder()
          .setCustomId(`register_${type}`)
          .setTitle("MCTiers Registration");

      const username =
        new TextInputBuilder()
          .setCustomId("mc_username")
          .setLabel("Minecraft Username")
          .setStyle(TextInputStyle.Short)
          .setRequired(true);

      const row =
        new ActionRowBuilder()
          .addComponents(username);

      modal.addComponents(row);

      return interaction.showModal(modal);
    }

    // REGISTER MODAL
    if (
      interaction.isModalSubmit() &&
      interaction.customId.startsWith("register_")
    ) {

      const accountType =
        interaction.customId.replace(
          "register_",
          ""
        );

      const username =
        interaction.fields.getTextInputValue(
          "mc_username"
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

      return interaction.reply({
        embeds: [
          new EmbedBuilder()
            .setColor("Green")
            .setTitle("✅ Registration Complete")
            .setDescription(
`Username: **${username}**
Account Type: **${accountType}**

Now select a waitlist role below 😈`
            )
        ],
        ephemeral: true
      });
    }

    // WAITLIST ROLE SYSTEM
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
            "❌ Register first.",
          ephemeral: true
        });
      }

      const roleMap = {
        sword: "1501876088605773934",
        nethpot: "1501875903846682634",
        crystal: "1501875818224423093",
        axe: "1501875962655146014",
        mace: "1501876037443911800",
        smp: "1501876179043483648",
        diasmp: "1501878748285239346"
      };

      const roleId =
        roleMap[gamemode];

      const member =
        interaction.guild.members.cache.get(
          interaction.user.id
        );

      const role =
        interaction.guild.roles.cache.get(
          roleId
        );

      if (role) {
        await member.roles.add(role);
      }

      return interaction.reply({
        content:
`✅ Waitlist granted for ${gamemode}`,
        ephemeral: true
      });
    }

    // HT/LT RESULT SYSTEM
    if (
      interaction.isStringSelectMenu() &&
      interaction.customId.startsWith(
        "result_select_"
      )
    ) {

      const userId =
        interaction.customId.replace(
          "result_select_",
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

      // CREATE ROLE IF MISSING
      if (!role) {

        role =
          await interaction.guild.roles.create({
            name: result,
            reason: "Tier Role"
          });
      }

      await member.roles.add(role);

      return interaction.reply({
        content:
`✅ ${member.user.username} received ${result}`,
        ephemeral: true
      });
    }

    // NEXT BUTTON
    if (
      interaction.isButton() &&
      interaction.customId.startsWith(
        "next_"
      )
    ) {

      const queueUserId =
        interaction.customId.replace(
          "next_",
          ""
        );

      const queueUser =
        await interaction.guild.members.fetch(
          queueUserId
        );

      const tester =
        interaction.member;

      const channel =
        await interaction.guild.channels.create({
          name: `test-${queueUser.user.username}`,
          type: ChannelType.GuildText,
          parent:
            "1502168943585132605",

          permissionOverwrites: [
            {
              id: interaction.guild.id,
              deny: [
                PermissionFlagsBits.ViewChannel
              ]
            },
            {
              id: tester.id,
              allow: [
                PermissionFlagsBits.ViewChannel
              ]
            },
            {
              id: queueUser.id,
              allow: [
                PermissionFlagsBits.ViewChannel
              ]
            }
          ]
        });

      const resultMenu =
        new ActionRowBuilder().addComponents(
          new StringSelectMenuBuilder()
            .setCustomId(
              `result_select_${queueUser.id}`
            )
            .setPlaceholder(
              "Select test result"
            )
            .addOptions([
              {
                label: "HT5",
                value: "HT5"
              },
              {
                label: "HT4",
                value: "HT4"
              },
              {
                label: "HT3",
                value: "HT3"
              },
              {
                label: "HT2",
                value: "HT2"
              },
              {
                label: "HT1",
                value: "HT1"
              },
              {
                label: "LT1",
                value: "LT1"
              },
              {
                label: "LT2",
                value: "LT2"
              },
              {
                label: "LT3",
                value: "LT3"
              },
              {
                label: "LT4",
                value: "LT4"
              },
              {
                label: "LT5",
                value: "LT5"
              }
            ])
        );

      await channel.send({
        embeds: [
          new EmbedBuilder()
            .setColor("Green")
            .setTitle("✅ Test Started")
            .setDescription(
`Tester: ${tester}
Player: ${queueUser}`
            )
        ],
        components: [resultMenu]
      });

      return interaction.reply({
        content:
`✅ Test channel created: ${channel}`,
        ephemeral: true
      });
    }

  }
};
