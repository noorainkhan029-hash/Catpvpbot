const {
    ChannelType,
    PermissionsBitField,
    ActionRowBuilder,
    ButtonBuilder,
    ButtonStyle,
    StringSelectMenuBuilder,
    EmbedBuilder
} = require("discord.js");

const TESTER_ROLE_ID = "1501510241928609863";
const TEST_CATEGORY_ID = "1502168943585132605";

const queues = {};

module.exports = {
    name: "interactionCreate",

    async execute(interaction) {

        // =========================
        // SLASH COMMAND
        // =========================
        if (interaction.isChatInputCommand()) {

            if (interaction.commandName === "openqueue") {

                const gamemode =
                    interaction.options.getString("gamemode");

                queues[gamemode] = {
                    players: [],
                    tester: interaction.user.id
                };

                const embed = createQueueEmbed(
                    gamemode
                );

                const buttons =
                    createQueueButtons(gamemode);

                await interaction.reply({
                    content:
                        `✅ Opened ${gamemode} queue.`,
                    ephemeral: true
                });

                const msg =
                    await interaction.channel.send({
                        content:
                            `@here ${gamemode} queue is now open.`,
                        embeds: [embed],
                        components: [buttons]
                    });

                queues[gamemode].messageId =
                    msg.id;

                queues[gamemode].channelId =
                    interaction.channel.id;
            }
        }

        // =========================
        // BUTTONS
        // =========================
        if (interaction.isButton()) {

            const [
                action,
                gamemode
            ] =
                interaction.customId.split("_");

            const queue =
                queues[gamemode];

            if (!queue) {
                return interaction.reply({
                    content:
                        "❌ Queue not found.",
                    ephemeral: true
                });
            }

            // =========================
            // JOIN
            // =========================
            if (action === "join") {

                await interaction.deferReply({
                    ephemeral: true
                });

                if (
                    queue.players.includes(
                        interaction.user.id
                    )
                ) {
                    return interaction.editReply({
                        content:
                            "❌ Already in queue."
                    });
                }

                queue.players.push(
                    interaction.user.id
                );

                await updateQueueMessage(
                    interaction,
                    gamemode
                );

                return interaction.editReply({
                    content:
                        "✅ Joined queue."
                });
            }

            // =========================
            // LEAVE
            // =========================
            if (action === "leave") {

                await interaction.deferReply({
                    ephemeral: true
                });

                queue.players =
                    queue.players.filter(
                        x =>
                            x !==
                            interaction.user.id
                    );

                await updateQueueMessage(
                    interaction,
                    gamemode
                );

                return interaction.editReply({
                    content:
                        "✅ Left queue."
                });
            }

            // =========================
            // TESTER ONLY
            // =========================
            if (
                action === "next" ||
                action === "close"
            ) {

                if (
                    !interaction.member.roles.cache.has(
                        TESTER_ROLE_ID
                    )
                ) {
                    return interaction.reply({
                        content:
                            "❌ Tester only.",
                        ephemeral: true
                    });
                }
            }

            // =========================
            // NEXT
            // =========================
            if (action === "next") {

                await interaction.deferReply({
                    ephemeral: true
                });

                const nextPlayer =
                    queue.players.shift();

                if (!nextPlayer) {
                    return interaction.editReply({
                        content:
                            "❌ No players in queue."
                    });
                }

                const testChannel =
                    await interaction.guild.channels.create({
                        name:
                            `test-${nextPlayer}`,
                        type:
                            ChannelType.GuildText,
                        parent:
                            TEST_CATEGORY_ID,

                        permissionOverwrites: [
                            {
                                id:
                                    interaction.guild.id,

                                deny: [
                                    PermissionsBitField.Flags.ViewChannel
                                ]
                            },

                            {
                                id:
                                    nextPlayer,

                                allow: [
                                    PermissionsBitField.Flags.ViewChannel,
                                    PermissionsBitField.Flags.SendMessages
                                ]
                            },

                            {
                                id:
                                    interaction.user.id,

                                allow: [
                                    PermissionsBitField.Flags.ViewChannel,
                                    PermissionsBitField.Flags.SendMessages
                                ]
                            }
                        ]
                    });

                const resultMenu =
                    new ActionRowBuilder()
                        .addComponents(
                            new StringSelectMenuBuilder()
                                .setCustomId(
                                    "result_select"
                                )

                                .setPlaceholder(
                                    "Select Result"
                                )

                                .addOptions([
                                    {
                                        label:
                                            "HT",

                                        value:
                                            "HT"
                                    },

                                    {
                                        label:
                                            "LT",

                                        value:
                                            "LT"
                                    }
                                ])
                        );

                await testChannel.send({
                    content:
                        `✅ Test started for <@${nextPlayer}>`,
                    components: [
                        resultMenu
                    ]
                });

                await updateQueueMessage(
                    interaction,
                    gamemode
                );

                return interaction.editReply({
                    content:
                        "✅ Next player called."
                });
            }

            // =========================
            // CLOSE
            // =========================
            if (action === "close") {

                await interaction.deferReply({
                    ephemeral: true
                });

                delete queues[gamemode];

                await interaction.message.edit({
                    content:
                        "🔒 Queue closed.",

                    embeds: [],

                    components: []
                });

                return interaction.editReply({
                    content:
                        "✅ Queue closed."
                });
            }
        }

        // =========================
        // RESULT DROPDOWN
        // =========================
        if (
            interaction.isStringSelectMenu()
        ) {

            if (
                interaction.customId ===
                "result_select"
            ) {

                if (
                    !interaction.member.roles.cache.has(
                        TESTER_ROLE_ID
                    )
                ) {
                    return interaction.reply({
                        content:
                            "❌ Tester only.",

                        ephemeral: true
                    });
                }

                const result =
                    interaction.values[0];

                await interaction.reply({
                    content:
                        `✅ Result set to ${result}`
                });
            }
        }
    }
};

// =========================
// EMBED
// =========================
function createQueueEmbed(
    gamemode
) {

    const queue =
        queues[gamemode];

    const players =
        queue.players.length
            ? queue.players
                  .map(
                      (x, i) =>
                          `${i + 1}. <@${x}>`
                  )
                  .join("\n")
            : "No players in queue.";

    return new EmbedBuilder()

        .setColor("Green")

        .setTitle(
            `✅ ${gamemode} Tester Available!`
        )

        .setDescription(
            `The queue is now open and updates in real-time.\n\n` +

            `📋 **Queue**\n${players}\n\n` +

            `🧑‍💻 **Active Tester**\n<@${queue.tester}>\n\n` +

            `🕒 **Last Refresh**\n<t:${Math.floor(Date.now()/1000)}:T>`
        );
}

// =========================
// BUTTONS
// =========================
function createQueueButtons(
    gamemode
) {

    return new ActionRowBuilder()

        .addComponents(

            new ButtonBuilder()
                .setCustomId(
                    `join_${gamemode}`
                )
                .setLabel("Join")
                .setStyle(
                    ButtonStyle.Success
                ),

            new ButtonBuilder()
                .setCustomId(
                    `leave_${gamemode}`
                )
                .setLabel("Leave")
                .setStyle(
                    ButtonStyle.Secondary
                ),

            new ButtonBuilder()
                .setCustomId(
                    `next_${gamemode}`
                )
                .setLabel("Next")
                .setStyle(
                    ButtonStyle.Primary
                ),

            new ButtonBuilder()
                .setCustomId(
                    `close_${gamemode}`
                )
                .setLabel("Close")
                .setStyle(
                    ButtonStyle.Danger
                )
        );
}

// =========================
// UPDATE QUEUE MESSAGE
// =========================
async function updateQueueMessage(
    interaction,
    gamemode
) {

    const queue =
        queues[gamemode];

    const channel =
        await interaction.client.channels.fetch(
            queue.channelId
        );

    const message =
        await channel.messages.fetch(
            queue.messageId
        );

    await message.edit({
        embeds: [
            createQueueEmbed(
                gamemode
            )
        ],

        components: [
            createQueueButtons(
                gamemode
            )
        ]
    });
}
