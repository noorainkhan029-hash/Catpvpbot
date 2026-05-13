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

      const embed = new EmbedBuilder()
        .setColor("#ff3c3c")
        .setTitle("📋 MCTiers Testing Waitlist & Roles")
        .setDescription(
`## Step 1: Register Your Profile
Click the **Register / Update Profile** button to save your IGN and account type.

## Step 2: Get a Waitlist Role
After registering, use the dropdown to select a gamemode and receive its waitlist role.

• Username: the account you will be testing on
• Account Type: Premium or Cracked

## 👾 Skin URL (Cracked Only)
• Mineskin.org → upload skin → Generate
• Copy Image Address from the preview
• Paste that URL in the register form

⚠️ Failure to provide authentic information may result in a denied test.`
        )
        .setFooter({
          text: "MCTiers Queue System"
        });

      const registerButton = new ActionRowBuilder()
        .addComponents(
          new ButtonBuilder()
            .setCustomId("register_profile")
            .setLabel("Register / Update Profile")
            .setStyle(ButtonStyle.Success)
        );

      const gamemodeMenu = new ActionRowBuilder()
        .addComponents(
          new StringSelectMenuBuilder()
            .setCustomId("waitlist_select")
            .setPlaceholder("Select a gamemode to get the waitlist role")
            .addOptions([
              {
                label: "Sword",
                value: "sword",
                emoji: "1389192870824513648"
              },
              {
                label: "NethPot",
                value: "nethpot",
                emoji: "1337343461665275905"
              },
              {
                label: "Crystal",
                value: "crystal",
                emoji: "1388725885829517484"
              },
              {
                label: "Axe",
                value: "axe",
                emoji: "1337343463670153226"
              },
              {
                label: "SMP",
                value: "smp",
                emoji: "1337343467386441738"
              },
              {
                label: "Mace",
                value: "mace",
                emoji: "1360563645465231441"
              },
              {
                label: "UHC",
                value: "uhc",
                emoji: "1389196371739021312"
              },
              {
                label: "Dia SMP",
                value: "diasmp",
                emoji: "1443551971951906899"
              }
            ])
        );

      await message.channel.send({
        embeds: [embed],
        components: [registerButton, gamemodeMenu]
      });

    }
  }
};
