const {
  Client,
  GatewayIntentBits,
  EmbedBuilder,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  ModalBuilder,
  TextInputBuilder,
  TextInputStyle,
  PermissionsBitField,
  ChannelType,
  Events,
  REST,
  Routes,
  SlashCommandBuilder
} = require("discord.js");

console.log("Starting bot...");

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMembers,
    GatewayIntentBits.GuildMessages
  ]
});

/* ================= CONFIG ================= */

const TOKEN = "MTUwMTUyNzIwOTA2MjQzMjg3Mg.GXH71_.ymlsntdCY6ZSJfxKkLgqx3bfPaI6hH_NNjfQkc";
const CLIENT_ID = "1501527209062432872";

const MEMBER_ROLE_ID = "1488081210818433136";
const VERIFIED_ROLE_ID = "1501547238630097066";
const CO_OWNER_ROLE_ID = "1501477624310923335";

const STAFF_ALERT_CHANNEL_ID = "1501588928803635216";
const INFO_CHANNEL_ID = "1501825910091808868";

/* ================= COMMANDS ================= */

const commands = [
  new SlashCommandBuilder()
    .setName("setup")
    .setDescription("Open verification form"),

  new SlashCommandBuilder()
    .setName("status")
    .setDescription("Check verification status"),

  new SlashCommandBuilder()
    .setName("sendverify")
    .setDescription("Send verification embed")
    .setDefaultMemberPermissions(PermissionsBitField.Flags.Administrator),

  new SlashCommandBuilder()
    .setName("sendinfo")
    .setDescription("Send server info embed")
    .setDefaultMemberPermissions(PermissionsBitField.Flags.Administrator)
].map(cmd => cmd.toJSON());

const rest = new REST({ version: "10" }).setToken(TOKEN);

(async () => {
  try {
    await rest.put(
      Routes.applicationCommands(CLIENT_ID),
      { body: commands }
    );

    console.log("Slash commands loaded.");
  } catch (err) {
    console.log(err);
  }
})();

/* ================= READY ================= */

client.once(Events.ClientReady, async () => {
  console.log(`${client.user.tag} is online.`);
});

/* ================= INTERACTIONS ================= */

client.on(Events.InteractionCreate, async interaction => {

  /* ================= /SENDVERIFY ================= */

  if (interaction.isChatInputCommand()) {

    if (interaction.commandName === "sendverify") {

      const embed = new EmbedBuilder()
        .setColor("#2ecc71")
        .setTitle("✅ Welcome to CatPvP Official Server!")
        .setDescription(
`To get verified, click the button below and submit your Minecraft Java information.`
        );

      const row = new ActionRowBuilder().addComponents(
        new ButtonBuilder()
          .setCustomId("start_verify")
          .setLabel("Start Your Adventure")
          .setStyle(ButtonStyle.Success)
      );

      await interaction.channel.send({
        embeds: [embed],
        components: [row]
      });

      return interaction.reply({
        content: "✅ Verification panel sent.",
        ephemeral: true
      });
    }

    /* ================= /SENDINFO ================= */

    if (interaction.commandName === "sendinfo") {

      const embed1 = new EmbedBuilder()
        .setColor("#f5c6ff")
        .setTitle("💡 Server Information")
        .setDescription(
`**Server IP:**  
🇳🇱 eu.catpvp.xyz - Amsterdam, Netherlands  
🇺🇸 east.catpvp.xyz - Ashburn, USA  
🇺🇸 west.catpvp.xyz - San Jose, USA  
🇸🇬 as.catpvp.xyz - Singapore  
🇦🇺 au.catpvp.xyz - Sydney  
🇦🇪 me.catpvp.xyz - Dubai  
🇨🇱 sa.catpvp.xyz - Santiago  

**Store:**  
https://store.catpvp.xyz/

**Media Rank Requirements:**  
• 5,000 views on server videos  
• 2,000 subscribers  
• Active channel required  
• Staff approval required

**Famous Rank Requirements:**  
• 10,000 subscribers  
• Known in PvP community  
• Staff approval required`
        );

      const embed2 = new EmbedBuilder()
        .setColor("#f5c6ff")
        .setTitle("🌍 Alternative Routing")
        .setDescription(
`You may use these IPs if you're experiencing routing issues:

🇳🇱 eu2.catpvp.xyz  
🇩🇪 eu3.catpvp.xyz  
🇺🇸 na2.catpvp.xyz  
🇺🇸 naw2.catpvp.xyz  
🇸🇬 as-ovh.catpvp.xyz  
🇸🇬 as-cf.catpvp.net  
🇦🇪 me2.catpvp.xyz  
🇦🇺 au2.catpvp.xyz`
        );

      await interaction.channel.send({
        embeds: [embed1, embed2]
      });

      return interaction.reply({
        content: "✅ Info embed sent.",
        ephemeral: true
      });
    }

    /* ================= /SETUP ================= */

    if (interaction.commandName === "setup") {

      const member = interaction.member;

      if (!member.roles.cache.has(MEMBER_ROLE_ID)) {
        return interaction.reply({
          content: "❌ You need Member role.",
          ephemeral: true
        });
      }

      if (member.roles.cache.has(VERIFIED_ROLE_ID)) {
        return interaction.reply({
          content: "✅ You are already verified.",
          ephemeral: true
        });
      }

      const modal = new ModalBuilder()
        .setCustomId("verify_modal")
        .setTitle("Minecraft Verification");

      const username = new TextInputBuilder()
        .setCustomId("username")
        .setLabel("Minecraft Java Username")
        .setStyle(TextInputStyle.Short)
        .setRequired(true);

      const email = new TextInputBuilder()
        .setCustomId("email")
        .setLabel("Minecraft Java Email")
        .setStyle(TextInputStyle.Short)
        .setRequired(true);

      const region = new TextInputBuilder()
        .setCustomId("region")
        .setLabel("Region")
        .setPlaceholder("EU / NA / AS / AU")
        .setStyle(TextInputStyle.Short)
        .setRequired(true);

      const screenshot = new TextInputBuilder()
        .setCustomId("screenshot")
        .setLabel("Screenshot Link")
        .setStyle(TextInputStyle.Short)
        .setRequired(false);

      modal.addComponents(
        new ActionRowBuilder().addComponents(username),
        new ActionRowBuilder().addComponents(email),
        new ActionRowBuilder().addComponents(region),
        new ActionRowBuilder().addComponents(screenshot)
      );

      return interaction.showModal(modal);
    }

    /* ================= /STATUS ================= */

    if (interaction.commandName === "status") {

      return interaction.reply({
        content:
`📌 You have to restart your phone.

✅ After getting verified role, leave this Discord server and join this Minecraft server:

🌍 play.catpvp.events`,
        ephemeral: true
      });
    }
  }

  /* ================= BUTTON ================= */

  if (interaction.isButton()) {

    if (interaction.customId === "start_verify") {

      const member = interaction.member;

      if (!member.roles.cache.has(MEMBER_ROLE_ID)) {
        return interaction.reply({
          content: "❌ You need Member role.",
          ephemeral: true
        });
      }

      const modal = new ModalBuilder()
        .setCustomId("verify_modal")
        .setTitle("Minecraft Verification");

      const username = new TextInputBuilder()
        .setCustomId("username")
        .setLabel("Minecraft Java Username")
        .setStyle(TextInputStyle.Short)
        .setRequired(true);

      const email = new TextInputBuilder()
        .setCustomId("email")
        .setLabel("Minecraft Java Email")
        .setStyle(TextInputStyle.Short)
        .setRequired(true);

      const region = new TextInputBuilder()
        .setCustomId("region")
        .setLabel("Region")
        .setStyle(TextInputStyle.Short)
        .setRequired(true);

      const screenshot = new TextInputBuilder()
        .setCustomId("screenshot")
        .setLabel("Screenshot Link")
        .setStyle(TextInputStyle.Short)
        .setRequired(false);

      modal.addComponents(
        new ActionRowBuilder().addComponents(username),
        new ActionRowBuilder().addComponents(email),
        new ActionRowBuilder().addComponents(region),
        new ActionRowBuilder().addComponents(screenshot)
      );

      return interaction.showModal(modal);
    }

    /* ================= APPROVE ================= */

    if (interaction.customId.startsWith("approve_")) {

      const userId = interaction.customId.split("_")[1];

      const guildMember = await interaction.guild.members.fetch(userId);

      await guildMember.roles.add(VERIFIED_ROLE_ID);

      await interaction.reply({
        content:
`✅ Application approved for <@${userId}>

📌 After getting verified role, leave this Discord server and join this Minecraft server:

🌍 play.catpvp.events`
      });

      setTimeout(async () => {
        try {
          await interaction.channel.delete();
        } catch {}
      }, 5000);
    }

    /* ================= DENY ================= */

    if (interaction.customId.startsWith("deny_")) {

      const userId = interaction.customId.split("_")[1];

      await interaction.reply({
        content: `❌ Application denied for <@${userId}>`
      });

      setTimeout(async () => {
        try {
          await interaction.channel.delete();
        } catch {}
      }, 5000);
    }
  }

  /* ================= MODAL ================= */

  if (interaction.isModalSubmit()) {

    if (interaction.customId === "verify_modal") {

      const username = interaction.fields.getTextInputValue("username");
      const email = interaction.fields.getTextInputValue("email");
      const region = interaction.fields.getTextInputValue("region");
      const screenshot =
        interaction.fields.getTextInputValue("screenshot") || "No screenshot";

      const channel = await interaction.guild.channels.create({
        name: `verify-${interaction.user.username}`,
        type: ChannelType.GuildText,
        permissionOverwrites: [
          {
            id: interaction.guild.id,
            deny: [PermissionsBitField.Flags.ViewChannel]
          },
          {
            id: interaction.user.id,
            allow: [
              PermissionsBitField.Flags.ViewChannel,
              PermissionsBitField.Flags.SendMessages
            ]
          },
          {
            id: CO_OWNER_ROLE_ID,
            allow: [
              PermissionsBitField.Flags.ViewChannel,
              PermissionsBitField.Flags.SendMessages
            ]
          }
        ]
      });

      const embed = new EmbedBuilder()
        .setColor("#00ff88")
        .setTitle("📋 Minecraft Verification Request")
        .setDescription(
`👤 **Discord User**  
<@${interaction.user.id}>

🎮 **Minecraft Java Username**  
${username}

📧 **Minecraft Java Email**  
${email}

🌍 **Region**  
${region}

🖼️ **Screenshot**  
${screenshot}

User ID: ${interaction.user.id}`
        );

      const row = new ActionRowBuilder().addComponents(
        new ButtonBuilder()
          .setCustomId(`approve_${interaction.user.id}`)
          .setLabel("Approve")
          .setStyle(ButtonStyle.Success),

        new ButtonBuilder()
          .setCustomId(`deny_${interaction.user.id}`)
          .setLabel("Deny")
          .setStyle(ButtonStyle.Danger)
      );

      await channel.send({
        content: `<@&${CO_OWNER_ROLE_ID}> New verification request`,
        embeds: [embed],
        components: [row]
      });

      const alertChannel =
        interaction.guild.channels.cache.get(STAFF_ALERT_CHANNEL_ID);

      if (alertChannel && username.toUpperCase() === "RUDRAGAMERZZ") {
        alertChannel.send(
          `🚨 @noorain_yt The guest is filling the form`
        );
      }

      return interaction.reply({
        content:
`✅ Your application has been submitted.

📌 Kindly run /status to know about your application.`,
        ephemeral: true
      });
    }
  }
});

/* ================= LOGIN ================= */

client.login(TOKEN);
