const {
    Client,
    GatewayIntentBits,
    SlashCommandBuilder,
    Routes,
    REST,
    EmbedBuilder,
    ActionRowBuilder,
    ButtonBuilder,
    ButtonStyle,
    Events
} = require("discord.js");

const TOKEN = "MTUwMTIxMTM1MDQ2NDk5MTM2Mw.Gb75Mh.RZnipt5aISPqmfoV7xRguLd6Jmtd-Sj8jbopME";
const CLIENT_ID = "1501211350464991363";

const TESTER_ROLE_ID = "1501510241928609863";

const client = new Client({
    intents: [GatewayIntentBits.Guilds]
});

let queue = [];
let queueOpen = false;
let activeTester = "None";

function createQueueEmbed() {

    const queueList =
        queue.length > 0
            ? queue.map((u, i) => `${i + 1}. <@${u}>`).join("\n")
            : "No players yet.";

    return new EmbedBuilder()
        .setColor("Green")
        .setTitle("✅ Sword Tester Available!")
        .setDescription("The queue is now open and updates in real-time.")
        .addFields(
            {
                name: "📋 Queue",
                value: queueList
            },
            {
                name: "🧑‍💻 Active Tester",
                value: activeTester
            },
            {
                name: "🕒 Last Refresh",
                value: `<t:${Math.floor(Date.now() / 1000)}:T>`
            }
        )
        .setFooter({
            text: `PrimeTiers Queue | ${queue.length} Players`
        });
}

function createButtons() {

    return new ActionRowBuilder().addComponents(
        new ButtonBuilder()
            .setCustomId("join_queue")
            .setLabel("Join")
            .setStyle(ButtonStyle.Success),

        new ButtonBuilder()
            .setCustomId("leave_queue")
            .setLabel("Leave")
            .setStyle(ButtonStyle.Secondary),

        new ButtonBuilder()
            .setCustomId("next_queue")
            .setLabel("Next")
            .setStyle(ButtonStyle.Primary),

        new ButtonBuilder()
            .setCustomId("close_queue")
            .setLabel("Close")
            .setStyle(ButtonStyle.Danger)
    );
}

client.once("ready", async () => {

    console.log(`${client.user.tag} online`);

    const commands = [
        new SlashCommandBuilder()
            .setName("ping")
            .setDescription("Ping command"),

        new SlashCommandBuilder()
            .setName("queuepanel")
            .setDescription("Open queue panel")
    ].map(cmd => cmd.toJSON());

    const rest = new REST({ version: "10" }).setToken(TOKEN);

    try {

        const guilds = await client.guilds.fetch();

        for (const guild of guilds.values()) {

            await rest.put(
                Routes.applicationGuildCommands(CLIENT_ID, guild.id),
                { body: commands }
            );
        }

        console.log("✅ Commands registered");

    } catch (err) {
        console.log(err);
    }
});

client.on(Events.InteractionCreate, async interaction => {

    // SLASH COMMANDS
    if (interaction.isChatInputCommand()) {

        // PING
        if (interaction.commandName === "ping") {

            return interaction.reply("🏓 Pong!");
        }

        // QUEUE PANEL
        if (interaction.commandName === "queuepanel") {

            if (!interaction.member.roles.cache.has(TESTER_ROLE_ID)) {
                return interaction.reply({
                    content: "❌ Only testers can open queue.",
                    ephemeral: true
                });
            }

            queue = [];
            queueOpen = true;
            activeTester = `<@${interaction.user.id}>`;

            await interaction.channel.send({
                embeds: [createQueueEmbed()],
                components: [createButtons()]
            });

            return interaction.reply({
                content: "✅ Queue created",
                ephemeral: true
            });
        }
    }

    // BUTTONS
    if (interaction.isButton()) {

        // JOIN QUEUE
        if (interaction.customId === "join_queue") {

            if (!queueOpen) {
                return interaction.reply({
                    content: "❌ Queue closed.",
                    ephemeral: true
                });
            }

            // TESTER CANNOT JOIN
            if (interaction.member.roles.cache.has(TESTER_ROLE_ID)) {
                return interaction.reply({
                    content: "❌ Testers cannot join queue.",
                    ephemeral: true
                });
            }

            if (queue.includes(interaction.user.id)) {
                return interaction.reply({
                    content: "❌ Already in queue.",
                    ephemeral: true
                });
            }

            queue.push(interaction.user.id);

            await interaction.message.edit({
                embeds: [createQueueEmbed()],
                components: [createButtons()]
            });

            return interaction.reply({
                content: "✅ Joined queue",
                ephemeral: true
            });
        }

        // LEAVE QUEUE
        if (interaction.customId === "leave_queue") {

            if (!queue.includes(interaction.user.id)) {
                return interaction.reply({
                    content: "❌ You are not in queue.",
                    ephemeral: true
                });
            }

            queue = queue.filter(id => id !== interaction.user.id);

            await interaction.message.edit({
                embeds: [createQueueEmbed()],
                components: [createButtons()]
            });

            return interaction.reply({
                content: "✅ Left queue",
                ephemeral: true
            });
        }

        // NEXT PLAYER
        if (interaction.customId === "next_queue") {

            if (!interaction.member.roles.cache.has(TESTER_ROLE_ID)) {
                return interaction.reply({
                    content: "❌ Only testers can use this.",
                    ephemeral: true
                });
            }

            if (queue.length === 0) {
                return interaction.reply({
                    content: "❌ Queue empty",
                    ephemeral: true
                });
            }

            const nextPlayer = queue.shift();

            await interaction.message.edit({
                embeds: [createQueueEmbed()],
                components: [createButtons()]
            });

            return interaction.reply({
                content: `✅ Next player: <@${nextPlayer}>`,
                ephemeral: false
            });
        }

        // CLOSE QUEUE
        if (interaction.customId === "close_queue") {

            if (!interaction.member.roles.cache.has(TESTER_ROLE_ID)) {
                return interaction.reply({
                    content: "❌ Only testers can close queue.",
                    ephemeral: true
                });
            }

            queueOpen = false;
            queue = [];
            activeTester = "None";

            const closedEmbed = new EmbedBuilder()
                .setColor("Red")
                .setTitle("🔒 Mace Queue Closed")
                .setDescription(
`This testing session has ended. You will be notified here when a new queue opens.

📋 **Reason**
Queue manually ended by command

⏰ **Session Ended**
<t:${Math.floor(Date.now() / 1000)}:F>

*Thank you for testing!*`
                );

            await interaction.message.edit({
                embeds: [closedEmbed],
                components: []
            });

            return interaction.reply({
                content: "🔒 Queue closed",
                ephemeral: true
            });
        }
    }
});

client.login(TOKEN);
