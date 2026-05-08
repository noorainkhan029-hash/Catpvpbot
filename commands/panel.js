const {
  EmbedBuilder,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  StringSelectMenuBuilder
} = require("discord.js");

module.exports = {
  name: "panel",
  description: "Send testing panel",

  async execute(interaction) {

    const embed = new EmbedBuilder()
      .setColor("#5865F2")
      .setTitle("📋 PrimeTiers Testing Network")
      .setDescription(
`Welcome to the testing network.

✅ Register your profile
✅ Select your gamemode
✅ Wait for tester to open queue

━━━━━━━━━━━━━━━━━━━
📌 Available Modes
• Crystal
• NethPot
• SMP
• Sword
• Axe
• Mace
• Spear & Mace
━━━━━━━━━━━━━━━━━━━`
      );

    const registerRow =
      new ActionRowBuilder().addComponents(

        new ButtonBuilder()
          .setCustomId("register")
          .setLabel("Register Profile")
          .setStyle(ButtonStyle.Success)

      );

    const gamemodeRow =
      new ActionRowBuilder().addComponents(

        new StringSelectMenuBuilder()
          .setCustomId("gamemode_select")
          .setPlaceholder("Select Gamemode")
          .addOptions([
            {
              label: "Crystal",
              value: "crystal"
            },

            {
              label: "NethPot",
              value: "nethpot"
            },

            {
              label: "SMP",
              value: "smp"
            },

            {
              label: "Sword",
              value: "sword"
            },

            {
              label: "Axe",
              value: "axe"
            },

            {
              label: "Mace",
              value: "mace"
            },

            {
              label: "Spear & Mace",
              value: "spearmace"
            }
          ])

      );

    await interaction.channel.send({
      embeds: [embed],
      components: [
        registerRow,
        gamemodeRow
      ]
    });

    await interaction.reply({
      content: "✅ Panel sent.",
      ephemeral: true
    });

  }
};
