const {
    ChannelType,
    PermissionFlagsBits
} = require("discord.js");

const Queue = require("../models/Queue");
const { updateQueueEmbed } = require("../utils/queueManager");
const config = require("../config/queueRoles");

module.exports = {
    name: "interactionCreate",

    async execute(interaction) {

        if (interaction.isButton()) {

            await interaction.deferReply({ ephemeral: true });

            const queue = await Queue.findOne({
                channelId: interaction.channel.id
            });

            if (!queue)
                return interaction.editReply({
                    content: "Queue not found."
                });

            if (interaction.customId === "join") {

                if (queue.players.includes(interaction.user.id))
                    return interaction.editReply({
                        content: "Already joined."
                    });

                queue.players.push(interaction.user.id);

                await queue.save();

                await updateQueueEmbed(interaction, queue);

                return interaction.editReply({
                    content: "Joined queue."
                });
            }

            if (interaction.customId === "leave") {

                queue.players =
                    queue.players.filter(
                        p => p !== interaction.user.id
                    );

                await queue.save();

                await updateQueueEmbed(interaction, queue);

                return interaction.editReply({
                    content: "Left queue."
                });
            }

            if (interaction.customId === "next") {

                if (
                    !interaction.member.roles.cache.has(
                        config.testerRole
                    )
                )
                    return interaction.editReply({
                        content: "Tester only."
                    });

                const next = queue.players.shift();

                if (!next)
                    return interaction.editReply({
                        content: "Queue empty."
                    });

                await queue.save();

                const channel =
                    await interaction.guild.channels.create({
                        name: `test-${interaction.guild.members.cache.get(next)?.user.username || "player"}`,
                        type: ChannelType.GuildText,
                        permissionOverwrites: [
                            {
                                id: interaction.guild.id,
                                deny: [PermissionFlagsBits.ViewChannel]
                            },
                            {
                                id: next,
                                allow: [
                                    PermissionFlagsBits.ViewChannel,
                                    PermissionFlagsBits.SendMessages
                                ]
                            },
                            {
                                id: config.testerRole,
                                allow: [
                                    PermissionFlagsBits.ViewChannel,
                                    PermissionFlagsBits.SendMessages
                                ]
                            }
                        ]
                    });

                await channel.send(`<@${next}> Your test started.`);

                await updateQueueEmbed(interaction, queue);

                return interaction.editReply({
                    content: `Next player: <@${next}>`
                });
            }

            if (interaction.customId === "close") {

                if (
                    !interaction.member.roles.cache.has(
                        config.testerRole
                    )
                )
                    return interaction.editReply({
                        content: "Tester only."
                    });

                await interaction.message.edit({
                    components: []
                });

                return interaction.editReply({
                    content: "Queue closed."
                });
            }
        }
    }
};
