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
  Events
} = require("discord.js");

const TOKEN = "MTUwMTIxMTM1MDQ2NDk5MTM2Mw.Gb75Mh.RZnipt5aISPqmfoV7xRguLd6Jmtd-Sj8jbopME";
const CLIENT_ID = "1501211350464991363";

const REQUEST_CHANNEL_ID = "1501860819611422801";

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages
  ]
});

client.once("ready", async () => {

  console.log(`${client.user.tag} is online`);

  /* ================= REGISTER SLASH COMMANDS ================= */

  const commands = [
    new SlashCommandBuilder()
      .setName("panel")
      .setDescription("Send testing panel")
      .toJSON()
  ];

  const rest = new REST({ version: "10" }).setToken(TOKEN);

  try {

    await rest.put(
      Routes.applicationCommands(CLIENT_ID),
      { body: commands }
    );

    console.log("✅ Slash commands registered");

  } catch (err) {
    console.log(err);
  }

  /* ================= AUTO PANEL ================= */

  const channel =
    await client.channels.fetch(
      REQUEST_CHANNEL_ID
    );

  if (!channel) return;

  const messages =
    await channel.messages.fetch({
      limit: 10
    });

  const alreadyExists =
    messages.find(
      m =>
        m.author.id === client.user.id &&
        m.embeds.length > 0
    );

  if (!alreadyExists) {

    const embed =
      new EmbedBuilder()
        .setColor("Blue")
        .setTitle("📋 PrimeTiers Testing Network")
        .setDescription(
`✅ Register your profile

✅ Select your gamemode

✅ Wait for testers to open queue`
        );

    const row1 =
      new ActionRowBuilder()
        .addComponents(

          new ButtonBuilder()
            .setCustomId("register")
            .setLabel("Register Profile")
            .setStyle(ButtonStyle.Success)

        );

    const row2 =
      new ActionRowBuilder()
        .addComponents(

          new StringSelectMenuBuilder()
            .setCustomId("gamemode_select")
            .setPlaceholder("Select Gamemode")
            .addOptions([
              {
                label: "Sword",
                value: "sword"
              },

              {
                label: "Axe",
                value: "axe"
              },

              {
                label: "Crystal",
                value: "crystal"
              },

              {
                label: "NetheritePot",
                value: "nethpot"
              },

              {
                label: "Mace",
                value: "mace"
              }
            ])

        );

    await channel.send({
      embeds: [embed],
      components: [row1, row2]
    });

  }

});

client.on(Events.InteractionCreate, async interaction => {

  /* ================= /PANEL ================= */

  if (
    interaction.isChatInputCommand()
  ) {

    if (
      interaction.commandName === "panel"
    ) {

      const embed =
        new EmbedBuilder()
          .setColor("Blue")
          .setTitle("📋 PrimeTiers Queue Panel")
          .setDescription(
`✅ Testing panel working properly.`
          );

      await interaction.reply({
        embeds: [embed]
      });

    }

  }

  /* ================= BUTTON TEST ================= */

  if (
    interaction.isButton()
  ) {

    if (
      interaction.customId === "register"
    ) {

      await interaction.reply({
        content:
          "✅ Register button works.",
        ephemeral: true
      });

    }

  }

  /* ================= MENU TEST ================= */

  if (
    interaction.isStringSelectMenu()
  ) {

    if (
      interaction.customId === "gamemode_select"
    ) {

      const selected =
        interaction.values[0];

      await interaction.reply({
        content:
          `✅ Selected gamemode: ${selected}`,
        ephemeral: true
      });

    }

  }

});

client.login(MTUwMTIxMTM1MDQ2NDk5MTM2Mw.Gb75Mh.RZnipt5aISPqmfoV7xRguLd6Jmtd-Sj8jbopME);
