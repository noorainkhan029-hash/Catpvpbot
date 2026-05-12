
require("dotenv").config();

const { 
  Client, 
  Collection, 
  GatewayIntentBits 
} = require("discord.js");

const mongoose = require("mongoose");

const eventHandler = require("./handlers/eventHandler");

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
.then(() => {
  console.log("✅ MongoDB Connected");
})
.catch((err) => {
  console.log(err);
});

eventHandler(client);

client.login(process.env.TOKEN);
