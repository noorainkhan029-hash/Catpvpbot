const {
  EmbedBuilder,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  StringSelectMenuBuilder
} = require("discord.js");

const {
  GAME_ROLES
} = require("./config");

const REGISTER_CHANNEL_ID =
  "1501860819611422801";

async function sendRegisterPanel(client) {

  const channel =
    await client.channels.fetch(
      REGISTER_CHANNEL_ID
    );

  const messages =
    await channel.messages.fetch({
      limit: 10
    });

  const existing =
    messages.find(
      m =>
        m.author.id === client.user.id &&
        m.embeds.length > 0 &&
        m.embeds[0].title ===
          "📋 PrimeTiers Registration"
    );

  if (existing) return;

  const embed =
    new EmbedBuilder()
      .setColor("Blue")
      .setTitle(
        "📋 PrimeTiers Registration"
      )
      .setDescription(
`✅ Register your profile
✅ Select your gamemode
✅ Automatically receive roles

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

async function handleRegisterButton(
  interaction
) {

  const menu =
    new ActionRowBuilder().addComponents(
      new StringSelectMenuBuilder()
        .setCustomId("register_select")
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

  await interaction.reply({
    content:
      "Select your gamemode below.",
    components: [menu],
    ephemeral: true
  });
}

async function handleRegisterMenu(
  interaction
) {

  const roleId =
    GAME_ROLES[
      interaction.values[0]
    ];

  const role =
    interaction.guild.roles.cache.get(
      roleId
    );

  if (!role) {
    return interaction.reply({
      content: "❌ Role not found.",
      ephemeral: true
    });
  }

  await interaction.member.roles.add(
    role
  );

  await interaction.reply({
    content: `✅ You received the ${role.name} role.`,
    ephemeral: true
  });
}

module.exports = {
  sendRegisterPanel,
  handleRegisterButton,
  handleRegisterMenu
};
