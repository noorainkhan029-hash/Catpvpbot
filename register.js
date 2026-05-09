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

// SAVE REGISTERED USERS
const registeredUsers = {};

// 5 DAY COOLDOWN
const cooldowns = {};

async function sendRegisterPanel(client) {

  const channel =
    await client.channels.fetch(
      config.REQUEST_CHANNEL_ID
    );

  const messages =
    await channel.messages.fetch({
      limit: 20
    });

  const existing =
    messages.find(
      m =>
        m.author.id === client.user.id &&
        m.embeds.length > 0 &&
        m.embeds[0].title?.includes(
          "PrimeTiers Testing Waitlist"
        )
    );

  if (existing) return;

  const embed =
    new EmbedBuilder()

      .setColor("#ff4d4d")

      .setTitle(
        "📋 PrimeTiers Testing Waitlist & Roles"
      )

      .setDescription(
`# Step 1: Register Your Profile

Click the **Register / Update Profile**
button to save your IGN and account type.

# Step 2: Get a Waitlist Role

After registering, use the dropdown
to select a gamemode and receive
its waitlist role.

• **Username:** account you test on
• **Account Type:** Premium or Cracked
• **Skin URL:** Optional

⚠️ Failure to provide authentic
information may result in denied tests.`
      )

      .setFooter({
        text: "MC PVP TIER TEST"
      });

  const buttonRow =
    new ActionRowBuilder()

      .addComponents(

        new ButtonBuilder()

          .setCustomId("register")

          .setLabel(
            "Register / Update Profile"
          )

          .setStyle(
            ButtonStyle.Success
          )
      );

  const menuRow =
    new ActionRowBuilder()

      .addComponents(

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
            }
          ])
      );

  await channel.send({

    embeds: [embed],

    components: [
      buttonRow,
      menuRow
    ]

  });
}

// BUTTON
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

  const account =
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

  const skin =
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
      account
    ),

    new ActionRowBuilder().addComponents(
      skin
    )
  );

  await interaction.showModal(
    modal
  );
}

// MODAL SUBMIT
async function handleRegisterModal(
  interaction
) {

  const username =
    interaction.fields.getTextInputValue(
      "minecraft_username"
    );

  const account =
    interaction.fields.getTextInputValue(
      "account_type"
    );

  const skin =
    interaction.fields.getTextInputValue(
      "skin_url"
    );

  // SAVE USER
  registeredUsers[
    interaction.user.id
  ] = {

    username,
    account,
    skin

  };

  await interaction.reply({

    content:
`✅ Profile Registered

👤 Username: ${username}
📦 Account Type: ${account}
🖼️ Skin URL Saved Successfully.`,

    ephemeral: true

  });
}

// SELECT MENU
async function handleRegisterMenu(
  interaction
) {

  const userData =
    registeredUsers[
      interaction.user.id
    ];

  if (!userData) {

    return interaction.reply({

      content:
        "❌ You must register first.",

      ephemeral: true

    });
  }

  const gamemode =
    interaction.values[0];

  // COOLDOWN
  if (
    cooldowns[
      `${interaction.user.id}_${gamemode}`
    ]
  ) {

    const expire =
      cooldowns[
        `${interaction.user.id}_${gamemode}`
      ];

    if (
      Date.now() < expire
    ) {

      return interaction.reply({

        content:
          "❌ 5-day cooldown active.",

        ephemeral: true

      });
    }
  }

  cooldowns[
    `${interaction.user.id}_${gamemode}`
  ] =
    Date.now() +
    5 * 24 * 60 * 60 * 1000;

  const roleId =
    config.GAME_ROLES[
      gamemode
    ];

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

  await interaction.reply({

    content:
`✅ ${gamemode.toUpperCase()} waitlist role received.`,

    ephemeral: true

  });
}

module.exports = {

  sendRegisterPanel,

  handleRegisterButton,

  handleRegisterMenu,

  handleRegisterModal

};
