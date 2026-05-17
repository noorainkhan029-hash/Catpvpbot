const {
    Events,
    ChannelType,
    PermissionFlagsBits,
    ActionRowBuilder,
    StringSelectMenuBuilder,
    EmbedBuilder,
    ModalBuilder,
    TextInputBuilder,
    TextInputStyle
} = require('discord.js');

const {
    activeQueues,
    queueConfigs
} = require('../../commands/setup/openqueue');

const TESTER_ROLE_ID = '1501510241928609863';
const TEST_CATEGORY_ID = '1502168943585132605';
const RESULTS_CHANNEL_ID = '1501883031969861672';

module.exports = {
    name: Events.InteractionCreate,

    async execute(interaction) {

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

        // WAITLIST DROPDOWN
        if (interaction.isStringSelectMenu()) {

            if (interaction.customId === 'waitlist_select') {

                const selected = interaction.values[0];

                return interaction.reply({
                    content: `✅ You selected the ${selected} waitlist.`,
                    ephemeral: true
                }).catch(() => null);
            }

            return;
        }

        // REGISTER BUTTON
        if (interaction.isButton()) {

            if (interaction.customId === 'register') {

                const modal = new ModalBuilder()
                    .setCustomId('register_modal')
                    .setTitle('MCTiers Registration');

                const ignInput = new TextInputBuilder()
                    .setCustomId('minecraft_ign')
                    .setLabel('Minecraft Username')
                    .setStyle(TextInputStyle.Short)
                    .setRequired(true)
                    .setPlaceholder('Enter your Minecraft IGN');

                const accountInput = new TextInputBuilder()
                    .setCustomId('account_type')
                    .setLabel('Account Type (Premium/Cracked)')
                    .setStyle(TextInputStyle.Short)
                    .setRequired(true)
                    .setPlaceholder('Premium or Cracked');

                const row1 = new ActionRowBuilder().addComponents(ignInput);
                const row2 = new ActionRowBuilder().addComponents(accountInput);

                modal.addComponents(row1, row2);

                return await interaction.showModal(modal);
            }

            const [action, mode] = interaction.customId.split('_');

            if (!['join', 'leave', 'next', 'close'].includes(action)) {
                return interaction.reply({
                    content: '✅ Button interaction received.',
                    ephemeral: true
                }).catch(() => null);
            }

            const config = queueConfigs[mode];

            if (!config) {
                return interaction.reply({
                    content: '❌ Invalid queue mode.',
                    ephemeral: true
                });
            }

            if (interaction.channel.id !== config.channelId) {
                return interaction.reply({
                    content: '❌ This queue button only works inside the active queue channel.',
                    ephemeral: true
                });
            }

            let queueData = activeQueues.get(mode);

            if (!queueData) {

                const messages = await interaction.channel.messages.fetch({ limit: 20 }).catch(() => null);

                const queueMessage = messages?.find(
                    m =>
                        m.author.id === interaction.client.user.id &&
                        m.components?.length
                );

                if (queueMessage) {

                    queueData = {
                        channelId: interaction.channel.id,
                        messageId: queueMessage.id,
                        players: [],
                        activeTester: interaction.user.id,
                        mode,
                        createdAt: Date.now()
                    };

                    activeQueues.set(mode, queueData);
                }
            }

            if (!queueData) {
                return interaction.reply({
                    content: '❌ Queue not active.',
                    ephemeral: true
                });
            }
        }

        // MODAL SUBMIT
        if (interaction.isModalSubmit()) {

            if (interaction.customId === 'register_modal') {

                const ign = interaction.fields.getTextInputValue('minecraft_ign');
                const accountType = interaction.fields.getTextInputValue('account_type');

                return interaction.reply({
                    content: `✅ Registered successfully.\n👤 IGN: ${ign}\n📦 Account Type: ${accountType}`,
                    ephemeral: true
                }).catch(() => null);
            }
        }
    }
};