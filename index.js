const {
  Client,
  GatewayIntentBits,
  REST,
  Routes,
  SlashCommandBuilder,
  EmbedBuilder,
  ActionRowBuilder,
  StringSelectMenuBuilder,
  ButtonBuilder,
  ButtonStyle,
  ModalBuilder,
  TextInputBuilder,
  TextInputStyle
} = require("discord.js");

const fs = require("fs");

const config = require("./config");

const {
  createQueue,
  handleButtons
} = require("./queues");

const {
  profiles,
  saveProfiles,
  giveWaitlistRole
} = require("./register");

const client = new Client({
  intents: [GatewayIntentBits.Guilds]
});

const commands = [
  new SlashCommandBuilder()
    .setName("queuepanel")
    .setDescription("Create queue panel"),

  new SlashCommandBuilder()
    .setName("registerpanel")
    .setDescription("Send register panel"),

  new SlashCommandBuilder()
    .setName("profile")
    .setDescription("View profile")
];

const rest = new REST({ version: "10" }).setToken(config.token);

(async () => {
  await rest.put(
    Routes.applicationGuildCommands(
      config.clientId,
      config.guildId
    ),
    {
      body: commands
    }
  );

  console.log("✅ Commands registered");
})();

client.on("ready", async () => {
  console.log(`✅ ${client.user.tag} online`);

  const channel = await client.channels.fetch(
    config.requestChannelId
  );

  if (channel) {
    const embed = new EmbedBuilder()
      .setColor("Red")
      .setTitle("📋 MC PVP TIER TEST")
      .setDescription(`
## Step 1: Register Your Profile

Click Register button.

## Step 2: Get Waitlist Role

Choose gamemode.

• Username
• Account Type
• Skin URL

⚠️ False information may deny test.
`);

    const row1 = new ActionRowBuilder().addComponents(
      new ButtonBuilder()
        .setCustomId("register")
        .setLabel("Register / Update Profile")
        .setStyle(ButtonStyle.Success)
    );

    const row2 = new ActionRowBuilder().addComponents(
      new StringSelectMenuBuilder()
        .setCustomId("gamemode_select")
        .setPlaceholder("Select gamemode")
        .addOptions([
          { label: "Sword", value: "sword" },
          { label: "Crystal", value: "crystal" },
          { label: "SMP", value: "smp" },
          { label: "Axe", value: "axe" },
          { label: "Mace", value: "mace" },
          { label: "Spear Mace", value: "spearmace" }
        ])
    );

    await channel.send({
      embeds: [embed],
      components: [row1, row2]
    });
  }
});

client.on("interactionCreate", async interaction => {

  if (interaction.isChatInputCommand()) {

    if (interaction.commandName === "queuepanel") {

      const row = new ActionRowBuilder().addComponents(
        new StringSelectMenuBuilder()
          .setCustomId("queue_select")
          .setPlaceholder("Select Gamemode")
          .addOptions([
            { label: "Sword", value: "sword" },
            { label: "Crystal", value: "crystal" },
            { label: "SMP", value: "smp" },
            { label: "Axe", value: "axe" },
            { label: "Mace", value: "mace" }
          ])
      );

      return interaction.reply({
        content: "Select queue gamemode.",
        components: [row]
      });
    }

    if (interaction.commandName === "registerpanel") {
      return interaction.reply({
        content: "✅ Automatic register system enabled.",
        ephemeral: true
      });
    }

    if (interaction.commandName === "profile") {

      const data = profiles[interaction.user.id];

      if (!data) {
        return interaction.reply({
          content: "❌ No profile found.",
          ephemeral: true
        });
      }

      const embed = new EmbedBuilder()
        .setColor("Blue")
        .setTitle("👤 Profile")
        .setDescription(`
Username: ${data.username}
Account: ${data.account}
Skin URL: ${data.skin || "None"}
`);

      return interaction.reply({
        embeds: [embed],
        ephemeral: true
      });
    }
  }

  if (interaction.isStringSelectMenu()) {

    if (interaction.customId === "queue_select") {

      await interaction.deferReply({
        ephemeral: true
      });

      await createQueue(
        interaction.channel,
        interaction.values[0],
        interaction.user
      );

      return interaction.editReply({
        content: "✅ Queue created."
      });
    }

    if (interaction.customId === "gamemode_select") {

      const profile = profiles[interaction.user.id];

      if (!profile) {
        return interaction.reply({
          content: "❌ You must register first.",
          ephemeral: true
        });
      }

      const member = await interaction.guild.members.fetch(
        interaction.user.id
      );

      await giveWaitlistRole(
        member,
        interaction.values[0]
      );

      return interaction.reply({
        content: `✅ ${interaction.values[0]} role received.`,
        ephemeral: true
      });
    }
  }

  if (interaction.isButton()) {

    if (interaction.customId === "register") {

      const modal = new ModalBuilder()
        .setCustomId("register_modal")
        .setTitle("Register Profile");

      const username = new TextInputBuilder()
        .setCustomId("username")
        .setLabel("Minecraft Username")
        .setStyle(TextInputStyle.Short);

      const account = new TextInputBuilder()
        .setCustomId("account")
        .setLabel("Premium/Cracked")
        .setStyle(TextInputStyle.Short);

      const skin = new TextInputBuilder()
        .setCustomId("skin")
        .setLabel("Skin URL")
        .setRequired(false)
        .setStyle(TextInputStyle.Short);

      modal.addComponents(
        new ActionRowBuilder().addComponents(username),
        new ActionRowBuilder().addComponents(account),
        new ActionRowBuilder().addComponents(skin)
      );

      return interaction.showModal(modal);
    }

    return handleButtons(interaction);
  }

  if (interaction.isModalSubmit()) {

    if (interaction.customId === "register_modal") {

      profiles[interaction.user.id] = {
        username:
          interaction.fields.getTextInputValue(
            "username"
          ),
        account:
          interaction.fields.getTextInputValue(
            "account"
          ),
        skin:
          interaction.fields.getTextInputValue(
            "skin"
          )
      };

      saveProfiles();

      return interaction.reply({
        content: "✅ Profile Registered",
        ephemeral: true
      });
    }
  }
});

client.login(config.token);
