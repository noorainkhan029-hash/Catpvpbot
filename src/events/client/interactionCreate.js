const {
    ChannelType,
    PermissionFlagsBits,
    EmbedBuilder,
    ActionRowBuilder,
    ButtonBuilder,
    ButtonStyle
} = require("discord.js");

const Queue = require("../../models/Queue");

module.exports = {

    name: "interactionCreate",

    async execute(interaction, client) {

        // Slash Commands
        if (interaction.isChatInputCommand()) {

            const command =
                client.commands.get(
                    interaction.commandName
                );

            if (!command) return;

            try {

                await command.execute(
                    interaction,
                    client
                );

            } catch (err) {

                console.log(err);
            }
        }

        // Buttons
        if (interaction.isButton()) {

            const queue =
                await Queue.findOne({

                    channelId:
                        interaction.channel.id
                });

            if (!queue) return;

            // JOIN
            if (
                interaction.customId ===
                "join_queue"
            ) {

                if (!queue.isOpen) {

                    return interaction.reply({

                        content:
                            "❌ Queue is closed.",

                        ephemeral: true
                    });
                }

                if (
                    queue.users.includes(
                        interaction.user.id
                    )
                ) {

                    return interaction.reply({

                        content:
                            "❌ You are already in queue.",

                        ephemeral: true
                    });
                }

                queue.users.push(
                    interaction.user.id
                );

                await queue.save();

                const updatedQueue =
                    queue.users
                        .map((id, index) => {

                            return `\`${index + 1}.\` <@${id}>`;
                        })

                        .join("\n");

                const embed =
                    new EmbedBuilder()

                        .setColor("#57F287")

                        .setTitle(
                            `✅ ${queue.gamemode} Queue Available`
                        )

                        .setDescription(
`The queue is now open and updates in real-time.

## 📋 Queue
${updatedQueue || "No users in queue."}

## 🧑‍💻 Active Tester
<@${queue.testerId}>

## 🕒 Last Refresh
<t:${Math.floor(Date.now() / 1000)}:R>`
                        )

                        .setFooter({

                            text:
                                "MCTiers Queue"
                        });

                await interaction.message.edit({

                    embeds: [embed]
                });

                return interaction.reply({

                    content:
                        "✅ Joined queue.",

                    ephemeral: true
                });
            }

            // LEAVE
            if (
                interaction.customId ===
                "leave_queue"
            ) {

                queue.users =
                    queue.users.filter(

                        id =>
                            id !==
                            interaction.user.id
                    );

                await queue.save();

                const updatedQueue =
                    queue.users
                        .map((id, index) => {

                            return `\`${index + 1}.\` <@${id}>`;
                        })

                        .join("\n");

                const embed =
                    new EmbedBuilder()

                        .setColor("#57F287")

                        .setTitle(
                            `✅ ${queue.gamemode} Queue Available`
                        )

                        .setDescription(
`The queue is now open and updates in real-time.

## 📋 Queue
${updatedQueue || "No users in queue."}

## 🧑‍💻 Active Tester
<@${queue.testerId}>

## 🕒 Last Refresh
<t:${Math.floor(Date.now() / 1000)}:R>`
                        )

                        .setFooter({

                            text:
                                "MCTiers Queue"
                        });

                await interaction.message.edit({

                    embeds: [embed]
                });

                return interaction.reply({

                    content:
                        "✅ Left queue.",

                    ephemeral: true
                });
            }

            // NEXT
            if (
                interaction.customId ===
                "next_queue"
            ) {

                const testerRole =
                    "1501510241928609863";

                if (
                    !interaction.member.roles.cache.has(
                        testerRole
                    )
                ) {

                    return interaction.reply({

                        content:
                            "❌ Only testers can use this.",

                        ephemeral: true
                    });
                }

                if (
                    queue.users.length === 0
                ) {

                    return interaction.reply({

                        content:
                            "❌ Queue empty.",

                        ephemeral: true
                    });
                }

                const nextUser =
                    queue.users.shift();

                await queue.save();

                const member =
                    await interaction.guild.members.fetch(
                        nextUser
                    );

                const channel =
                    await interaction.guild.channels.create({

                        name:
`test-${member.user.username}`,

                        parent:
"1502168943585132605",

                        type:
                            ChannelType.GuildText,

                        permissionOverwrites: [

                            {
                                id:
                                    interaction.guild.id,

                                deny: [
                                    PermissionFlagsBits.ViewChannel
                                ]
                            },

                            {
                                id:
                                    nextUser,

                                allow: [
                                    PermissionFlagsBits.ViewChannel,
                                    PermissionFlagsBits.SendMessages
                                ]
                            },

                            {
                                id:
                                    interaction.user.id,

                                allow: [
                                    PermissionFlagsBits.ViewChannel,
                                    PermissionFlagsBits.SendMessages
                                ]
                            }
                        ]
                    });

                await channel.send({

                    content:
`🎮 <@${nextUser}> your test is ready.`
                });

                const updatedQueue =
                    queue.users
                        .map((id, index) => {

                            return `\`${index + 1}.\` <@${id}>`;
                        })

                        .join("\n");

                const embed =
                    new EmbedBuilder()

                        .setColor("#57F287")

                        .setTitle(
                            `✅ ${queue.gamemode} Queue Available`
                        )

                        .setDescription(
`The queue is now open and updates in real-time.

## 📋 Queue
${updatedQueue || "No users in queue."}

## 🧑‍💻 Active Tester
<@${queue.testerId}>

## 🕒 Last Refresh
<t:${Math.floor(Date.now() / 1000)}:R>`
                        )

                        .setFooter({

                            text:
                                "MCTiers Queue"
                        });

                await interaction.message.edit({

                    embeds: [embed]
                });

                return interaction.reply({

                    content:
                        `✅ Created ${channel}`,

                    ephemeral: true
                });
            }

            // CLOSE
            if (
                interaction.customId ===
                "close_queue"
            ) {

                const testerRole =
                    "1501510241928609863";

                if (
                    !interaction.member.roles.cache.has(
                        testerRole
                    )
                ) {

                    return interaction.reply({

                        content:
                            "❌ Only testers can use this.",

                        ephemeral: true
                    });
                }

                queue.isOpen = false;

                await queue.save();

                const closedEmbed =
                    new EmbedBuilder()

                        .setColor("#ED4245")

                        .setTitle(
                            `🔒 ${queue.gamemode} Queue Closed`
                        )

                        .setDescription(
`This testing session has ended.

Thank you for testing.`
                        )

                        .setFooter({

                            text:
                                "MCTiers Queue"
                        });

                const disabledButtons =
                    new ActionRowBuilder().addComponents(

                        new ButtonBuilder()
                            .setCustomId("join_disabled")
                            .setLabel("Join")
                            .setStyle(ButtonStyle.Success)
                            .setDisabled(true),

                        new ButtonBuilder()
                            .setCustomId("leave_disabled")
                            .setLabel("Leave")
                            .setStyle(ButtonStyle.Secondary)
                            .setDisabled(true),

                        new ButtonBuilder()
                            .setCustomId("next_disabled")
                            .setLabel("Next")
                            .setStyle(ButtonStyle.Primary)
                            .setDisabled(true),

                        new ButtonBuilder()
                            .setCustomId("close_disabled")
                            .setLabel("Close")
                            .setStyle(ButtonStyle.Danger)
                            .setDisabled(true)
                    );

                await interaction.message.edit({

                    embeds: [closedEmbed],

                    components: [disabledButtons]
                });

                return interaction.reply({

                    content:
                        "✅ Queue closed.",

                    ephemeral: true
                });
            }
        }
    }
};
