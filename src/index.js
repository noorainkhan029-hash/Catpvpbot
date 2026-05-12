require("dotenv").config();

const mongoose = require("mongoose");

const {
    Client,
    Collection,
    GatewayIntentBits,
    REST,
    Routes
} = require("discord.js");

const client = new Client({

    intents: [

        GatewayIntentBits.Guilds,

        GatewayIntentBits.GuildMessages,

        GatewayIntentBits.MessageContent
    ]
});

client.commands =
    new Collection();

// MongoDB
mongoose.connect(
    process.env.MONGO_URI
)

.then(() => {

    console.log(
        "✅ MongoDB Connected"
    );
})

.catch((err) => {

    console.log(err);
});

// Handlers
require("./handlers/commandHandler")(client);

require("./handlers/eventHandler")(client);

// Slash Command Register
const commands = [];

client.commands.forEach(command => {

    commands.push(
        command.data.toJSON()
    );
});

const rest =
    new REST({ version: "10" })
        .setToken(process.env.TOKEN);

(async () => {

    try {

        await rest.put(

            Routes.applicationGuildCommands(

                process.env.CLIENT_ID,

                process.env.GUILD_ID
            ),

            {
                body: commands
            }
        );

        console.log(
            "✅ Slash commands registered!"
        );

    } catch (error) {

        console.error(error);
    }
})();

// Login
client.login(
    process.env.TOKEN
);
