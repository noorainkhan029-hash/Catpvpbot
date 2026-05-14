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
client.prefixCommands = new Collection();

/* ================= MONGODB ================= */

mongoose.connect(process.env.MONGO_URI)
.then(() => console.log("MongoDB Connected"))
.catch(console.error);

/* ================= FILE LOADER ================= */

function getAllFiles(dir) {

    let results = [];

    const files = fs.readdirSync(dir);

    for (const file of files) {

        const fullPath = `${dir}/${file}`;

        const stat = fs.statSync(fullPath);

        if (stat.isDirectory()) {

            results =
                results.concat(
                    getAllFiles(fullPath)
                );

        } else if (file.endsWith(".js")) {

            results.push(fullPath);
        }
    }

    return results;
}

/* ================= COMMANDS ================= */

const commandFiles =
    getAllFiles("./src/commands");

for (const file of commandFiles) {

    const command = require(file);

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
    getAllFiles("./src/events");

for (const file of eventFiles) {

    const event = require(file);

    client.on(
        event.name,
        (...args) => event.execute(...args)
    );
}

/* ================= SLASH COMMANDS ================= */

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

        if (
            interaction.replied ||
            interaction.deferred
        ) {

            interaction.followUp({
                content: "Error.",
                ephemeral: true
            });

        } else {

            interaction.reply({
                content: "Error.",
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
        args.shift()
            .toLowerCase();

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
