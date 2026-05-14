const {
    Client,
    GatewayIntentBits,
    Collection
} = require("discord.js");

const mongoose = require("mongoose");
const fs = require("fs");

const client = new Client({
    intents: [Object.keys(GatewayIntentBits)]
});

client.commands = new Collection();

mongoose.connect(process.env.MONGO_URI)
.then(() => console.log("MongoDB Connected"));

const commandFiles =
fs.readdirSync("./src/commands");

for (const file of commandFiles) {

    const command =
    require(`./commands/${file}`);

    client.commands.set(
        command.data.name,
        command
    );
}

const eventFiles =
fs.readdirSync("./src/events");

for (const file of eventFiles) {

    const event =
    require(`./events/${file}`);

    client.on(
        event.name,
        (...args) => event.execute(...args)
    );
}

client.on("interactionCreate", async interaction => {

    if (!interaction.isChatInputCommand()) return;

    const command =
    client.commands.get(interaction.commandName);

    if (command)
        await command.execute(interaction);
});

client.login(process.env.TOKEN);
