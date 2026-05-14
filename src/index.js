require("dotenv").config();

const fs = require("fs");
const path = require("path");
const mongoose = require("mongoose");

const {
  Client,
  GatewayIntentBits,
  Collection,
} = require("discord.js");

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.GuildMembers,
    GatewayIntentBits.MessageContent,
  ],
});

client.commands = new Collection();


// ===== LOAD COMMANDS =====

const commandsPath = path.join(__dirname, "commands");
const commandFolders = fs.readdirSync(commandsPath);

for (const folder of commandFolders) {

  const folderPath = path.join(commandsPath, folder);

  if (!fs.statSync(folderPath).isDirectory()) continue;

  const commandFiles = fs
    .readdirSync(folderPath)
    .filter(file => file.endsWith(".js"));

  for (const file of commandFiles) {

    const filePath = path.join(folderPath, file);

    const command = require(filePath);

    if (command.name) {
      client.commands.set(command.name, command);
      console.log(`Loaded command: ${command.name}`);
    }
  }
}


// ===== EVENTS =====

const eventsPath = path.join(__dirname, "events");

if (fs.existsSync(eventsPath)) {

  const eventFiles = fs
    .readdirSync(eventsPath)
    .filter(file => file.endsWith(".js"));

  for (const file of eventFiles) {

    const event = require(path.join(eventsPath, file));

    if (event.name && event.execute) {

      if (event.once) {
        client.once(event.name, (...args) =>
          event.execute(...args, client)
        );
      } else {
        client.on(event.name, (...args) =>
          event.execute(...args, client)
        );
      }
    }
  }
}


// ===== READY =====

client.once("ready", async () => {

  console.log(`${client.user.tag} is online!`);

});


// ===== MONGODB =====

mongoose.connect(process.env.MONGO_URI)
.then(() => console.log("MongoDB Connected"))
.catch(err => console.log(err));


// ===== LOGIN =====

client.login(process.env.TOKEN);
