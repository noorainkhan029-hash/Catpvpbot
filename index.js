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

// ONLY CO-OWNER ROLE
const CO_OWNER_ROLE_ID = "1501477624310923335";

const client = new Client({
  intents: [GatewayIntentBits.Guilds]
});

const profiles = new Map();
const queues = new Map();
const cooldowns = new Map();

const gamemodes = [
  "netherite",
  "potion",
  "uhc",
  "smp",
  "crystal"
];

// COMMANDS
const commands = [

  new SlashCommandBuilder()
    .setName('tiertest')
    .setDescription('Open tier test panel'),

  new SlashCommandBuilder()
    .setName('openqueue')
    .setDescription('Open testing queue')
    .addStringOption(option =>
      option
        .setName('gamemode')
        .setDescription('Select gamemode')
        .setRequired(true)
        .addChoices(
          { name: 'Netherite', value: 'netherite' },
          { name: 'Potion', value: 'potion' },
          { name: 'UHC', value: 'uhc' },
          { name: 'SMP', value: 'smp' },
          { name: 'Crystal', value: 'crystal' }
        )
    )

].map(command => command.toJSON());

const rest = new REST({ version: '10' }).setToken(TOKEN);

// REGISTER COMMANDS
(async () => {

  try {

    console.log("Registering commands...");

    await rest.put(
      Routes.applicationCommands(CLIENT_ID),
      { body: commands }
    );

    console.log("Commands registered!");

  } catch (err) {

    console.error(err);
  }

})();

client.once('ready', () => {

  console.log(`Logged in as ${client.user.tag}`);

});

// CREATE WAITLIST
async function createWaitlist(guild, mode) {

  let role = guild.roles.cache.find(
    r => r.name.toLowerCase() === `waitlist-${mode}`
  );

  if (!role) {

    role = await guild.roles.create({
      name: `waitlist-${mode}`,
      color: "Blue"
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

    const embed = new EmbedBuilder()
      .setColor("Green")
      .setTitle(`⚔️ ${mode.toUpperCase()} Waitlist`)
      .setDescription(
`✅ You now have access to this waitlist.

⏰ One gamemode per day.
🏆 2-day cooldown after testing.`
      );

    await channel.send({
      embeds: [embed]
    });
  }

  return role;
}

// INTERACTIONS
client.on('interactionCreate', async interaction => {

  // /tiertest
  if (
    interaction.isChatInputCommand() &&
    interaction.commandName === "tiertest"
  ) {

    const embed = new EmbedBuilder()
      .setColor("#ff2d55")
      .setTitle("📜 Evaluation Testing Waitlist & Roles")
      .setDescription(
`## Step 1: Register Your Profile
Click Register / Update Profile.

## Step 2: Get Waitlist Role
Select your gamemode.

• Username
• Region
• Premium / Cracked
• Contact Email

⚒️ Fake information may deny your test.`
      );

    const buttonRow =
      new ActionRowBuilder().addComponents(

        new ButtonBuilder()
          .setCustomId("register")
          .setLabel("Register / Update Profile")
          .setStyle(ButtonStyle.Success)
      );

    const selectRow =
      new ActionRowBuilder().addComponents(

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

  // REGISTER BUTTON
  if (
    interaction.isButton() &&
    interaction.customId === "register"
  ) {

    const modal = new ModalBuilder()
      .setCustomId("register_modal")
      .setTitle("Register Profile");

    const username =
      new TextInputBuilder()
        .setCustomId("username")
        .setLabel("Minecraft Username")
        .setStyle(TextInputStyle.Short)
        .setRequired(true);

    const region =
      new TextInputBuilder()
        .setCustomId("region")
        .setLabel("Region")
        .setStyle(TextInputStyle.Short)
        .setRequired(true);

    const account =
      new TextInputBuilder()
        .setCustomId("account")
        .setLabel("Premium or Cracked")
        .setStyle(TextInputStyle.Short)
        .setRequired(true);

    const email =
      new TextInputBuilder()
        .setCustomId("email")
        .setLabel("Contact Email")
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

  // MODAL SUBMIT
  if (interaction.isModalSubmit()) {

    if (interaction.customId === "register_modal") {

      const username =
        interaction.fields.getTextInputValue("username");

      const region =
        interaction.fields.getTextInputValue("region");

      const account =
        interaction.fields.getTextInputValue("account");

      const email =
        interaction.fields.getTextInputValue("email");

      profiles.set(interaction.user.id, {
        username,
        region,
        account,
        email
      });

      await interaction.reply({
        content:
          "✅ Profile Registered! Now select your gamemode.",
        ephemeral: true
      });
    }
  }

  // GAMEMODE SELECT
  if (interaction.isStringSelectMenu()) {

    if (interaction.customId === "gamemode_select") {

      const mode = interaction.values[0];

      const profile =
        profiles.get(interaction.user.id);

      if (!profile) {

        return interaction.reply({
          content:
            "❌ Register profile first.",
          ephemeral: true
        });
      }

      const last =
        cooldowns.get(interaction.user.id);

      if (
        last &&
        Date.now() - last < 86400000
      ) {

        return interaction.reply({
          content:
            "⏰ Only one gamemode per day.",
          ephemeral: true
        });
      }

      cooldowns.set(
        interaction.user.id,
        Date.now()
      );

      // REMOVE OLD ROLES
      for (const gm of gamemodes) {

        const oldRole =
          interaction.guild.roles.cache.find(
            r =>
              r.name.toLowerCase() ===
              `waitlist-${gm}`
          );

        if (
          oldRole &&
          interaction.member.roles.cache.has(oldRole.id)
        ) {

          await interaction.member.roles.remove(oldRole);
        }
      }

      const role =
        await createWaitlist(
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
            name: "🎮 Waitlist",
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

  // /openqueue
  if (
    interaction.isChatInputCommand() &&
    interaction.commandName === "openqueue"
  ) {

    const hasPermission =
      interaction.member.roles.cache.has(
        CO_OWNER_ROLE_ID
      );

    if (!hasPermission) {

      return interaction.reply({
        content:
          "❌ You cannot use this command.",
        ephemeral: true
      });
    }

    const mode =
      interaction.options.getString("gamemode");

    const channel =
      interaction.guild.channels.cache.find(
        c => c.name === `waitlist-${mode}`
      );

    if (!channel) {

      return interaction.reply({
        content:
          "❌ Waitlist channel not found.",
        ephemeral: true
      });
    }

    queues.set(mode, []);

    const embed = new EmbedBuilder()
      .setColor("Green")
      .setTitle(`🎮 ${mode.toUpperCase()} Queue`)
      .setDescription(
`✅ Queue is OPEN.

👨‍⚖️ Active Tester:
${interaction.user}

📋 Queue:
Nobody joined yet.`
      );

    const buttons =
      new ActionRowBuilder().addComponents(

        new ButtonBuilder()
          .setCustomId(`joinqueue_${mode}`)
          .setLabel("Join")
          .setStyle(ButtonStyle.Success),

        new ButtonBuilder()
          .setCustomId(`leavequeue_${mode}`)
          .setLabel("Leave")
          .setStyle(ButtonStyle.Danger)
      );

    await channel.send({
      content: "@here",
      embeds: [embed],
      components: [buttons]
    });

    await interaction.reply({
      content:
        `✅ ${mode} queue opened.`,
      ephemeral: true
    });
  }

  // JOIN QUEUE
  if (
    interaction.isButton() &&
    interaction.customId.startsWith("joinqueue_")
  ) {

    const mode =
      interaction.customId.split("_")[1];

    const queue =
      queues.get(mode) || [];

    if (
      queue.includes(interaction.user.id)
    ) {

      return interaction.reply({
        content:
          "❌ Already in queue.",
        ephemeral: true
      });
    }

    queue.push(interaction.user.id);

    queues.set(mode, queue);

    const list =
      queue
        .map(
          (id, i) =>
            `${i + 1}. <@${id}>`
        )
        .join("\n");

    const embed = new EmbedBuilder()
      .setColor("Green")
      .setTitle(`🎮 ${mode.toUpperCase()} Queue`)
      .setDescription(
`📋 Queue:

${list}`
      );

    await interaction.update({
      embeds: [embed],
      components:
        interaction.message.components
    });
  }

  // LEAVE QUEUE
  if (
    interaction.isButton() &&
    interaction.customId.startsWith("leavequeue_")
  ) {

    const mode =
      interaction.customId.split("_")[1];

    let queue =
      queues.get(mode) || [];

    queue = queue.filter(
      id => id !== interaction.user.id
    );

    queues.set(mode, queue);

    const list =
      queue.length
        ? queue.map(
            (id, i) =>
              `${i + 1}. <@${id}>`
          ).join("\n")
        : "Nobody in queue.";

    const embed = new EmbedBuilder()
      .setColor("Red")
      .setTitle(`🎮 ${mode.toUpperCase()} Queue`)
      .setDescription(
`📋 Queue:

${list}`
      );

    await interaction.update({
      embeds: [embed],
      components:
        interaction.message.components
    });
  }

});

client.login(TOKEN);
