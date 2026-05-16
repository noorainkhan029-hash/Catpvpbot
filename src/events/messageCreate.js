const {
  EmbedBuilder,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  StringSelectMenuBuilder
} = require('discord.js');

const TESTER_ROLE_ID = '1501510241928609863';
const CO_OWNER_ROLE_ID = '1498188043016999012';

module.exports = {
  name: 'messageCreate',

  async execute(message) {

    if (message.author.bot) return;

    if (message.content.toLowerCase() !== '!panel') return;

    const hasPermission =
      message.member.roles.cache.has(TESTER_ROLE_ID) ||
      message.member.roles.cache.has(CO_OWNER_ROLE_ID);

    if (!hasPermission) {
      return message.reply('❌ Only testers or co-owners can use this command.');
    }

    const embed = new EmbedBuilder()
      .setColor('#2b2d31')
      .setTitle('PrimePVP Register Panel')
      .setDescription(
        'Register your Minecraft profile before joining queues.\n\n' +
        '• Save your IGN permanently\n' +
        '• Join gamemode waitlists\n' +
        '• Store test history\n' +
        '• Track your ranks permanently\n\n' +
        'Click the button below to register your profile.'
      )
      .setFooter({ text: 'PrimePVP Registration System' });

    const registerButton = new ActionRowBuilder().addComponents(
      new ButtonBuilder()
        .setCustomId('start_register')
        .setLabel('Register / Update Profile')
        .setEmoji('📝')
        .setStyle(ButtonStyle.Success)
    );

    const waitlistDropdown = new ActionRowBuilder().addComponents(
      new StringSelectMenuBuilder()
        .setCustomId('waitlist_select')
        .setPlaceholder('Select your waitlist role')
        .addOptions([
          {
            label: 'Sword',
            value: 'sword',
            emoji: '⚔️'
          },
          {
            label: 'Crystal',
            value: 'crystal',
            emoji: '💎'
          },
          {
            label: 'NethPot',
            value: 'nethpot',
            emoji: '🧪'
          },
          {
            label: 'Axe',
            value: 'axe',
            emoji: '🪓'
          },
          {
            label: 'Mace',
            value: 'mace',
            emoji: '🔨'
          },
          {
            label: 'SMP',
            value: 'smp',
            emoji: '🌍'
          }
        ])
    );

    await message.channel.send({
      embeds: [embed],
      components: [registerButton, waitlistDropdown]
    });
  }
};