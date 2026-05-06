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

// CO OWNER ROLE
const CO_OWNER_ROLE_ID = "1501477624310923335";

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
    .setDescription('Open queue')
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

// CREATE WAITLIST SYSTEM
async function createWaitlist(guild, mode) {

  // ROLE
  let role = guild.roles.cache.find(
    r => r.name.toLowerCase() === `waitlist-${mode}`
  );

  if (!role) {

    role = await guild.roles.create({
      name: `waitlist-${mode}`,
      color: "Blue"
    });
  }

  // CHANNEL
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

## Step 2: Select Gamemode
Choose your waitlist.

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
              value: "uh
