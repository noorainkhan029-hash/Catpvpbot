const {
  Client,
  GatewayIntentBits,
  REST,
  Routes,
  SlashCommandBuilder,
  EmbedBuilder,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  StringSelectMenuBuilder,
  ModalBuilder,
  TextInputBuilder,
  TextInputStyle,
  ChannelType,
  PermissionsBitField
} = require('discord.js');

const TOKEN = "MTUwMTIxMTM1MDQ2NDk5MTM2Mw.Gg5qnj.JG47HzokQQt-uMhlzJ7Di67OkfdpbK_3JIzRO8";
const CLIENT_ID = "150121135046";

const client = new Client({
  intents: [GatewayIntentBits.Guilds]
});

const profiles = new Map();
const cooldowns = new Map();

const gamemodes = [
  "netherite",
  "potion",
  "uhc",
  "smp",
  "crystal"
];

const commands = [
  new SlashCommandBuilder()
    .setName('tiertest')
    .setDescription('Open waitlist registration panel')
].map(command => command.toJSON());

const rest = new REST({ version: '10' }).setToken(TOKEN);

(async () => {
  try {
    console.log('Registering slash command...');

    await rest.put(
      Routes.applicationCommands(CLIENT_ID),
      { body: commands }
    );

    console.log('Slash command registered!');
  } catch (error) {
    console.error(error);
  }
})();

client.once('ready', () => {
  console.log(`Logged in as ${client.user.tag}`);
});

async function createWaitlistSystem(guild, mode) {

  let role = guild.roles.cache.find(
    r => r.name.toLowerCase() === `waitlist-${mode}`
  );

  if (!role) {
    role = await guild.roles.create({
      name: `waitlist-${mode}`,
      color: "Blue",
      reason: "Auto waitlist role"
    });
  }

  let channel = guild.channels.cache.find(
    c => c.name === `waitlist-${mode}`
  );

  if (!channel) {
    channel = await guild.channels.create({
      name: `waitlist-${mode}`,
      type: ChannelType.GuildText,
      permissionOverwrites: [
        {
          id: guild.roles.everyone.id,
          deny: [PermissionsBitField.Flags.ViewChannel]
        },
        {
          id: role.id,
          allow: [PermissionsBitField.Flags.ViewChannel]
        }
      ]
    });

    const waitlistEmbed = new EmbedBuilder()
      .setColor("Green")
      .setTitle(`⚔️ AS/AU ${mode.toUpperCase()} Waiting List`)
      .setDescription(
`Being in the waitlist simply means you are waiting to be tested.

Please be patient while testers are available.

✅ Press JOIN to enter queue.
❌ Press LEAVE to exit queue.

🏆 Only one gamemode per day.
⏰ 2-day cooldown after testing.`
      );

    const buttons = new ActionRowBuilder().addComponents(
      new ButtonBuilder()
        .setCustomId(`join_${mode}`)
        .setLabel("Join")
        .setStyle(ButtonStyle.Success),

      new ButtonBuilder()
        .setCustomId(`leave_${mode}`)
        .setLabel("Leave")
        .setStyle(ButtonStyle.Danger)
    );

    await channel.send({
      embeds: [waitlistEmbed],
      components: [buttons]
    });
  }

  return role;
}

client.on('interactionCreate', async interaction => {

  // SLASH COMMAND
  if (interaction.isChatInputCommand()) {

    if (interaction.commandName === 'tiertest') {

      const embed = new EmbedBuilder()
        .setColor("#ff2d55")
        .setTitle("📜 Evaluation Testing Waitlist & Roles")
        .setDescription(
`## Step 1: Register Your Profile
Click the \`Register / Update Profile\` button.

## Step 2: Get a Waitlist Role
Select your gamemode.

• Region: NA / EU / AS-AU
• Username: Minecraft Username
• Account Type: Premium / Cracked
• Contact Email: Premium only

⚒️ Fake information may deny your test.`
        );

      const buttonRow = new ActionRowBuilder().addComponents(
        new ButtonBuilder()
          .setCustomId("register")
          .setLabel("Register / Update Profile")
          .setStyle(ButtonStyle.Success)
      );

      const selectRow = new ActionRowBuilder().addComponents(
        new StringSelectMenuBuilder()
          .setCustomId("gamemode_select")
          .setPlaceholder("Select gamemode")
          .addOptions([
            {
              label: "Netherite",
              value: "netherite",
              emoji: "⚔️"
            },
            {
              label: "Potion",
              value: "potion",
              emoji: "🧪"
            },
            {
              label: "UHC",
              value: "uhc",
              emoji: "🏹"
            },
            {
              label: "SMP",
              value: "smp",
              emoji: "🌍"
            },
            {
              label: "Crystal",
              value: "crystal",
              emoji: "💎"
            }
          ])
      );

      await interaction.reply({
        embeds: [embed],
        components: [buttonRow, selectRow]
      });
    }
  }

  // REGISTER BUTTON
  if (interaction.isButton()) {

    if (interaction.customId === "register") {

      const modal = new ModalBuilder()
        .setCustomId("register_modal")
        .setTitle("Register Profile");

      const username = new TextInputBuilder()
        .setCustomId("username")
        .setLabel("Minecraft Username")
        .setStyle(TextInputStyle.Short)
        .setRequired(true);

      const region = new TextInputBuilder()
        .setCustomId("region")
        .setLabel("Region (NA/EU/AS-AU)")
        .setStyle(TextInputStyle.Short)
        .setRequired(true);

      const account = new TextInputBuilder()
        .setCustomId("account")
        .setLabel("Premium or Cracked")
        .setStyle(TextInputStyle.Short)
        .setRequired(true);

      const email = new TextInputBuilder()
        .setCustomId("email")
        .setLabel("Contact Email (Premium only)")
        .setStyle(TextInputStyle.Short)
        .setRequired(false);

      modal.addComponents(
        new ActionRowBuilder().addComponents(username),
        new ActionRowBuilder().addComponents(region),
        new ActionRowBuilder().addComponents(account),
        new ActionRowBuilder().addComponents(email)
      );

      await interaction.showModal(modal);
    }

    // JOIN BUTTON
    if (interaction.customId.startsWith("join_")) {

      const mode = interaction.customId.split("_")[1];

      await interaction.reply({
        content: `✅ You joined ${mode} queue.`,
        ephemeral: true
      });
    }

    // LEAVE BUTTON
    if (interaction.customId.startsWith("leave_")) {

      const mode = interaction.customId.split("_")[1];

      await interaction.reply({
        content: `❌ You left ${mode} queue.`,
        ephemeral: true
      });
    }
  }

  // MODAL SUBMIT
  if (interaction.isModalSubmit()) {

    if (interaction.customId === "register_modal") {

      const username = interaction.fields.getTextInputValue("username");
      const region = interaction.fields.getTextInputValue("region");
      const account = interaction.fields.getTextInputValue("account");
      const email = interaction.fields.getTextInputValue("email");

      profiles.set(interaction.user.id, {
        username,
        region,
        account,
        email
      });

      await interaction.reply({
        content: "✅ Profile Registered! Now select your gamemode.",
        ephemeral: true
      });
    }
  }

  // GAMEMODE SELECT
  if (interaction.isStringSelectMenu()) {

    if (interaction.customId === "gamemode_select") {

      const mode = interaction.values[0];

      const profile = profiles.get(interaction.user.id);

      if (!profile) {
        return interaction.reply({
          content: "❌ Register profile first.",
          ephemeral: true
        });
      }

      const last = cooldowns.get(interaction.user.id);

      if (last && Date.now() - last < 86400000) {
        return interaction.reply({
          content: "⏰ You can only select one gamemode per day.",
          ephemeral: true
        });
      }

      cooldowns.set(interaction.user.id, Date.now());

      // REMOVE OLD ROLES
      for (const gm of gamemodes) {

        const oldRole = interaction.guild.roles.cache.find(
          r => r.name.toLowerCase() === `waitlist-${gm}`
        );

        if (oldRole && interaction.member.roles.cache.has(oldRole.id)) {
          await interaction.member.roles.remove(oldRole);
        }
      }

      // CREATE ROLE + CHANNEL
      const role = await createWaitlistSystem(
        interaction.guild,
        mode
      );

      await interaction.member.roles.add(role);

      const avatar =
        profile.account.toLowerCase() === "premium"
          ? `https://mc-heads.net/avatar/${profile.username}`
          : `https://mc-heads.net/avatar/Steve`;

      const embed = new EmbedBuilder()
        .setColor("Green")
        .setTitle("✅ Registration Complete!")
        .setThumbnail(avatar)
        .addFields(
          {
            name: "👤 Username",
            value: profile.username
          },
          {
            name: "🌍 Region",
            value: profile.region
          },
          {
            name: "💎 Account Type",
            value: profile.account
          },
          {
            name: "🎮 Selected Waitlist",
            value: `waitlist-${mode}`
          }
        );

      if (
        profile.account.toLowerCase() === "premium" &&
        profile.email
      ) {
        embed.addFields({
          name: "📧 Email",
          value: profile.email
        });
      }

      await interaction.reply({
        embeds: [embed],
        ephemeral: true
      });
    }
  }
});

client.login(TOKEN);
