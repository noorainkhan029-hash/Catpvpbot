const {
    SlashCommandBuilder,
    EmbedBuilder,
    ActionRowBuilder,
    ButtonBuilder,
    ButtonStyle
} = require("discord.js");

module.exports = {

    data: new SlashCommandBuilder()

        .setName("openqueue")

        .setDescription("Open a gamemode queue")

        .addStringOption(option =>

            option

                .setName("gamemode")

                .setDescription("Select gamemode")

                .setRequired(true)

                .addChoices(

                    {
                        name: "Crystal",
                        value: "crystal"
                    },

                    {
                        name: "Sword",
                        value: "sword"
                    },

                    {
                        name: "Axe",
                        value: "axe"
                    },

                    {
                        name: "SMP",
                        value: "smp"
                    },

                    {
                        name: "Nethpot",
                        value: "nethpot"
                    },

                    {
                        name: "Mace",
                        value: "mace"
                    },

                    {
                        name: "Spear & Mace",
                        value: "spearmace"
                    }
                )
        ),

    // IMPORTANT
    async run(interaction) {

        try {

            // =========================
            // TESTER ROLE CHECK
            // =========================

            const testerRole =
                "1501510241928609863";

            if (
                !interaction.member.roles.cache.has(
                    testerRole
                )
            ) {

                return interaction.reply({

                    content:
                        "❌ Only testers can use this command.",

                    ephemeral: true
                });
            }

            // =========================
            // GAMEMODES
            // =========================

            const gamemodes = {

                crystal: {

                    role:
                        "1501872130953052331",

                    cooldown:
                        "1501882727702728734",

                    channel:
                        "1501875818224423093"
                },

                sword: {

                    role:
                        "1501876660272631889",

                    cooldown:
                        "1501883230259773551",

                    channel:
                        "1501876088605773934"
                },

                axe: {

                    role:
                        "1501876832440422564",

                    cooldown:
                        "1501883315223924846",

                    channel:
                        "1501875962655146014"
                },

                smp: {

                    role:
                        "1501876369477472439",

                    cooldown:
                        "1501882937153421332",

                    channel:
                        "1501876179043483648"
                },

                nethpot: {

                    role:
                        "1501876278536573108",

                    cooldown:
                        "1501883072654737408",

                    channel:
                        "1501875903846682634"
                },

                mace: {

                    role:
                        "1501876948975095852",

                    cooldown:
                        "1501882427046629566",

                    channel:
                        "1501876037443911800"
                },

                spearmace: {

                    role:
                        "1501877128155631646",

                    cooldown:
                        "1501883162912096326",

                    channel:
                        "1501878748285239346"
                }
            };

            // =========================
            // SELECTED GAMEMODE
            // =========================

            const gamemode =
                interaction.options.getString(
                    "gamemode"
                );

            const config =
                gamemodes[gamemode];

            if (!config) {

                return interaction.reply({

                    content:
                        "❌ Invalid gamemode.",

                    ephemeral: true
                });
            }

            // =========================
            // GET CHANNEL
            // =========================

            const channel =
                interaction.guild.channels.cache.get(
                    config.channel
                );

            if (!channel) {

                return interaction.reply({

                    content:
                        "❌ Queue channel not found.",

                    ephemeral: true
                });
            }

            // =========================
            // EMBED
            // =========================

            const embed =
                new EmbedBuilder()

                    .setColor("#57F287")

                    .setTitle(
                        `📋 ${gamemode.toUpperCase()} Queue`
                    )

                    .setDescription(
`The queue is now open and updates in real-time.

📋 Queue
No users in queue.

🧑‍💻 Active Tester
${interaction.user}

🕒 Last Refresh
<t:${Math.floor(Date.now() / 1000)}:R>`
                    )

                    .setFooter({

                        text:
                            "MCTiers Queue System"
                    })

                    .setTimestamp();

            // =========================
            // BUTTONS
            // =========================

            const row =
                new ActionRowBuilder()

                    .addComponents(

                        new ButtonBuilder()

                            .setCustomId(
                                "join_queue"
                            )

                            .setLabel(
                                "Join"
                            )

                            .setStyle(
                                ButtonStyle.Success
                            ),

                        new ButtonBuilder()

                            .setCustomId(
                                "leave_queue"
                            )

                            .setLabel(
                                "Leave"
                            )

                            .setStyle(
                                ButtonStyle.Secondary
                            ),

                        new ButtonBuilder()

                            .setCustomId(
                                "next_queue"
                            )

                            .setLabel(
                                "Next"
                            )

                            .setStyle(
                                ButtonStyle.Primary
                            ),

                        new ButtonBuilder()

                            .setCustomId(
                                "close_queue"
                            )

                            .setLabel(
                                "Close"
                            )

                            .setStyle(
                                ButtonStyle.Danger
                            )
                    );

            // =========================
            // SEND PANEL
            // =========================

            await channel.send({

                embeds: [embed],

                components: [row]
            });

            return interaction.reply({

                content:
`✅ ${gamemode} queue opened successfully.`,

                ephemeral: true
            });

        } catch (err) {

            console.log(err);

            return interaction.reply({

                content:
                    "❌ Queue crashed. Check Railway logs.",

                ephemeral: true
            });
        }
    }
};
