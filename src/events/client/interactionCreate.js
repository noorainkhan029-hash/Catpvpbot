const {
    Events,
    EmbedBuilder,
    ActionRowBuilder,
    StringSelectMenuBuilder,
    ModalBuilder,
    TextInputBuilder,
    TextInputStyle,
    ChannelType,
    PermissionFlagsBits
} = require("discord.js");

const Profile = require("../../models/Profile");

const {
    sendTestPanel
} = require("../../utils/testPanel");

module.exports = {

    name: Events.InteractionCreate,

    async execute(interaction) {

        // =========================
        // REGISTER BUTTON
        // =========================

        if (interaction.isButton()) {

            // REGISTER BUTTON
            if (
                interaction.customId ===
                "register_profile"
            ) {

                const row =
                    new ActionRowBuilder()

                        .addComponents(

                            new StringSelectMenuBuilder()

                                .setCustomId(
                                    "account_select"
                                )

                                .setPlaceholder(
                                    "Select cracked or premium"
                                )

                                .addOptions([

                                    {

                                        label:
                                            "Premium",

                                        value:
                                            "premium",

                                        emoji:
                                            "💎"
                                    },

                                    {

                                        label:
                                            "Cracked",

                                        value:
                                            "cracked",

                                        emoji:
                                            "🧩"
                                    }
                                ])
                        );

                return interaction.reply({

                    content:
                        "Select your account type below.",

                    components: [row],

                    ephemeral: true
                });
            }

            // =========================
            // NEXT BUTTON
            // =========================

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
                            "❌ Only testers can use this button.",

                        ephemeral: true
                    });
                }

                // FIRST USER IN QUEUE
                const mentions =
                    interaction.message.embeds[0]
                        ?.description
                        ?.match(
                            /<@(\\d+)>/g
                        );

                if (
                    !mentions ||
                    mentions.length === 0
                ) {

                    return interaction.reply({

                        content:
                            "❌ Queue is empty.",

                        ephemeral: true
                    });
                }

                const firstUser =
                    mentions[0]
                        .replace("<@", "")
                        .replace(">", "");

                const member =
                    await interaction.guild.members.fetch(
                        firstUser
                    );

                // CREATE CHANNEL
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
                                    member.id,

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

                // SEND TEST PANEL
                await sendTestPanel(

                    channel,

                    member,

                    interaction.user,

                    "Unknown"
                );

                return interaction.reply({

                    content:
`✅ Created ${channel}`,

                    ephemeral: true
                });
            }
        }

        // =========================
        // DROPDOWNS
        // =========================

        if (
            interaction.isStringSelectMenu()
        ) {

            // ACCOUNT SELECT
            if (
                interaction.customId ===
                "account_select"
            ) {

                const type =
                    interaction.values[0];

                const modal =
                    new ModalBuilder()

                        .setCustomId(
                            `register_modal_${type}`
                        )

                        .setTitle(
                            "MCTiers Registration"
                        );

                const ign =
                    new TextInputBuilder()

                        .setCustomId(
                            "ign"
                        )

                        .setLabel(
                            "Minecraft Username"
                        )

                        .setStyle(
                            TextInputStyle.Short
                        )

                        .setRequired(true);

                const skin =
                    new TextInputBuilder()

                        .setCustomId(
                            "skin"
                        )

                        .setLabel(
                            "Skin URL (cracked only)"
                        )

                        .setStyle(
                            TextInputStyle.Short
                        )

                        .setRequired(false);

                modal.addComponents(

                    new ActionRowBuilder()
                        .addComponents(ign),

                    new ActionRowBuilder()
                        .addComponents(skin)
                );

                return interaction.showModal(
                    modal
                );
            }

            // =========================
            // TEST RESULT DROPDOWN
            // =========================

            if (
                interaction.customId.startsWith(
                    "test_result_"
                )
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
                            "❌ Only testers can select results.",

                        ephemeral: true
                    });
                }

                const split =
                    interaction.customId.split("_");

                const userId =
                    split[2];

                const gamemode =
                    split[3];

                const result =
                    interaction.values[0];

                const member =
                    await interaction.guild.members.fetch(
                        userId
                    );

                // RESULT EMBED
                const embed =
                    new EmbedBuilder()

                        .setColor("#57F287")

                        .setTitle(
                            "🏆 Test Result"
                        )

                        .setDescription(
`${member}

Received:

# ${result.toUpperCase()}`
                        )

                        .addFields(

                            {

                                name:
                                    "Tester",

                                value:
                                    `${interaction.user}`,

                                inline: true
                            },

                            {

                                name:
                                    "Gamemode",

                                value:
                                    gamemode,

                                inline: true
                            }
                        )

                        .setFooter({

                            text:
                                "MCTiers Results"
                        })

                        .setTimestamp();

                await interaction.channel.send({

                    embeds: [embed]
                });

                await interaction.message.react(
                    "🏆"
                );

                await interaction.message.react(
                    "🔥"
                );

                await interaction.message.react(
                    "🎉"
                );

                return interaction.reply({

                    content:
                        "✅ Result saved.",

                    ephemeral: true
                });
            }

            // =========================
            // WAITLIST SELECT
            // =========================

            if (
                interaction.customId ===
                "waitlist_select"
            ) {

                const roles = {

                    crystal:
                        "1501872130953052331",

                    sword:
                        "1501876660272631889",

                    axe:
                        "1501876832440422564",

                    smp:
                        "1501876369477472439",

                    nethpot:
                        "1501876278536573108",

                    mace:
                        "1501876948975095852",

                    spearmace:
                        "1501877128155631646"
                };

                const cooldownRoles = {

                    crystal:
                        "1501882727702728734",

                    sword:
                        "1501883230259773551",

                    axe:
                        "1501883315223924846",

                    smp:
                        "1501882937153421332",

                    nethpot:
                        "1501883072654737408",

                    mace:
                        "1501882427046629566",

                    spearmace:
                        "1501883162912096326"
                };

                const gamemode =
                    interaction.values[0];

                const roleId =
                    roles[gamemode];

                const cooldownRole =
                    cooldownRoles[gamemode];

                const existingProfile =
                    await Profile.findOne({

                        userId:
                            interaction.user.id
                    });

                if (!existingProfile) {

                    return interaction.reply({

                        content:
                            "❌ Register your profile first.",

                        ephemeral: true
                    });
                }

                if (
                    interaction.member.roles.cache.has(
                        cooldownRole
                    )
                ) {

                    return interaction.reply({

                        content:
`❌ You already have cooldown-${gamemode}.

Wait 5 days before requesting another ${gamemode} test.`,

                        ephemeral: true
                    });
                }

                if (
                    interaction.member.roles.cache.has(
                        roleId
                    )
                ) {

                    return interaction.reply({

                        content:
                            "❌ You already have this waitlist role.",

                        ephemeral: true
                    });
                }

                await interaction.member.roles.add(
                    roleId
                );

                const embed =
                    new EmbedBuilder()

                        .setColor("#57F287")

                        .setTitle(
                            "✅ Waitlist Role Added"
                        )

                        .setDescription(
`IGN: **${existingProfile.ign}**

You received the **${gamemode}** waitlist role.`
                        )

                        .setFooter({

                            text:
                                "MCTiers System"
                        });

                return interaction.reply({

                    embeds: [embed],

                    ephemeral: true
                });
            }
        }

        // =========================
        // REGISTER MODAL
        // =========================

        if (
            interaction.isModalSubmit()
        ) {

            if (
                interaction.customId.startsWith(
                    "register_modal_"
                )
            ) {

                const type =
                    interaction.customId.split(
                        "_"
                    )[2];

                const ign =
                    interaction.fields.getTextInputValue(
                        "ign"
                    );

                const skin =
                    interaction.fields.getTextInputValue(
                        "skin"
                    );

                await Profile.findOneAndUpdate(

                    {

                        userId:
                            interaction.user.id
                    },

                    {

                        ign,
                        type,
                        skin
                    },

                    {

                        upsert: true,
                        new: true
                    }
                );

                const embed =
                    new EmbedBuilder()

                        .setColor("#57F287")

                        .setTitle(
                            "✅ Profile Registered"
                        )

                        .setDescription(
`Username: **${ign}**
Account Type: **${type}**

✅ Registration completed successfully.

Now select your waitlist role from the dropdown menu below.`
                        )

                        .setFooter({

                            text:
                                "MCTiers System"
                        });

                return interaction.reply({

                    embeds: [embed],

                    ephemeral: true
                });
            }
        }
    }
};
