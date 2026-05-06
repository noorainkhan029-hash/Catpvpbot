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
  PermissionsBitField,
  ChannelType
} = require('discord.js');

const TOKEN = "MTUwMTIxMTM1MDQ2NDk5MTM2Mw.Gg5qnj.JG47HzokQQt-uMhlzJ7Di67OkfdpbK_3JIzRO8";
const CLIENT_ID = "150121135046";

// CO-OWNER ROLE ID
const CO_OWNER_ROLE = "1498188043016999012";

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMembers,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
    GatewayIntentBits.GuildPresences
  ]
});

const profiles = new Map();
const queues = new Map();
const testedCooldown = new Map();
const dailyGamemode = new Map();

const gamemodes = [
  "netherite",
  "potion",
  "uhc",
  "smp",
  "crystal"
];

// SLASH COMMANDS
const commands = [

  new SlashCommandBuilder()
    .setName("tiertest")
    .setDescription("Open tier test panel"),

  new SlashCommandBuilder()
    .setName("openqueue")
    .setDescription("Open queue")
    .addStringOption(option =>
      option
        .setName("gamemode")
        .setDescription("Select gamemode")
        .setRequired(true)
        .addChoices(
          { name: "Netherite", value: "netherite" },
          { name: "Potion", value: "potion" },
          { name: "UHC", value: "uhc" },
          { name: "SMP", value: "smp" },
          { name: "Crystal", value: "crystal" }
        )
    ),

  new SlashCommandBuilder()
    .setName("stopbot")
    .setDescription("Stop the bot")

].map(cmd => cmd.toJSON());

const rest = new REST({ version: "10" }).setToken(TOKEN);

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

client.once("ready", () => {

  console.log(`Logged in as ${client.user.tag}`);

});

// CREATE WAITLIST ROLE + CHANNEL
async function createSystem(guild, gamemode) {

  let role = guild.roles.cache.find(
    r => r.name.toLowerCase() === `waitlist-${gamemode}`
  );

  if (!role) {

    role = await guild.roles.create({
      name: `waitlist-${gamemode}`,
      color: "Blue"
    });
  }

  let channel = guild.channels.cache.find(
    c => c.name === `waitlist-${gamemode}`
  );

  if (!channel) {

    channel = await guild.channels.create({
      name: `waitlist-${gamemode}`,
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

    const infoEmbed = new EmbedBuilder()
      .setColor("Green")
      .setTitle(`⚔️ ${gamemode.toUpperCase()} Waitlist`)
      .setDescription(
`✅ Queue system enabled

• Join queue when tester opens it
• One gamemode per day
• 2 day cooldown after test`
      );

    await channel.send({
      embeds: [infoEmbed]
    });
  }

  return role;
}

client.on("interactionCreate", async interaction => {

  // /tiertest
  if (
    interaction.isChatInputCommand() &&
    interaction.commandName === "tiertest"
  ) {

    const embed = new EmbedBuilder()
      .setColor("#ff2d55")
      .setTitle("📜 Evaluation Testing Waitlist & Roles")
      .setDescription(
`## Step 1: Register Profile
Click Register / Update Profile.

## Step 2: Get Waitlist Role
Select your gamemode.

• Username
• Region
• Premium / Cracked
• Contact Email

⚒️ Fake information may deny your test.`
      );

    const registerButton =
      new ActionRowBuilder().addComponents(

        new ButtonBuilder()
          .setCustomId("register")
          .setLabel("Register / Update Profile")
          .setStyle(ButtonStyle.Success)
      );

    const menu =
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
      components: [registerButton, menu]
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
  if (
    interaction.isStringSelectMenu() &&
    interaction.customId === "gamemode_select"
  ) {

    const gamemode = interaction.values[0];

    const profile =
      profiles.get(interaction.user.id);

    if (!profile) {

      return interaction.reply({
        content: "❌ Register profile first.",
        ephemeral: true
      });
    }

    // 2 DAY TEST COOLDOWN
    const tested =
      testedCooldown.get(interaction.user.id);

    if (
      tested &&
      Date.now() - tested < 172800000
    ) {

      return interaction.reply({
        content:
          "⏰ You already tested recently. Wait 2 days.",
        ephemeral: true
      });
    }

    // ONE GAMEMODE PER DAY
    const daily =
      dailyGamemode.get(interaction.user.id);

    if (
      daily &&
      Date.now() - daily < 86400000
    ) {

      return interaction.reply({
        content:
          "⏰ Only one gamemode per day.",
        ephemeral: true
      });
    }

    dailyGamemode.set(
      interaction.user.id,
      Date.now()
    );

    // REMOVE OLD ROLES + CHANNELS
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

      const oldChannel =
        interaction.guild.channels.cache.find(
          c => c.name === `waitlist-${gm}`
        );

      if (oldChannel) {

        await oldChannel.permissionOverwrites
          .delete(interaction.user.id)
          .catch(() => {});
      }
    }

    // CREATE ROLE + CHANNEL
    const role =
      await createSystem(
        interaction.guild,
        gamemode
      );

    await interaction.member.roles.add(role);

    const channel =
      interaction.guild.channels.cache.find(
        c => c.name === `waitlist-${gamemode}`
      );

    if (channel) {

      await channel.permissionOverwrites.edit(
        interaction.user.id,
        {
          ViewChannel: true
        }
      );
    }

    // PLAYER HEAD
    const head =
      profile.account.toLowerCase() === "premium"
        ? `https://mc-heads.net/avatar/${profile.username}`
        : `https://mc-heads.net/avatar/Steve`;

    const embed = new EmbedBuilder()
      .setColor("Green")
      .setTitle("✅ Registration Complete!")
      .setThumbnail(head)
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
          value: `waitlist-${gamemode}`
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

  // OPEN QUEUE
  if (
    interaction.isChatInputCommand() &&
    interaction.commandName === "openqueue"
  ) {

    if (
      !interaction.member.roles.cache.has(
        CO_OWNER_ROLE
      )
    ) {

      return interaction.reply({
        content:
          "❌ You cannot use this command.",
        ephemeral: true
      });
    }

    const gamemode =
      interaction.options.getString("gamemode");

    const role =
      interaction.guild.roles.cache.find(
        r =>
          r.name.toLowerCase() ===
          `waitlist-${gamemode}`
      );

    if (!role) {

      return interaction.reply({
        content:
          "❌ Waitlist role not found.",
        ephemeral: true
      });
    }

    const onlineUsers =
      role.members.filter(
        m =>
          m.presence &&
          m.presence.status !== "offline"
      );

    const mentions =
      onlineUsers.map(
        m => `<@${m.id}>`
      ).join(" ");

    queues.set(gamemode, []);

    const join =
      new ButtonBuilder()
        .setCustomId(`join_${gamemode}`)
        .setLabel("Join")
        .setStyle(ButtonStyle.Success);

    const leave =
      new ButtonBuilder()
        .setCustomId(`leave_${gamemode}`)
        .setLabel("Leave")
        .setStyle(ButtonStyle.Danger);

    const row =
      new ActionRowBuilder()
        .addComponents(join, leave);

    const embed = new EmbedBuilder()
      .setColor("Green")
      .setTitle(`🔥 ${gamemode.toUpperCase()} Queue Open`)
      .setDescription(
`Tester is available now.

Press Join to enter queue.`
      );

    await interaction.reply({
      content:
`${mentions || "@here"}`,
      embeds: [embed],
      components: [row]
    });
  }

  // JOIN QUEUE
  if (
    interaction.isButton() &&
    interaction.customId.startsWith("join_")
  ) {

    const gamemode =
      interaction.customId.split("_")[1];

    const queue =
      queues.get(gamemode) || [];

    if (
      queue.includes(interaction.user.id)
    ) {

      return interaction.reply({
        content:
          "❌ You already joined queue.",
        ephemeral: true
      });
    }

    queue.push(interaction.user.id);

    queues.set(gamemode, queue);

    await interaction.reply({
      content:
`✅ Joined queue.

Position: #${queue.length}`,
      ephemeral: true
    });
  }

  // LEAVE QUEUE
  if (
    interaction.isButton() &&
    interaction.customId.startsWith("leave_")
  ) {

    const gamemode =
      interaction.customId.split("_")[1];

    const queue =
      queues.get(gamemode) || [];

    const newQueue =
      queue.filter(
        id => id !== interaction.user.id
      );

    queues.set(gamemode, newQueue);

    await interaction.reply({
      content:
        "❌ You left the queue.",
      ephemeral: true
    });
  }

  // STOP BOT
  if (
    interaction.isChatInputCommand() &&
    interaction.commandName === "stopbot"
  ) {

    if (
      !interaction.member.roles.cache.has(
        CO_OWNER_ROLE
      )
    ) {

      return interaction.reply({
        content:
          "❌ You cannot use this command.",
        ephemeral: true
      });
    }

    await interaction.reply(
      "🛑 Bot shutting down..."
    );

    process.exit();
  }

});

client.login(TOKEN);
