const {
  EmbedBuilder,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  StringSelectMenuBuilder,
  ModalBuilder,
  TextInputBuilder,
  TextInputStyle
} = require("discord.js");

const { GAME_ROLES } = require("./config");

const REGISTER_CHANNEL_ID =
  "1501860819611422801";

const cooldowns = {};

async function sendRegisterPanel(channel) {

  const embed = new EmbedBuilder()
    .setColor("Blue")
    .setTitle("📋 PrimeTiers Registration")
    .setDescription(
`✅ Register your profile
✅ Select your gamemode
✅ Automatically receive roles
✅ 5 day cooldown system

Click the button below to begin.`
    )
    .setFooter({
      text: "PrimeTiers Network"
    });

  const row =
    new ActionRowBuilder().addComponents(
      new ButtonBuilder()
        .setCustomId("register")
        .setLabel("Register")
        .setStyle(ButtonStyle.Success)
    );

  await channel.send({
    embeds: [embed],
    components: [row]
  });
}

async function handleRegisterInteraction(
  interaction
) {

  // REGISTER BUTTON
  if (
    interaction.isButton() &&
    interaction.customId === "register"
  ) {

    const cooldown =
      cooldowns[interaction.user.id];

    if (
      cooldown &&
      Date.now() < cooldown
    ) {

      const left =
        Math.ceil(
          (cooldown - Date.now()) /
          86400000
        );

      return interaction.reply({
        content:
          `❌ You must wait ${left} day(s) before registering again.`,
        ephemeral: true
      });
    }

    const modal =
      new ModalBuilder()
        .setCustomId("username_modal")
        .setTitle("PrimeTiers Registration");

    const usernameInput =
      new TextInputBuilder()
        .setCustomId("minecraft_username")
        .setLabel("Minecraft Username")
        .setStyle(
          TextInputStyle.Short
        )
        .setRequired(true)
        .setPlaceholder(
          "Enter your IGN"
        );

    const row =
      new ActionRowBuilder().addComponents(
        usernameInput
      );

    modal.addComponents(row);

    return interaction.showModal(
      modal
    );
  }

  // USERNAME MODAL
  if (
    interaction.isModalSubmit() &&
    interaction.customId ===
      "username_modal"
  ) {

    const username =
      interaction.fields.getTextInputValue(
        "minecraft_username"
      );

    const menu =
      new ActionRowBuilder().addComponents(
        new StringSelectMenuBuilder()
          .setCustomId(
            "gamemode_select"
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
              label: "Crystal",
              value: "crystal"
            },
            {
              label: "Nethpot",
              value: "nethpot"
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
              label: "SMP",
              value: "smp"
            },
            {
              label: "Spear Mace",
              value: "spearmace"
            }
          ])
      );

    interaction.member.usernameData =
      username;

    return interaction.reply({
      content:
        `✅ Username Saved: ${username}\n\nSelect your gamemode.`,
      components: [menu],
      ephemeral: true
    });
  }

  // GAMEMODE SELECT
  if (
    interaction.isStringSelectMenu() &&
    interaction.customId ===
      "gamemode_select"
  ) {

    const selected =
      interaction.values[0];

    const roleId =
      GAME_ROLES[selected];

    const role =
      interaction.guild.roles.cache.get(
        roleId
      );

    if (!role) {
      return interaction.reply({
        content:
          "❌ Role not found.",
        ephemeral: true
      });
    }

    await interaction.member.roles.add(
      role
    );

    cooldowns[interaction.user.id] =
      Date.now() +
      5 * 24 * 60 * 60 * 1000;

    return interaction.reply({
      content:
        `✅ You received the ${role.name} role.\n🕒 Cooldown: 5 days`,
      ephemeral: true
    });
  }
}

module.exports = {
  sendRegisterPanel,
  handleRegisterInteraction
};
