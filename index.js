const {
    Client,
    GatewayIntentBits,
    EmbedBuilder,
    ActionRowBuilder,
    ButtonBuilder,
    ButtonStyle,
    SlashCommandBuilder,
    REST,
    Routes,
    PermissionsBitField,
    ChannelType
} = require("discord.js");

process.on("unhandledRejection", console.error);
process.on("uncaughtException", console.error);

const TOKEN = process.env.TOKEN || "MTUwMTIxMTM1MDQ2NDk5MTM2Mw.Gb75Mh.RZnipt5aISPqmfoV7xRguLd6Jmtd-Sj8jbopME";
const CLIENT_ID = process.env.CLIENT_ID || "1501211350464991363";
const GUILD_ID = process.env.GUILD_ID || "1496021582617776128";

const REQUEST_CHANNEL_ID = "1501860819611422801";

const client = new Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.MessageContent
    ]
});

const queue = [];

const commands = [
    new SlashCommandBuilder()
        .setName("panel")
        .setDescription("Send the tier test panel"),

    new SlashCommandBuilder()
        .setName("queue")
        .setDescription("Show current queue"),

    new SlashCommandBuilder()
        .setName("close")
        .setDescription("Close the current ticket"),

    new SlashCommandBuilder()
        .setName("result")
        .setDescription("Set test result")
        .addUserOption(option =>
            option.setName("user")
                .setDescription("User")
                .setRequired(true))
        .addStringOption(option =>
            option.setName("status")
                .setDescription("pass or fail")
                .setRequired(true)
                .addChoices(
                    { name: "pass", value: "pass" },
                    { name: "fail", value: "fail" }
                ))
].map(cmd => cmd.toJSON());

const rest = new REST({ version: "10" }).setToken(TOKEN);

(async () => {
    try {
        console.log("Registering slash commands...");

        await rest.put(
            Routes.applicationGuildCommands(CLIENT_ID, GUILD_ID),
            { body: commands }
        );

        console.log("Slash commands registered.");
    } catch (err) {
        console.error(err);
    }
})();

client.once("ready", async () => {
    console.log(`${client.user.tag} is online!`);

    const channel = await client.channels.fetch(REQUEST_CHANNEL_ID);

    if (!channel) return console.log("Request channel not found");

    const embed = new EmbedBuilder()
        .setTitle("⚔️ Tier Test Registration")
        .setDescription("Click the button below to register for a test.")
        .setColor("Blue")
        .setImage("https://i.ibb.co/kVbpSr2f/queue.png");

    const row = new ActionRowBuilder().addComponents(
        new ButtonBuilder()
            .setCustomId("register_test")
            .setLabel("Register")
            .setStyle(ButtonStyle.Primary)
    );

    await channel.send({
        embeds: [embed],
        components: [row]
    });

    console.log("Register panel sent automatically");
});

client.on("interactionCreate", async interaction => {

    if (interaction.isChatInputCommand()) {

        if (interaction.commandName === "panel") {

            const embed = new EmbedBuilder()
                .setTitle("⚔️ Tier Test Registration")
                .setDescription("Click the button below to register for a test.")
                .setColor("Blue")
                .setImage("https://i.ibb.co/kVbpSr2f/queue.png");

            const row = new ActionRowBuilder().addComponents(
                new ButtonBuilder()
                    .setCustomId("register_test")
                    .setLabel("Register")
                    .setStyle(ButtonStyle.Primary)
            );

            await interaction.channel.send({
                embeds: [embed],
                components: [row]
            });

            await interaction.reply({
                content: "Panel sent!",
                ephemeral: true
            });
        }

        if (interaction.commandName === "queue") {

            if (queue.length === 0) {
                return interaction.reply("Queue is empty.");
            }

            const list = queue.map((u, i) =>
                `${i + 1}. <@${u.id}>`
            ).join("\n");

            const embed = new EmbedBuilder()
                .setTitle("📋 Current Queue")
                .setDescription(list)
                .setColor("Green");

            await interaction.reply({
                embeds: [embed]
            });
        }

        if (interaction.commandName === "close") {

            await interaction.reply("Closing channel...");

            setTimeout(() => {
                interaction.channel.delete().catch(console.error);
            }, 3000);
        }

        if (interaction.commandName === "result") {

            const user = interaction.options.getUser("user");
            const status = interaction.options.getString("status");

            const embed = new EmbedBuilder()
                .setTitle("📝 Test Result")
                .setDescription(`${user} has **${status.toUpperCase()}ED** the test.`)
                .setColor(status === "pass" ? "Green" : "Red");

            await interaction.reply({
                embeds: [embed]
            });
        }
    }

    if (interaction.isButton()) {

        if (interaction.customId === "register_test") {

            if (queue.find(u => u.id === interaction.user.id)) {
                return interaction.reply({
                    content: "You are already in queue.",
                    ephemeral: true
                });
            }

            queue.push(interaction.user);

            const channel = await interaction.guild.channels.create({
                name: `test-${interaction.user.username}`,
                type: ChannelType.GuildText,
                permissionOverwrites: [
                    {
                        id: interaction.guild.id,
                        deny: [PermissionsBitField.Flags.ViewChannel]
                    },
                    {
                        id: interaction.user.id,
                        allow: [
                            PermissionsBitField.Flags.ViewChannel,
                            PermissionsBitField.Flags.SendMessages
                        ]
                    }
                ]
            });

            const embed = new EmbedBuilder()
                .setTitle("🎮 Tier Test Ticket")
                .setDescription(`Welcome ${interaction.user}\nStaff will test you soon.`)
                .setColor("Blue");

            const row = new ActionRowBuilder().addComponents(
                new ButtonBuilder()
                    .setCustomId("close_ticket")
                    .setLabel("Close Ticket")
                    .setStyle(ButtonStyle.Danger)
            );

            await channel.send({
                content: `${interaction.user}`,
                embeds: [embed],
                components: [row]
            });

            await interaction.reply({
                content: `You have been added to queue.\nTicket: ${channel}`,
                ephemeral: true
            });
        }

        if (interaction.customId === "close_ticket") {

            await interaction.reply("Closing ticket...");

            setTimeout(() => {
                interaction.channel.delete().catch(console.error);
            }, 3000);
        }
    }
});

client.login(TOKEN);
