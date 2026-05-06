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
  ModalBuilder,
  TextInputBuilder,
  TextInputStyle,
  ChannelType,
  PermissionFlagsBits
} = require('discord.js');

const TOKEN = 'MTUwMTIxMTM1MDQ2NDk5MTM2Mw.Gg5qnj.JG47HzokQQt-uMhlzJ7Di67OkfdpbK_3JIzRO8';
const CLIENT_ID = '150121135046';

const client = new Client({
  intents: [GatewayIntentBits.Guilds]
});

// Gamemode Roles
const gamemodes = {
  neth: 'waitlist-netherite',
  pot: 'waitlist-potion',
  uhc: 'waitlist-uhc',
  smp: 'waitlist-smp'
};

const roleCache = {};

// Slash Commands
const commands = [
  new SlashCommandBuilder()
    .setName('tiertest')
    .setDescription('Open waitlist panel')
].map(command => command.toJSON());

const rest = new REST({ version: '10' }).setToken(TOKEN);

// Register Commands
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

  for (const guild of client.guilds.cache.values()) {

    for (const key in gamemodes) {

      const roleName = gamemodes[key];

      let role = guild.roles.cache.find(
        r => r.name === roleName
      );

      // Create Role
      if (!role) {

        role = await guild.roles.create({
          name: roleName,
          color: 'Red'
        });

        console.log(`Created role: ${role.name}`);
      }

      roleCache[key] = role.id;

      // Create Channel
      let channel = guild.channels.cache.find(
        c => c.name === roleName
      );

      if (!channel) {

        channel = await guild.channels.create({
          name: roleName,
          type: ChannelType.GuildText,
          permissionOverwrites: [
            {
              id: guild.roles.everyone.id,
              deny: [PermissionFlagsBits.ViewChannel]
            },
            {
              id: role.id,
              allow: [PermissionFlagsBits.ViewChannel]
            }
          ]
        });

        console.log(`Created channel: ${channel.name}`);
      }
    }
  }
});

// Interactions
client.on('interactionCreate', async interaction => {

  // Slash Command
  if (interaction.isChatInputCommand()) {

    if (interaction.commandName === 'tiertest') {

      const embed = new EmbedBuilder()
        .setTitle('📜 Evaluation Testing Waitlist & Roles')
        .setDescription(
          `**Step 1:** Register Profile\n` +
          `**Step 2:** Select up to 3 Gamemodes\n` +
          `**Step 3:** Access Waitlist Channels`
        )
        .setColor('Red');

      // Button
      const button = new ButtonBuilder()
        .setCustomId('register')
        .setLabel('Register / Update Profile')
        .setStyle(ButtonStyle.Success);

      // Multi Select Menu
      const menu = new StringSelectMenuBuilder()
        .setCustomId('gamemode_select')
        .setPlaceholder('Select up to 3 gamemodes')
        .setMinValues(1)
        .setMaxValues(3)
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

      const row1 = new ActionRowBuilder()
        .addComponents(button);

      const row2 = new ActionRowBuilder()
        .addComponents(menu);

      await interaction.reply({
        embeds: [embed],
        components: [row1, row2]
      });
    }
  }

  // Register Button
  if (interaction.isButton()) {

    if (interaction.customId === 'register') {

      const modal = new ModalBuilder()
        .setCustomId('register_modal')
        .setTitle('Register Profile');

      // Username
      const usernameInput = new TextInputBuilder()
        .setCustomId('mc_username')
        .setLabel('Minecraft Username')
        .setStyle(TextInputStyle.Short)
        .setRequired(true);

      // Region
      const regionInput = new TextInputBuilder()
        .setCustomId('region')
        .setLabel('Region (AS/AU, EU, NA)')
        .setStyle(TextInputStyle.Short)
        .setRequired(true);

      const row1 = new ActionRowBuilder()
        .addComponents(usernameInput);

      const row2 = new ActionRowBuilder()
        .addComponents(regionInput);

      modal.addComponents(row1, row2);

      await interaction.showModal(modal);
    }
  }

  // Modal Submit
  if (interaction.isModalSubmit()) {

    if (interaction.customId === 'register_modal') {

      const username =
        interaction.fields.getTextInputValue('mc_username');

      const region =
        interaction.fields.getTextInputValue('region');

      await interaction.reply({
        content:
          `✅ Profile Registered!\n\n` +
          `👤 Username: ${username}\n` +
          `🌍 Region: ${region}`,
        ephemeral: true
      });
    }
  }

  // Multi Gamemode Selection
  if (interaction.isStringSelectMenu()) {

    if (interaction.customId === 'gamemode_select') {

      try {

        for (const value of interaction.values) {

          const roleId = roleCache[value];

          if (!roleId) continue;

          const role =
            interaction.guild.roles.cache.get(roleId);

          if (!role) continue;

          await interaction.member.roles.add(role);
        }

        await interaction.reply({
          content:
            `✅ Gamemode roles added successfully!\n` +
            `🔓 Waitlist channels unlocked.`,
          ephemeral: true
        });

      } catch (error) {

        console.log(error);

        await interaction.reply({
          content:
            '❌ I do not have permission to give roles.',
          ephemeral: true
        });
      }
    }
  }
});

// Login
client.login(TOKEN);
