require("dotenv").config();

const fs = require("fs");
const path = require("path");

const {
  Client,
  GatewayIntentBits,
  Collection
} = require("discord.js");

const mongoose = require("mongoose");

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
    GatewayIntentBits.GuildMembers
  ]
});

client.commands = new Collection();

function loadCommands(dir) {
  const files = fs.readdirSync(dir);

  for (const file of files) {
    const filePath = path.join(dir, file);

    if (fs.statSync(filePath).isDirectory()) {
      loadCommands(filePath);
    } else if (file.endsWith(".js")) {

      const command = require(filePath);

      if (command.name) {
        client.commands.set(command.name, command);
        console.log(`Loaded command: ${command.name}`);
      }
    }
  }
}

loadCommands(path.join(__dirname, "commands"));

// LOAD EVENTS
const eventsPath = path.join(__dirname, "events", "client");

if (fs.existsSync(eventsPath)) {
  const eventFiles = fs.readdirSync(eventsPath).filter(file => file.endsWith(".js"));

  for (const file of eventFiles) {
    const event = require(path.join(eventsPath, file));

    if (event.name && typeof event.execute === "function") {
      client.on(event.name, (...args) => event.execute(...args, client));
      console.log(`Loaded event: ${event.name}`);
    }
  }
}

client.once("ready", () => {
  console.log(`${client.user.tag} is online!`);
});

client.on("messageCreate", async (message) => {

  if (message.author.bot) return;

  if (!message.content.startsWith("!")) return;

  const args = message.content
    .slice(1)
    .trim()
    .split(/ +/);

  const cmd = args.shift().toLowerCase();

  const command = client.commands.get(cmd);

  if (!command) return;

  try {
    await command.execute(message, args, client);
  } catch (err) {
    console.log(err);

    message.reply("Command Error.");
  }
});

mongoose.connect(process.env.MONGO_URI)
.then(() => {
  console.log("MongoDB Connected");
})
.catch(console.error);

client.login(process.env.TOKEN);
