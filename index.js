const {
  Client,
  GatewayIntentBits,
  EmbedBuilder,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  PermissionsBitField,
  SlashCommandBuilder,
  REST,
  Routes,
  ModalBuilder,
  TextInputBuilder,
  TextInputStyle,
} = require('discord.js');

const mongoose = require('mongoose');
require('dotenv').config();

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMembers,
    GatewayIntentBits.GuildMessages,
  ],
});

mongoose.connect(process.env.MONGO_URI)
.then(() => console.log('MongoDB Connected'))
.catch(err => console.log(err));

const profileSchema = new mongoose.Schema({
  userId: String,
  ign: String,
  skin: String,
  tests: {
    type: Number,
    default: 0,
  },
  wins: {
    type: Number,
    default: 0,
  },
});

const Profile = mongoose.model('Profile', profileSchema);

let queue = [];
let queueMessage;

const commands = [
  new SlashCommandBuilder()
    .setName('setupqueue')
    .setDescription('Setup queue panel'),

  new SlashCommandBuilder()
    .setName('profile')
    .setDescription('Create your profile'),

  new SlashCommandBuilder()
    .setName('leaderboard')
    .setDescription('Show leaderboard'),
].map(c => c.toJSON());

const rest = new REST({ version: '10' }).setToken(process.env.TOKEN);

(async () => {
  try {
    await rest.put(
      Routes.applicationGuildCommands(
        process.env.CLIENT_ID,
        process.env.GUILD_ID
      ),
      { body: commands }
    );

    console.log('Commands Registered');
  } catch (err) {
    console.log(err);
  }
})();

function queueEmbed() {
  return new EmbedBuilder()
    .setColor('Purple')
    .setTitle('🏆 PrimeTiers Queue')
    .setDescription(
      queue.length
        ? queue.map((u, i) => `${i + 1}. <@${u}>`).join('\n')
        : 'Queue is empty.'
    )
    .setFooter({ text: `Users In Queue: ${queue.length}` })
    .setTimestamp();
}

function queueButtons() {
  return new ActionRowBuilder().addComponents(
    new ButtonBuilder()
      .setCustomId('join')
      .setLabel('Join')
      .setStyle(ButtonStyle.Success),

    new ButtonBuilder()
      .setCustomId('leave')
      .setLabel('Leave')
      .setStyle(ButtonStyle.Danger),

    new ButtonBuilder()
      .setCustomId('next')
      .setLabel('Next')
      .setStyle(ButtonStyle.Primary),

    new ButtonBuilder()
      .setCustomId('close')
      .setLabel('Close')
      .setStyle(ButtonStyle.Secondary)
  );
}

client.on('interactionCreate', async interaction => {

  if (interaction.isChatInputCommand()) {

    if (interaction.commandName === 'setupqueue') {

      if (!interaction.member.permissions.has(PermissionsBitField.Flags.Administrator)) {
        return interaction.reply({
          content: 'Admin only.',
          ephemeral: true,
        });
      }

      queueMessage = await interaction.channel.send({
        embeds: [queueEmbed()],
        components: [queueButtons()],
      });

      return interaction.reply({
        content: 'Queue setup completed.',
        ephemeral: true,
      });
    }

    if (interaction.commandName === 'profile') {

      const modal = new ModalBuilder()
        .setCustomId('profileModal')
        .setTitle('Create Profile');

      const ignInput = new TextInputBuilder()
        .setCustomId('ign')
        .setLabel('Minecraft IGN')
        .setStyle(TextInputStyle.Short)
        .setRequired(true);

      const skinInput = new TextInputBuilder()
        .setCustomId('skin')
        .setLabel('Skin URL')
        .setStyle(TextInputStyle.Short)
        .setRequired(true);

      const row1 = new ActionRowBuilder().addComponents(ignInput);
      const row2 = new ActionRowBuilder().addComponents(skinInput);

      modal.addComponents(row1, row2);

      return interaction.showModal(modal);
    }

    if (interaction.commandName === 'leaderboard') {

      const users = await Profile.find().sort({ wins: -1 }).limit(10);

      const text = users.length
        ? users.map((u, i) => `${i + 1}. ${u.ign} - ${u.wins} Wins`).join('\n')
        : 'No leaderboard data.';

      const embed = new EmbedBuilder()
        .setColor('Gold')
        .setTitle('🏆 Leaderboard')
        .setDescription(text);

      return interaction.reply({ embeds: [embed] });
    }
  }

  if (interaction.isModalSubmit()) {

    if (interaction.customId === 'profileModal') {

      const ign = interaction.fields.getTextInputValue('ign');
      const skin = interaction.fields.getTextInputValue('skin');

      let profile = await Profile.findOne({ userId: interaction.user.id });

      if (!profile) {
        profile = new Profile({
          userId: interaction.user.id,
          ign,
          skin,
        });
      } else {
        profile.ign = ign;
        profile.skin = skin;
      }

      await profile.save();

      const embed = new EmbedBuilder()
        .setColor('Green')
        .setTitle('✅ Profile Saved')
        .addFields(
          { name: 'IGN', value: ign },
          { name: 'Skin URL', value: skin }
        );

      return interaction.reply({
        embeds: [embed],
        ephemeral: true,
      });
    }
  }

  if (interaction.isButton()) {

    if (interaction.customId === 'join') {

      if (queue.includes(interaction.user.id)) {
        return interaction.reply({
          content: 'Already in queue.',
          ephemeral: true,
        });
      }

      queue.push(interaction.user.id);

      await interaction.reply({
        content: 'Joined queue.',
        ephemeral: true,
      });
    }

    if (interaction.customId === 'leave') {

      queue = queue.filter(id => id !== interaction.user.id);

      await interaction.reply({
        content: 'Left queue.',
        ephemeral: true,
      });
    }

    if (interaction.customId === 'next') {

      if (!interaction.member.permissions.has(PermissionsBitField.Flags.ManageGuild)) {
        return interaction.reply({
          content: 'Staff only.',
          ephemeral: true,
        });
      }

      const nextUser = queue.shift();

      await interaction.reply({
        content: nextUser
          ? `Next Player: <@${nextUser}>`
          : 'Queue empty.',
      });
    }

    if (interaction.customId === 'close') {

      if (!interaction.member.permissions.has(PermissionsBitField.Flags.Administrator)) {
        return interaction.reply({
          content: 'Admin only.',
          ephemeral: true,
        });
      }

      queue = [];

      await interaction.reply({
        content: 'Queue closed.',
      });
    }

    if (queueMessage) {
      await queueMessage.edit({
        embeds: [queueEmbed()],
        components: [queueButtons()],
      });
    }
  }
});

client.once('ready', () => {
  console.log(`${client.user.tag} Online`);
});

client.login(process.env.TOKEN);
