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
    StringSelectMenuBuilder,
    Events
} = require("discord.js");

const TOKEN = "MTUwMTIxMTM1MDQ2NDk5MTM2Mw.GeqaLU.QFIcKcPRgvIoz68qsW4ddarEm6VoPPmx93Zmio";
const CLIENT_ID = "1501211350464991363";

const client = new Client({
    intents: [GatewayIntentBits.Guilds]
});

client.once("ready", async () => {

    console.log(`${client.user.tag} is online.`);

    const commands = [
        new SlashCommandBuilder()
            .setName("panel")
            .setDescription("Send testing panel")
            .toJSON()
    ];

    const rest = new REST({ version: "10" }).setToken(TOKEN);

    try {

        await rest.put(
            Routes.applicationCommands(CLIENT_ID),
            { body: commands }
        );

        console.log("✅ Slash commands registered.");

    } catch (err) {
        console.log(err);
    }

});

client.on(Events.InteractionCreate, async interaction => {

    if (!interaction.isChatInputCommand()) return;

    if (interaction.commandName === "panel") {

        const embed = new EmbedBuilder()
            .setColor("Blue")
            .setTitle("📋 PrimeTiers Testing Network")
            .setDescription(
`Welcome to the testing network.

✅ Register profile
✅ Select gamemode
✅ Wait for tester to open queue`
            );

        const row1 = new ActionRowBuilder()
            .addComponents(
                new ButtonBuilder()
                    .setCustomId("register")
                    .setLabel("Register Profile")
                    .setStyle(ButtonStyle.Success)
            );

        const row2 = new ActionRowBuilder()
            .addComponents(
                new StringSelectMenuBuilder()
                    .setCustomId("gamemode_select")
                    .setPlaceholder("Select Gamemode")
                    .addOptions([
                        {
                            label: "Sword",
                            value: "sword"
                        },

                        {
                            label: "Axe",
                            value: "axe"
                        },

                        {
                            label: "Crystal",
                            value: "crystal"
                        },

                        {
                            label: "NetheritePot",
                            value: "nethpot"
                        },

                        {
                            label: "Mace",
                            value: "mace"
                        }
                    ])
            );

        await interaction.reply({
            embeds: [embed],
            components: [row1, row2]
        });

    }

});

client.login(TOKEN);
