const {
    Events,
    ActionRowBuilder,
    ModalBuilder,
    TextInputBuilder,
    TextInputStyle,
    StringSelectMenuBuilder
} = require('discord.js');

const {
    activeQueues,
    queueConfigs
} = require('../../commands/setup/openqueue');

const Profile = require('../../models/Profile');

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

            // REGISTER BUTTON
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
                    }).catch(console.error);
                }
            }

            // DROPDOWNS
            if (interaction.isStringSelectMenu()) {

                // ACCOUNT TYPE SELECT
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

                    return await interaction.showModal(modal).catch(console.error);
                }

                // WAITLIST DROPDOWN
                if (interaction.customId === 'waitlist_role_select' || interaction.customId === 'waitlist_select') {

                    return await interaction.reply({
                        content: `✅ Selected ${interaction.values[0]} waitlist role.`,
                        ephemeral: true
                    }).catch(console.error);
                }

                return;
            }

            // MODAL SUBMIT
            if (interaction.isModalSubmit()) {

                if (interaction.customId.startsWith('register_modal_')) {

                    const accountType = interaction.customId.split('_')[2];

                    const ign = interaction.fields.getTextInputValue('minecraft_ign');

                    await Profile.findOneAndUpdate(
                        {
                            userId: interaction.user.id
                        },
                        {
                            userId: interaction.user.id,
                            ign,
                            accountType
                        },
                        {
                            upsert: true,
                            new: true
                        }
                    );

                    const waitlistMenu = new StringSelectMenuBuilder()
                        .setCustomId('waitlist_role_select')
                        .setPlaceholder('Select your waitlist role')
                        .addOptions([
                            {
                                label: 'Sword',
                                value: 'sword',
                                emoji: {
                                    id: '1505123350585016350'
                                }
                            },
                            {
                                label: 'Crystal',
                                value: 'crystal',
                                emoji: {
                                    id: '1505170405831217192'
                                }
                            },
                            {
                                label: 'NethPot',
                                value: 'nethpot',
                                emoji: {
                                    id: '1505123275578150953'
                                }
                            },
                            {
                                label: 'Axe',
                                value: 'axe',
                                emoji: {
                                    id: '1505123877221826580'
                                }
                            },
                            {
                                label: 'SMP',
                                value: 'smp',
                                emoji: {
                                    id: '1505123561206190242'
                                }
                            }
                        ]);

                    const row = new ActionRowBuilder()
                        .addComponents(waitlistMenu);

                    return await interaction.reply({
                        content: `✅ Profile saved successfully.\nIGN: ${ign}\nAccount Type: ${accountType}\n\nNow select your waitlist role below.`,
                        components: [row],
                        ephemeral: true
                    }).catch(console.error);
                }

                return;
            }

            // QUEUE BUTTONS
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
        }
    }
};