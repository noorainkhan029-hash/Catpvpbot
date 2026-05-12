require("dotenv").config();

const { Client, Collection, GatewayIntentBits } = require("discord.js");

const client = new Client({
  intents: [GatewayIntentBits.Guilds]
});

client.commands = new Collection();

// Handlers
require("./handlers/commandHandler")(client);
require("./handlers/eventHandler")(client);

// Login
client.login(process.env.TOKEN);
