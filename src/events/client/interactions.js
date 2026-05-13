const {

    EmbedBuilder

} = require("discord.js");

const queues = {};

module.exports = {

    async execute(interaction) {

        // =========================
        // BUTTONS
        // =========================

        if (interaction.isButton()) {

            const [
                action,
                gamemode
            ] =
            interaction.customId.split("_");

            if (!queues[gamemode]) {
                queues[gamemode] = [];
            }

            const queue =
                queues[gamemode];

            // =====================
            // JOIN
            // =====================

            if (action === "join") {

                if (
                    queue.includes(
                        interaction.user.id
                    )
                ) {

                    return interaction.reply({

                        content:
                            "❌ You are already in queue.",

                        ephemeral: true
                    });
                }

                queue.push(
                    interaction.user.id
                );

                const embed =
                    EmbedBuilder
                    .from(
                        interaction.message.embeds[0]
                    )

                    .setFields(

                        {
                            name: "📋 Queue",

                            value:
                                queue
                                .map(
                                    (
                                        id,
                                        i
                                    ) =>
                                        `${i + 1}. <@${id}>`
                                )
                                .join("\n")
                        },

                        {
                            name:
                                "🧑‍💻 Active Tester",

                            value:
                                "None"
                        },

                        {
                            name:
                                "🕒 Last Refresh",

                            value:
                                `<t:${Math.floor(Date.now()/1000)}:T>`
                        }
                    );

                await interaction.update({

                    embeds: [embed]
                });
            }

            // =====================
            // LEAVE
            // =====================

            if (action === "leave") {

                const index =
                    queue.indexOf(
                        interaction.user.id
                    );

                if (index === -1) {

                    return interaction.reply({

                        content:
                            "❌ You are not in queue.",

                        ephemeral: true
                    });
                }

                queue.splice(index, 1);

                const embed =
                    EmbedBuilder
                    .from(
                        interaction.message.embeds[0]
                    )

                    .setFields(

                        {
                            name: "📋 Queue",

                            value:
                                queue.length
                                    ? queue
                                          .map(
                                              (
                                                  id,
                                                  i
                                              ) =>
                                                  `${i + 1}. <@${id}>`
                                          )
                                          .join(
                                              "\n"
                                          )
                                    : "No players in queue."
                        },

                        {
                            name:
                                "🧑‍💻 Active Tester",

                            value:
                                "None"
                        },

                        {
                            name:
                                "🕒 Last Refresh",

                            value:
                                `<t:${Math.floor(Date.now()/1000)}:T>`
                        }
                    );

                await interaction.update({

                    embeds: [embed]
                });
            }

            // =====================
            // NEXT
            // =====================

            if (action === "next") {

                return interaction.reply({

                    content:
                        "✅ Next system coming next 😈",

                    ephemeral: true
                });
            }

            // =====================
            // CLOSE
            // =====================

            if (action === "close") {

                return interaction.message.delete();
            }
        }
    }
};
