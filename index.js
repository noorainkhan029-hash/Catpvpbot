const {
  Client,
  GatewayIntentBits,
  SlashCommandBuilder,
  REST,
  Routes,
  EmbedBuilder,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  StringSelectMenuBuilder,
  PermissionsBitField
} = require('discord.js');

const TOKEN = 'MTUwMTIxMTM1MDQ2NDk5MTM2Mw.Gg5qnj.JG47HzokQQt-uMhlzJ7Di67OkfdpbK_3JIzRO8';
const CLIENT_ID = '150121135046';

const client = new Client({
  intents: [GatewayIntentBits.Guilds]
});

// Role Names
const roleNames = {
  neth: 'Netherite',
  pot: 'Potion',
  uhc: 'UHC',
  smp: 'SMP'
};

// Store Role IDs
const roles = {};

// Slash Commands
const commands = [
  new SlashCommandBuilder()
    .setName('tiertest')
    .setDescription('Open tier test panel')
].map(command => command.toJSON());

const rest = new REST({ version: '10' }).setToken(TOKEN);

// Register Slash Commands
(async () => {
  try {

    console.log('Registering slash commands...');

    await rest.put(
      Routes.applicationCommands(CLIENT_ID),
      { body: commands }
    );

    console.log('Slash commands registered!');

  } catch (error) {
    console.error(error);
  }
})();

// Bot Ready
client.once('ready', async () => {

  console.log(`Logged in as ${client.user.tag}`);

  // Auto Create Roles
  for (const key in roleNames) {

    const guilds = client.guilds.cache;

    guilds.forEach(async guild => {

      let role = guild.roles.cache.find(
        r => r.name === roleNames[key]
      );

      // Create Role if not exists
      if (!role) {

        role = await guild.roles.create({
          name: roleNames[key],
          color: 'Red',
          permissions: []
        });

        console.log(`Created role: ${role.name}`);
      }

      roles[key] = role.id;
    });
  }
});

// Interaction Handler
client.on('interactionCreate', async interaction => {

  // Slash Command
  if (interaction.isChatInputCommand()) {

    if (interaction.commandName === 'tiertest') {

      const embed = new EmbedBuilder()
        .setTitle('📜 Evaluation Testing Waitlist & Roles')
        .setDescription(
          `**Step 1: Register Your Profile**\n` +
          `Click the button below.\n\n` +
          `**Step 2: Select Gamemode**\n` +
          `Choose a gamemode from the dropdown menu.`
        )
        .setColor('Red');

      // Register Button
      const button = new ButtonBuilder()
        .setCustomId('register')
        .setLabel('Register / Update Profile')
        .setStyle(ButtonStyle.Success);

      // Dropdown
      const menu = new StringSelectMenuBuilder()
        .setCustomId('gamemode_select')
        .setPlaceholder('Select a gamemode')
        .addOptions([
          {
            label: 'Netherite',
            value: 'neth'
          },
          {
            label: 'Potion',
            value: 'pot'
          },
          {
            label: 'UHC',
            value: 'uhc'
          },
          {
            label: 'SMP',
            value: 'smp'
          }
        ]);

      const row1 = new ActionRowBuilder().addComponents(button);
      const row2 = new ActionRowBuilder().addComponents(menu);

      await interaction.reply({
        embeds: [embed],
        components: [row1, row2]
      });
    }
  }

  // Register Button
  if (interaction.isButton()) {

    if (interaction.customId === 'register') {

      await interaction.reply({
        content: '✅ Registration system coming soon!',
        ephemeral: true
      });
    }
  }

  // Dropdown Roles
  if (interaction.isStringSelectMenu()) {

    if (interaction.customId === 'gamemode_select') {

      const value = interaction.values[0];

      const roleId = roles[value];

      if (!roleId) {
        return interaction.reply({
          content: '❌ Role not found.',
          ephemeral: true
        });
      }

      const role = interaction.guild.roles.cache.get(roleId);

      if (!role) {
        return interaction.reply({
          content: '❌ This role does not exist.',
          ephemeral: true
        });
      }

      try {

        await interaction.member.roles.add(role);

        await interaction.reply({
          content: `✅ You received the ${role.name} role!`,
          ephemeral: true
        });

      } catch (error) {

        console.log(error);

        await interaction.reply({
          content: '❌ I do not have permission to give this role.',
          ephemeral: true
        });
      }
    }
  }
});

// Login
client.login(TOKEN);
