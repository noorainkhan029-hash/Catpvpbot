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

/* ================= COLLECTIONS ================= */

client.commands = new Collection();
client.prefixCommands = new Collection();

/* ================= MONGODB ================= */

mongoose.connect(process.env.MONGO_URI)
.then(() => {
    console.log("MongoDB Connected");
})
.catch(err => console.log(err));

/* ================= SLASH COMMANDS ================= */

const commandFiles =
    fs.readdirSync("./src/commands")
    .filter(file => file.endsWith(".js"));

for (const file of commandFiles) {

    const command =
        require(`./commands/${file}`);

    if (command.data) {

        client.commands.set(
            command.data.name,
            command
        );
    }

    if (command.name) {

        client.prefixCommands.set(
            command.name,
            command
        );
    }
}

/* ================= EVENTS ================= */

const eventFiles =
    fs.readdirSync("./src/events")
    .filter(file => file.endsWith(".js"));

for (const file of eventFiles) {

    const event =
        require(`./events/${file}`);

    client.on(
        event.name,
        (...args) =>
            event.execute(...args)
    );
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
                content: "Command error.",
                ephemeral: true
            });

        } else {

            interaction.reply({
                content: "Command error.",
                ephemeral: true
            });
        }
    }
});

/* ================= PREFIX COMMANDS ================= */

client.on("messageCreate", async message => {

    if (message.author.bot) return;

    const prefix = "!";

    if (!message.content.startsWith(prefix))
        return;

    const args =
        message.content
            .slice(prefix.length)
            .trim()
            .split(/ +/);

    const cmd =
        args.shift().toLowerCase();

    const command =
        client.prefixCommands.get(cmd);

    if (!command) return;

    try {

        await command.execute(message, args);

    } catch (err) {

        console.log(err);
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
