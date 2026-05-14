const {
  Client,
  GatewayIntentBits,
  Collection
} = require("discord.js");

const fs = require("fs");
const mongoose = require("mongoose");
require("dotenv").config();

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.GuildMembers,
    GatewayIntentBits.MessageContent
  ]
});

client.commands = new Collection();

mongoose.connect(process.env.MONGO_URI)
.then(() => console.log("MongoDB Connected"));

// COMMANDS
const commandFiles = fs
.readdirSync("./src/commands/setup")
.filter(file => file.endsWith(".js"));

for (const file of commandFiles) {

  const command = require(`./commands/setup/${file}`);

  client.commands.set(command.data.name, command);
}

// EVENTS
const eventFiles = fs
.readdirSync("./src/events/client")
.filter(file => file.endsWith(".js"));

for (const file of eventFiles) {

  const event = require(`./events/client/${file}`);

  client.on(event.name, (...args) =>
    event.execute(...args, client)
  );
}

client.login(process.env.TOKEN);
