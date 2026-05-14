require("dotenv").config();

const fs = require("fs");
const mongoose = require("mongoose");

const {
    Client,
    GatewayIntentBits,
    Collection
} = require("discord.js");

const client = new Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.GuildMembers,
        GatewayIntentBits.MessageContent
    ]
});

client.commands = new Collection();

mongoose
    .connect(process.env.MONGO_URI)
    .then(() => {
        console.log("MongoDB Connected");
    })
    .catch(err => console.log(err));

/* ================= COMMANDS ================= */

const commandFiles =
    fs.readdirSync("./src/commands")
    .filter(file => file.endsWith(".js"));

for (const file of commandFiles) {

    const command =
        require(`./commands/${file}`);

    client.commands.set(
        command.data.name,
        command
    );
}

/* ================= EVENTS ================= */

const eventFiles =
    fs.readdirSync("./src/events")
    .filter(file => file.endsWith(".js"));

for (const file of eventFiles) {

    const event =
        require(`./events/${file}`);

    if (event.once) {

        client.once(
            event.name,
            (...args) =>
                event.execute(...args)
        );

    } else {

        client.on(
            event.name,
            (...args) =>
                event.execute(...args)
        );
    }
}

/* ================= SLASH COMMAND HANDLER ================= */

client.on("interactionCreate", async interaction => {

    if (!interaction.isChatInputCommand())
        return;

    const command =
        client.commands.get(
            interaction.commandName
        );

    if (!command) return;

    try {

        await command.execute(interaction);

    } catch (err) {

        console.log(err);

        if (interaction.replied ||
            interaction.deferred) {

            interaction.followUp({
                content:
                    "Command error.",
                ephemeral: true
            });

        } else {

            interaction.reply({
                content:
                    "Command error.",
                ephemeral: true
            });
        }
    }
});

/* ================= READY ================= */

client.once("ready", () => {

    console.log(
        `${client.user.tag} is online!`
    );
});

/* ================= LOGIN ================= */

client.login(process.env.TOKEN);
