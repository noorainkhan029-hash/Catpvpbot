const {
    Events,
    ActionRowBuilder,
    ModalBuilder,
    TextInputBuilder,
    TextInputStyle
} = require('discord.js');

const {
    activeQueues,
    queueConfigs
} = require('../../commands/setup/openqueue');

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

            // WAITLIST DROPDOWN
            if (interaction.isStringSelectMenu()) {

                if (interaction.customId === 'waitlist_select') {
                    return await interaction.reply({
                        content: `✅ Selected ${interaction.values[0]} waitlist.`,
                        ephemeral: true
                    }).catch(console.error);
                }

                return;
            }

            // MODAL SUBMIT
            if (interaction.isModalSubmit()) {

                if (interaction.customId === 'register_modal') {

                    const ign = interaction.fields.getTextInputValue('minecraft_ign');
                    const accountType = interaction.fields.getTextInputValue('account_type');

                    return await interaction.reply({
                        content: `✅ Registered successfully as ${ign} (${accountType})`,
                        ephemeral: true
                    }).catch(console.error);
                }

                return;
            }

            if (!interaction.isButton()) return;

            // REGISTER BUTTON
            if (interaction.customId === 'register') {

                if (interaction.replied || interaction.deferred) return;

                const modal = new ModalBuilder()
                    .setCustomId('register_modal')
                    .setTitle('MCTiers Registration');

                const ignInput = new TextInputBuilder()
                    .setCustomId('minecraft_ign')
                    .setLabel('Minecraft Username')
                    .setStyle(TextInputStyle.Short)
                    .setRequired(true)
                    .setPlaceholder('Enter IGN');

                const accountInput = new TextInputBuilder()
                    .setCustomId('account_type')
                    .setLabel('Account Type')
                    .setStyle(TextInputStyle.Short)
                    .setRequired(true)
                    .setPlaceholder('Premium or Cracked');

                modal.addComponents(
                    new ActionRowBuilder().addComponents(ignInput),
                    new ActionRowBuilder().addComponents(accountInput)
                );

                return await interaction.showModal(modal).catch(console.error);
            }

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