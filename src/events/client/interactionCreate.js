const Queue = require("../../models/Queue");
const { updateQueueMessage } = require("../../utils/queueManager");

module.exports = {
    name: "interactionCreate",

    async execute(interaction, client) {

        // Slash Commands
        if (interaction.isChatInputCommand()) {

            const command = client.commands.get(interaction.commandName);

            if (!command) return;

            try {
                await command.execute(interaction, client);
            } catch (err) {
                console.log(err);
            }
        }

        // Queue Select Menu
        if (interaction.isStringSelectMenu()) {

            if (interaction.customId === "queue_select") {

                const queue = await Queue.findOne({
                    channelId: interaction.channel.id
                });

                if (!queue) return;

                queue.queueType = interaction.values[0];
                await queue.save();

                await interaction.reply({
                    content: `✅ Queue changed to **${interaction.values[0]}**`,
                    ephemeral: true
                });
            }
        }

        // Buttons
        if (interaction.isButton()) {

            const queue = await Queue.findOne({
                channelId: interaction.channel.id
            });

            if (!queue) return;

            // JOIN
            if (interaction.customId === "join_queue") {

                if (queue.users.includes(interaction.user.id)) {

                    return interaction.reply({
                        content: "❌ You are already in queue.",
                        ephemeral: true
                    });
                }

                queue.users.push(interaction.user.id);

                await queue.save();

                await updateQueueMessage(client, queue);

                return interaction.reply({
                    content: `✅ Joined **${queue.queueType}** queue.`,
                    ephemeral: true
                });
            }

            // LEAVE
            if (interaction.customId === "leave_queue") {

                queue.users = queue.users.filter(
                    id => id !== interaction.user.id
                );

                await queue.save();

                await updateQueueMessage(client, queue);

                return interaction.reply({
                    content: "✅ You left the queue.",
                    ephemeral: true
                });
            }

            // NEXT
            if (interaction.customId === "next_queue") {

                if (queue.users.length === 0) {

                    return interaction.reply({
                        content: "❌ Queue is empty.",
                        ephemeral: true
                    });
                }

                const nextUser = queue.users.shift();

                queue.activeTester = `<@${nextUser}>`;

                await queue.save();

                await updateQueueMessage(client, queue);

                return interaction.reply({
                    content: `🎮 Next tester: <@${nextUser}>`,
                    ephemeral: false
                });
            }

            // CLOSE
            if (interaction.customId === "close_queue") {

                queue.isClosed = true;

                await queue.save();

                return interaction.message.edit({
                    embeds: [
                        {
                            color: 0xff0000,
                            title: "🔒 Queue Closed",
                            description:
                                "This testing session has ended."
                        }
                    ],
                    components: []
                });
            }
        }
    }
};
