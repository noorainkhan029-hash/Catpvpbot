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
  Events
} = require("discord.js");

const TOKEN = "MTUwMTIxMTM1MDQ2NDk5MTM2Mw.Gb75Mh.RZnipt5aISPqmfoV7xRguLd6Jmtd-Sj8jbopME";
const CLIENT_ID = "1501211350464991363";

const client = new Client({
  intents: [GatewayIntentBits.Guilds]
});

client.once("ready", async () => {

  console.log(`${client.user.tag} is online`);

  const commands = [
    new SlashCommandBuilder()
      .setName("panel")
      .setDescription("Send test panel")
      .toJSON()
  ];

  const rest = new REST({ version: "10" }).setToken(TOKEN);

  try {

    await rest.put(
      Routes.applicationCommands(CLIENT_ID),
      { body: commands }
    );

    console.log("✅ /panel registered");

  } catch (err) {
    console.log(err);
  }

});

client.on(Events.InteractionCreate, async interaction => {

  if (!interaction.isChatInputCommand()) return;

  if (interaction.commandName === "panel") {

    const embed = new EmbedBuilder()
      .setColor("Blue")
      .setTitle("📋 PrimeTiers Queue Panel")
      .setDescription(
`✅ Bot is working properly.

This is a test panel.
No queue system yet.`
      );

    const row = new ActionRowBuilder()
      .addComponents(
        new ButtonBuilder()
          .setCustomId("test")
          .setLabel("Test Button")
          .setStyle(ButtonStyle.Success)
      );

    await interaction.reply({
      embeds: [embed],
      components: [row]
    });

  }

});

client.login(TOKEN);
