const {
    Events,
    ActionRowBuilder,
    ModalBuilder,
    TextInputBuilder,
    TextInputStyle,
    StringSelectMenuBuilder
} = require('discord.js');

const fs = require('fs');
const path = require('path');

const {
    activeQueues,
    queueConfigs
} = require('../../commands/setup/openqueue');

const profilesPath = path.join(__dirname, '../../data/profiles.json');

module.exports = {
    name: Events.InteractionCreate,

    async execute(interaction) {
        try {

            if (interaction.isChatInputCommand()) {
                const command = interaction.client.commands.get(interaction.commandName);
                if (!command) return;

                await command.execute(interaction);
                return;
            }

            // REGISTER BUTTON
            if (interaction.isButton()) {

                if (interaction.customId === 'register_profile' || interaction.customId === 'register') {

                    const modal = new ModalBuilder()
                        .setCustomId('register_modal')
                        .setTitle('PrimePVP Registration');

                    const ignInput = new TextInputBuilder()
                        .setCustomId('minecraft_ign')
                        .setLabel('Minecraft Username')
                        .setStyle(TextInputStyle.Short)
                        .setRequired(true)
                        .setPlaceholder('Enter your Minecraft IGN');

                    const typeInput = new TextInputBuilder()
                        .setCustomId('account_type')
                        .setLabel('Premium or Cracked')
                        .setStyle(TextInputStyle.Short)
                        .setRequired(true)
                        .setPlaceholder('premium / cracked');

                    modal.addComponents(
                        new ActionRowBuilder().addComponents(ignInput),
                        new ActionRowBuilder().addComponents(typeInput)
                    );

                    await interaction.showModal(modal);
                    return;
                }
            }

            // WAITLIST SELECT
            if (interaction.isStringSelectMenu()) {

                if (interaction.customId === 'waitlist_role_select') {

                    await interaction.reply({
                        content: `✅ You selected ${interaction.values[0]} queue.`,
                        ephemeral: true
                    });

                    return;
                }
            }

            // MODAL SUBMIT
            if (interaction.isModalSubmit()) {

                if (interaction.customId === 'register_modal') {

                    const ign = interaction.fields.getTextInputValue('minecraft_ign');
                    const accountType = interaction.fields.getTextInputValue('account_type');

                    let profiles = {};

                    try {
                        if (fs.existsSync(profilesPath)) {
                            profiles = JSON.parse(fs.readFileSync(profilesPath, 'utf8'));
                        }
                    } catch (err) {
                        console.error(err);
                    }

                    profiles[interaction.user.id] = {
                        discordId: interaction.user.id,
                        username: interaction.user.username,
                        ign,
                        accountType,
                        savedAt: Date.now()
                    };

                    fs.mkdirSync(path.dirname(profilesPath), { recursive: true });
                    fs.writeFileSync(profilesPath, JSON.stringify(profiles, null, 2));

                    const waitlistMenu = new StringSelectMenuBuilder()
                        .setCustomId('waitlist_role_select')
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
                                label: 'SMP',
                                value: 'smp',
                                emoji: '🌍'
                            }
                        ]);

                    const row = new ActionRowBuilder().addComponents(waitlistMenu);

                    await interaction.reply({
                        content: `✅ Profile Saved Successfully\n\nIGN: ${ign}\nAccount Type: ${accountType}`,
                        components: [row],
                        ephemeral: true
                    });

                    return;
                }
            }

            // OLD QUEUE BUTTONS
            if (!interaction.isButton()) return;

            const [action, mode] = interaction.customId.split('_');

            if (!['join', 'leave', 'next', 'close'].includes(action)) {
                return;
            }

            const config = queueConfigs[mode];

            if (!config) {
                return interaction.reply({
                    content: '❌ Invalid queue mode.',
                    ephemeral: true
                });
            }

            let queueData = activeQueues.get(mode);

            if (!queueData) {
                return interaction.reply({
                    content: '❌ Queue not active.',
                    ephemeral: true
                });
            }

        } catch (error) {
            console.error('Interaction Error:', error);

            if (!interaction.replied && !interaction.deferred) {
                await interaction.reply({
                    content: '❌ Interaction failed. Check Railway logs.',
                    ephemeral: true
                }).catch(() => {});
            }
        }
    }
};