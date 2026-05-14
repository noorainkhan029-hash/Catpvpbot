const {
    ChannelType,
    PermissionFlagsBits,
    ModalBuilder,
    TextInputBuilder,
    TextInputStyle,
    ActionRowBuilder,
    StringSelectMenuBuilder
} = require("discord.js");

const Queue = require("../models/Queue");
const Profile = require("../models/Profile");

const config =
    require("../config/queueRoles");

const emojis =
    require("../config/emojis");

const {
    updateQueueEmbed
} = require("../utils/queueManager");

module.exports = {

    name: "interactionCreate",

    async execute(interaction) {

        /* ================= REGISTER BUTTON ================= */

        if (
            interaction.isButton() &&
            interaction.customId === "register"
        ) {

            const modal =
                new ModalBuilder()
                    .setCustomId("register_modal")
                    .setTitle("Register Profile");

            const ign =
                new TextInputBuilder()
                    .setCustomId("ign")
                    .setLabel("Minecraft Username")
                    .setStyle(
                        TextInputStyle.Short
                    )
                    .setRequired(true);

            const account =
                new TextInputBuilder()
                    .setCustomId("account")
                    .setLabel(
                        "Premium or Cracked"
                    )
                    .setStyle(
                        TextInputStyle.Short
                    )
                    .setRequired(true);

            modal.addComponents(
                new ActionRowBuilder()
                    .addComponents(ign),

                new ActionRowBuilder()
                    .addComponents(account)
            );

            return interaction.showModal(
                modal
            );
        }

        /* ================= REGISTER SUBMIT ================= */

        if (
            interaction.isModalSubmit() &&
            interaction.customId ===
            "register_modal"
        ) {

            await interaction.deferReply({
                ephemeral: true
            });

            const ign =
                interaction.fields.getTextInputValue(
                    "ign"
                );

            const account =
                interaction.fields.getTextInputValue(
                    "account"
                );

            let profile =
                await Profile.findOne({
                    userId:
                        interaction.user.id
                });

            if (!profile) {

                profile =
                    new Profile({

                        userId:
                            interaction.user.id,

                        ign,

                        accountType:
                            account,

                        cooldowns: {}
                    });

            } else {

                profile.ign = ign;
                profile.accountType =
                    account;
            }

            await profile.save();

            return interaction.editReply({

                content:
`✅ Registered as ${ign} (${account})`
            });
        }

        /* ================= WAITLIST DROPDOWN ================= */

        if (
            interaction.isStringSelectMenu() &&
            interaction.customId ===
            "waitlist_select"
        ) {

            await interaction.deferReply({
                ephemeral: true
            });

            const gamemode =
                interaction.values[0];

            const roleId =
                config.waitlists[
                    gamemode
                ];

            const cooldownRole =
                config.cooldowns[
                    gamemode
                ];

            if (
                interaction.member.roles.cache.has(
                    cooldownRole
                )
            ) {

                return interaction.editReply({

                    content:
"❌ You are on cooldown for this gamemode."
                });
            }

            await interaction.member.roles.add(
                roleId
            );

            return interaction.editReply({

                content:
`✅ Waitlist granted for ${gamemode}`
            });
        }

        /* ================= BUTTONS ================= */

        if (interaction.isButton()) {

            await interaction.deferReply({
                ephemeral: true
            });

            const queue =
                await Queue.findOne({

                    channelId:
                        interaction.channel.id
                });

            if (!queue) {

                return interaction.editReply({

                    content:
"Queue not found."
                });
            }

            /* ================= JOIN ================= */

            if (
                interaction.customId ===
                "join"
            ) {

                if (
                    queue.players.includes(
                        interaction.user.id
                    )
                ) {

                    return interaction.editReply({

                        content:
"Already joined queue."
                    });
                }

                queue.players.push(
                    interaction.user.id
                );

                await queue.save();

                await updateQueueEmbed(
                    interaction,
                    queue
                );

                return interaction.editReply({

                    content:
"✅ Joined queue."
                });
            }

            /* ================= LEAVE ================= */

            if (
                interaction.customId ===
                "leave"
            ) {

                queue.players =
                    queue.players.filter(
                        p =>
                            p !==
                            interaction.user.id
                    );

                await queue.save();

                await updateQueueEmbed(
                    interaction,
                    queue
                );

                return interaction.editReply({

                    content:
"❌ Left queue."
                });
            }

            /* ================= NEXT ================= */

            if (
                interaction.customId ===
                "next"
            ) {

                if (
                    !interaction.member.roles.cache.has(
                        config.testerRole
                    )
                ) {

                    return interaction.editReply({

                        content:
"Tester only."
                    });
                }

                const next =
                    queue.players.shift();

                if (!next) {

                    return interaction.editReply({

                        content:
"Queue empty."
                    });
                }

                await queue.save();

                const member =
                    interaction.guild.members.cache.get(
                        next
                    );

                const testChannel =
                    await interaction.guild.channels.create({

                        name:
`test-${member.user.username}`,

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
                                id: next,

                                allow: [
                                    PermissionFlagsBits.ViewChannel,
                                    PermissionFlagsBits.SendMessages
                                ]
                            },

                            {
                                id:
                                    config.testerRole,

                                allow: [
                                    PermissionFlagsBits.ViewChannel,
                                    PermissionFlagsBits.SendMessages
                                ]
                            }
                        ]
                    });

                const rankDropdown =
                    new ActionRowBuilder()
                        .addComponents(

                            new StringSelectMenuBuilder()

                                .setCustomId(
                                    `result_${next}_${queue.gamemode}`
                                )

                                .setPlaceholder(
                                    "Select Result"
                                )

                                .addOptions(

                                    {
                                        label: "HT1",
                                        value: "HT1"
                                    },

                                    {
                                        label: "LT1",
                                        value: "LT1"
                                    },

                                    {
                                        label: "HT2",
                                        value: "HT2"
                                    },

                                    {
                                        label: "LT2",
                                        value: "LT2"
                                    }
                                )
                        );

                await testChannel.send({

                    content:
`<@${next}> Your test started.`,

                    components: [
                        rankDropdown
                    ]
                });

                await updateQueueEmbed(
                    interaction,
                    queue
                );

                return interaction.editReply({

                    content:
`✅ Next player: <@${next}>`
                });
            }

            /* ================= CLOSE ================= */

            if (
                interaction.customId ===
                "close"
            ) {

                if (
                    !interaction.member.roles.cache.has(
                        config.testerRole
                    )
                ) {

                    return interaction.editReply({

                        content:
"Tester only."
                    });
                }

                await interaction.message.edit({

                    components: []
                });

                return interaction.editReply({

                    content:
"✅ Queue closed."
                });
            }
        }

        /* ================= RESULT DROPDOWN ================= */

        if (
            interaction.isStringSelectMenu() &&
            interaction.customId.startsWith(
                "result_"
            )
        ) {

            await interaction.deferReply({
                ephemeral: true
            });

            const split =
                interaction.customId.split("_");

            const userId =
                split[1];

            const gamemode =
                split[2];

            const rank =
                interaction.values[0];

            const roleId =
                config.htlt[rank];

            const cooldownRole =
                config.cooldowns[
                    gamemode
                ];

            const member =
                interaction.guild.members.cache.get(
                    userId
                );

            await member.roles.add(
                roleId
            );

            await member.roles.add(
                cooldownRole
            );

            const resultChannel =
                interaction.guild.channels.cache.get(
                    config.resultChannel
                );

            await resultChannel.send({

                embeds: [{

                    color: 0x57F287,

                    title:
"📋 Test Result",

                    description:

`Player:
<@${userId}>

Gamemode:
${gamemode}

Rank:
${rank}

Tester:
<@${interaction.user.id}>`
                }]
            });

            return interaction.editReply({

                content:
`✅ ${rank} given successfully.`
            });
        }
    }
};
