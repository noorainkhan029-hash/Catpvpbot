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
`## Step 1: Register Your Profile
Click the button below to register.

## Step 2: Select Waitlist Role
Choose your gamemode below.

⚠️ Failure to provide authentic information may result in denied testing.`
        )

        .setFooter({
          text:
            "MCTiers Queue System"
        });

      // REGISTER BUTTON

      const registerButton =
        new ActionRowBuilder()

        .addComponents(

          new ButtonBuilder()

            .setCustomId(
              "register_button"
            )

            .setLabel(
              "Register / Update Profile"
            )

            .setStyle(
              ButtonStyle.Success
            )
        );

      // WAITLIST DROPDOWN

      const waitlistMenu =
        new ActionRowBuilder()

        .addComponents(

          new StringSelectMenuBuilder()

            .setCustomId(
              "waitlist_select"
            )

            .setPlaceholder(
              "Select a gamemode"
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
              },
              {
                label: "Spear Mace",
                value: "spearmace"
              }
            ])
        );

      await message.channel.send({
        embeds: [embed],
        components: [
          registerButton,
          waitlistMenu
        ]
      });
    }
  }
};
