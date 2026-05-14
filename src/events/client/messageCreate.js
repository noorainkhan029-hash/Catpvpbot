const {
  EmbedBuilder,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  StringSelectMenuBuilder
} = require("discord.js");

module.exports = {

  name: "messageCreate",

  async execute(message) {

    if (message.author.bot) return;

    if (message.content === "!panel") {

      const embed =
        new EmbedBuilder()

        .setColor("#ff3c3c")

        .setTitle(
          "📋 MCTiers Testing Waitlist & Roles"
        )

        .setDescription(
`## Step 1: Register Profile
Click the register button.

## Step 2: Select Waitlist Role
Choose your gamemode below.`
        );

      const buttonRow =
        new ActionRowBuilder()

        .addComponents(

          new ButtonBuilder()

            .setCustomId(
              "register_button"
            )

            .setLabel(
              "Register / Update Profile"
            )

            .setStyle(ButtonStyle.Success)
        );

      const dropdownRow =
        new ActionRowBuilder()

        .addComponents(

          new StringSelectMenuBuilder()

            .setCustomId(
              "waitlist_select"
            )

            .setPlaceholder(
              "Select Gamemode"
            )

            .addOptions([
              {
                label: "Sword",
                value: "sword"
              },
              {
                label: "Nethpot",
                value: "nethpot"
              },
              {
                label: "Crystal",
                value: "crystal"
              },
              {
                label: "Axe",
                value: "axe"
              },
              {
                label: "SMP",
                value: "smp"
              },
              {
                label: "Mace",
                value: "mace"
              }
            ])
        );

      await message.channel.send({
        embeds: [embed],
        components: [
          buttonRow,
          dropdownRow
        ]
      });
    }
  }
};
