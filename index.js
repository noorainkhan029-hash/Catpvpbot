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
const userData = {};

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

      // Create Roles
      if (!role) {

        role = await guild.roles.create({
          name: roleName,
          color: 'Red'
        });

        console.log(`Created role: ${role.name}`);
      }

      roleCache[key] = role.id;

      // Create Channels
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
          `**Step 2:** Select Account Type\n` +
          `**Step 3:** Select Gamemodes`
        )
        .setColor('Red');

      const button = new ButtonBuilder()
        .setCustomId('register')
        .setLabel('Register / Update Profile')
        .setStyle(ButtonStyle.Success);

      const row = new ActionRowBuilder()
        .addComponents(button);

      await interaction.reply({
        embeds: [embed],
        components: [row]
      });
    }
  }

  // Register Button
  if (interaction.isButton()) {

    if (interaction.customId === 'register') {

      const modal = new ModalBuilder()
        .setCustomId('register_modal')
        .setTitle('Register Profile');

      const usernameInput = new TextInputBuilder()
        .setCustomId('mc_username')
        .setLabel('Minecraft Username')
        .setStyle(TextInputStyle.Short)
        .setRequired(true);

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

    // Register Modal
    if (interaction.customId === 'register_modal') {

      const username =
        interaction.fields.getTextInputValue('mc_username');

      const region =
        interaction.fields.getTextInputValue('region');

      userData[interaction.user.id] = {
        username,
        region
      };

      // Account Type Menu
      const accountMenu = new StringSelectMenuBuilder()
        .setCustomId('account_type')
        .setPlaceholder('Select Account Type')
        .addOptions([
          {
            label: 'Premium',
            value: 'premium'
          },
          {
            label: 'Cracked',
            value: 'cracked'
          }
        ]);

      const row = new ActionRowBuilder()
        .addComponents(accountMenu);

      await interaction.reply({
        content: '💎 Select your account type',
        components: [row],
        ephemeral: true
      });
    }

    // Premium Email Modal
    if (interaction.customId === 'premium_email_modal') {

      const email =
        interaction.fields.getTextInputValue('email');

      userData[interaction.user.id].email = email;

      // Gamemode Menu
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

      const row = new ActionRowBuilder()
        .addComponents(menu);

      await interaction.reply({
        content: '🎮 Select your gamemodes',
        components: [row],
        ephemeral: true
      });
    }
  }

  // Select Menus
  if (interaction.isStringSelectMenu()) {

    // Account Type
    if (interaction.customId === 'account_type') {

      const type = interaction.values[0];

      userData[interaction.user.id].accountType = type;

      // Premium
      if (type === 'premium') {

        const modal = new ModalBuilder()
          .setCustomId('premium_email_modal')
          .setTitle('Premium Email');

        const emailInput = new TextInputBuilder()
          .setCustomId('email')
          .setLabel('Contact Email')
          .setStyle(TextInputStyle.Short)
          .setRequired(true);

        const row = new ActionRowBuilder()
          .addComponents(emailInput);

        modal.addComponents(row);

        await interaction.showModal(modal);
      }

      // Cracked
      if (type === 'cracked') {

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

        const row = new ActionRowBuilder()
          .addComponents(menu);

        await interaction.reply({
          content: '🎮 Select your gamemodes',
          components: [row],
          ephemeral: true
        });
      }
    }

    // Gamemode Select
    if (interaction.customId === 'gamemode_select') {

      // Remove old roles
      for (const key in roleCache) {

        const oldRole =
          interaction.guild.roles.cache.get(roleCache[key]);

        if (
          oldRole &&
          interaction.member.roles.cache.has(oldRole.id)
        ) {

          await interaction.member.roles.remove(oldRole);
        }
      }

      const selectedModes = [];

      // Add selected roles
      for (const value of interaction.values) {

        const roleId = roleCache[value];

        if (!roleId) continue;

        const role =
          interaction.guild.roles.cache.get(roleId);

        if (!role) continue;

        await interaction.member.roles.add(role);

        selectedModes.push(role.name);
      }

      const data = userData[interaction.user.id];

      // Skin Logic
      let skinUrl;

      if (data.accountType === 'premium') {

        skinUrl =
          `https://crafatar.com/avatars/${data.username}`;

      } else {

        skinUrl =
          `https://crafatar.com/avatars/Steve`;
      }

      // Final Embed
      const finalEmbed = new EmbedBuilder()
        .setTitle('✅ Registration Complete!')
        .setColor('Green')
        .setThumbnail(skinUrl)
        .addFields(
          {
            name: '👤 Username',
            value: data.username,
            inline: true
          },
          {
            name: '🌍 Region',
            value: data.region,
            inline: true
          },
          {
            name: '💎 Account Type',
            value: data.accountType,
            inline: true
          },
          {
            name: '🎮 Selected Waitlists',
            value: selectedModes.join('\n'),
            inline: false
          }
        );

      // Email only for premium
      if (data.email) {

        finalEmbed.addFields({
          name: '📧 Email',
          value: data.email,
          inline: false
        });
      }

      await interaction.reply({
        embeds: [finalEmbed],
        ephemeral: true
      });
    }
  }
});

// Login
client.login(TOKEN);
