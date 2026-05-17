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

                try {
                    await command.execute(interaction);
                } catch (err) {
                    console.error(err);
                }

                return;
            }

            if (interaction.isButton()) {

                if (interaction.customId === 'register_profile' || interaction.customId === 'register') {

                    const select = new StringSelectMenuBuilder()
                        .setCustomId('account_type_select')
                        .setPlaceholder('Select account type')
                        .addOptions([
                            {
                                label: 'Premium',
                                value: 'premium',
                                emoji: '💎'
                            },
                            {
                                label: 'Cracked',
                                value: 'cracked',
                                emoji: '🪨'
                            }
                        ]);

                    const row = new ActionRowBuilder().addComponents(select);

                    return await interaction.reply({
                        content: 'Select your Minecraft account type.',
                        components: [row],
                        ephemeral: true
                    });
                }
            }

            if (interaction.isStringSelectMenu()) {

                if (interaction.customId === 'account_type_select') {

                    const accountType = interaction.values[0];

                    const modal = new ModalBuilder()
                        .setCustomId(`register_modal_${accountType}`)
                        .setTitle('MCTiers Registration');

                    const ignInput = new TextInputBuilder()
                        .setCustomId('minecraft_ign')
                        .setLabel('Minecraft Username')
                        .setStyle(TextInputStyle.Short)
                        .setRequired(true)
                        .setPlaceholder('Enter your IGN');

                    modal.addComponents(
                        new ActionRowBuilder().addComponents(ignInput)
                    );

                    return await interaction.showModal(modal);
                }

                if (interaction.customId === 'waitlist_role_select' || interaction.customId === 'waitlist_select') {

                    return await interaction.reply({
                        content: `✅ Selected ${interaction.values[0]} waitlist role.`,
                        ephemeral: true
                    });
                }

                return;
            }

            if (interaction.isModalSubmit()) {

                if (interaction.customId.startsWith('register_modal_')) {

                    const accountType = interaction.customId.split('_')[2];
                    const ign = interaction.fields.getTextInputValue('minecraft_ign');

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
                        accountType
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
                                emoji: { id: '1505123350585016350' }
                            },
                            {
                                label: 'Crystal',
                                value: 'crystal',
                                emoji: { id: '1505170405831217192' }
                            },
                            {
                                label: 'NethPot',
                                value: 'nethpot',
                                emoji: { id: '1505123275578150953' }
                            },
                            {
                                label: 'Axe',
                                value: 'axe',
                                emoji: { id: '1505123877221826580' }
                            },
                            {
                                label: 'SMP',
                                value: 'smp',
                                emoji: { id: '1505123561206190242' }
                            }
                        ]);

                    const row = new ActionRowBuilder().addComponents(waitlistMenu);

                    return await interaction.reply({
                        content: `✅ Profile saved successfully.\nIGN: ${ign}\nAccount Type: ${accountType}\n\nNow select your waitlist role below.`,
                        components: [row],
                        ephemeral: true
                    });
                }

                return;
            }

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