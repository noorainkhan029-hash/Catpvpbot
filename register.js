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

const config = require("./config.js");

const REGISTER_CHANNEL_ID =
  "1501860819611422801";

// SAVE USERS
const profiles = {};

// SEND PANEL
async function sendRegisterPanel(client) {

  const channel =
    await client.channels.fetch(
      REGISTER_CHANNEL_ID
    );

  if (!channel) return;

  // DELETE OLD PANELS
  const messages =
    await channel.messages.fetch({
      limit: 20
    });

  const oldPanels =
    messages.filter(
      m =>
        m.author.id === client.user.id &&
        m.embeds.length > 0
    );

  for (const msg of oldPanels.values()) {

    try {
      await msg.delete();
    } catch {}

  }

  // EMBED
  const embed =
    new EmbedBuilder()

      .setColor("#ff4d4d")

      .setTitle(
        "📋 PrimeTiers Testing Waitlist & Roles"
      )

      .setDescription(
`## Step 1: Register Your Profile
Click the **Register / Update Profile** button to save your IGN and account type.

## Step 2: Get a Waitlist Role
After registering, use the dropdown to select a gamemode and receive its waitlist role.

• **Username:** the account you will be testing on
• **Account Type:** Premium or Cracked
• **Skin URL:** Optional

⚠️ Failure to provide authentic information may result in a denied test.`
      )

      .setFooter({
        text: "MC PVP TIER TEST"
      });

  // BUTTON
  const buttonRow =
    new ActionRowBuilder().addComponents(

      new ButtonBuilder()
        .setCustomId("register")
        .setLabel(
          "Register / Update Profile"
        )
        .setStyle(
          ButtonStyle.Success
        )

    );

  // DROPDOWN
  const menuRow =
    new ActionRowBuilder().addComponents(

      new StringSelectMenuBuilder()

        .setCustomId(
          "register_select"
        )

        .setPlaceholder(
          "Select a gamemode to get the waitlist role"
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

  // SEND
  await channel.send({
    embeds: [embed],
    components: [
      buttonRow,
      menuRow
    ]
  });
}

// REGISTER BUTTON
async function handleRegisterButton(
  interaction
) {

  const modal =
    new ModalBuilder()

      .setCustomId(
        "register_modal"
      )

      .setTitle(
        "Register Profile"
      );

  // USERNAME
  const username =
    new TextInputBuilder()

      .setCustomId(
        "username"
      )

      .setLabel(
        "Minecraft Username"
      )

      .setStyle(
        TextInputStyle.Short
      )

      .setRequired(true);

  // ACCOUNT TYPE
  const accountType =
    new TextInputBuilder()

      .setCustomId(
        "account_type"
      )

      .setLabel(
        "Account Type (Premium/Cracked)"
      )

      .setStyle(
        TextInputStyle.Short
      )

      .setRequired(true);

  // SKIN URL
  const skinUrl =
    new TextInputBuilder()

      .setCustomId(
        "skin_url"
      )

      .setLabel(
        "Skin URL (Optional)"
      )

      .setStyle(
        TextInputStyle.Short
      )

      .setRequired(false);

  modal.addComponents(

    new ActionRowBuilder().addComponents(
      username
    ),

    new ActionRowBuilder().addComponents(
      accountType
    ),

    new ActionRowBuilder().addComponents(
      skinUrl
    )

  );

  return interaction.showModal(
    modal
  );
}

// MODAL SUBMIT
async function handleRegisterModal(
  interaction
) {

  const username =
    interaction.fields.getTextInputValue(
      "username"
    );

  const accountType =
    interaction.fields.getTextInputValue(
      "account_type"
    );

  const skinUrl =
    interaction.fields.getTextInputValue(
      "skin_url"
    );

  // SAVE PROFILE
  profiles[
    interaction.user.id
  ] = {

    username,
    accountType,
    skinUrl

  };

  return interaction.reply({

    content:
`✅ Profile Registered

👤 Username: ${username}
📦 Account Type: ${accountType}
🖼️ Skin URL Saved Successfully.`,

    ephemeral: true

  });
}

// WAITLIST ROLE
async function handleRegisterMenu(
  interaction
) {

  // CHECK PROFILE
  if (
    !profiles[
      interaction.user.id
    ]
  ) {

    return interaction.reply({

      content:
        "❌ You must register first.",

      ephemeral: true

    });

  }

  const gamemode =
    interaction.values[0];

  const roleId =
    config.GAME_ROLES[
      gamemode
    ];

  if (!roleId) {

    return interaction.reply({

      content:
        "❌ Role not configured.",

      ephemeral: true

    });

  }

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

  // ADD ROLE
  await interaction.member.roles.add(
    role
  );

  return interaction.reply({

    content:
      `✅ You received the ${role.name} role.`,

    ephemeral: true

  });
}

module.exports = {

  sendRegisterPanel,
  handleRegisterButton,
  handleRegisterModal,
  handleRegisterMenu

};
