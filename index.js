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
  intents: [GatewayIntentBits.Guilds]
});

client.once("ready", async () => {

  console.log(`${client.user.tag} is online`);

  const commands = [
    new SlashCommandBuilder()
      .setName("panel")
      .setDescription("Send testing panel")
      .toJSON()
  ];

  const rest = new REST({ version: "10" }).setToken(TOKEN);

  await rest.put(
    Routes.applicationCommands(CLIENT_ID),
    { body: commands }
  );

  console.log("✅ Commands Registered");

  const channel =
    await client.channels.fetch(
      REQUEST_CHANNEL_ID
    );

  if (!channel) return;

  const embed = new EmbedBuilder()
    .setColor("Blue")
    .setTitle("📋 PrimeTiers Testing Network")
    .setDescription(
`✅ Register Profile

✅ Select Gamemode

✅ Wait for testers`
    );

  const row1 = new ActionRowBuilder()
    .addComponents(
      new ButtonBuilder()
        .setCustomId("register")
        .setLabel("Register")
        .setStyle(ButtonStyle.Success)
    );

  const row2 = new ActionRowBuilder()
    .addComponents(
      new StringSelectMenuBuilder()
        .setCustomId("gamemode")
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
          }
        ])
    );

  await channel.send({
    embeds: [embed],
    components: [row1, row2]
  });

});

client.on(Events.InteractionCreate, async interaction => {

  if (
    interaction.isChatInputCommand()
  ) {

    if (
      interaction.commandName === "panel"
    ) {

      await interaction.reply({
        content: "✅ Panel command working.",
        ephemeral: true
      });

    }

  }

  if (
    interaction.isButton()
  ) {

    if (
      interaction.customId === "register"
    ) {

      await interaction.reply({
        content: "✅ Register button works.",
        ephemeral: true
      });

    }

  }

  if (
    interaction.isStringSelectMenu()
  ) {

    if (
      interaction.customId === "gamemode"
    ) {

      await interaction.reply({
        content:
          `✅ Selected: ${interaction.values[0]}`,
        ephemeral: true
      });

    }

  }

});

client.login(TOKEN);
