const fs = require("fs");
const path = require("path");

const {
  Client,
  GatewayIntentBits,
  Collection,
  Partials
} = require("discord.js");

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.GuildMembers,
    GatewayIntentBits.MessageContent
  ],
  partials: [Partials.Channel]
});

client.commands = new Collection();

global.client = client;

/* ===============================
   LOAD COMMANDS
================================ */

const commandsPath = path.join(__dirname, "commands");

if (fs.existsSync(commandsPath)) {

  const commandFiles = fs
    .readdirSync(commandsPath)
    .filter(file => file.endsWith(".js"));

  for (const file of commandFiles) {

    const filePath = path.join(commandsPath, file);

    const command = require(filePath);

    if (command.name) {

      client.commands.set(command.name, command);

      console.log(`✅ Loaded command: ${command.name}`);
    }
  }
}

/* ===============================
   LOAD EVENTS
================================ */

const eventsPath = path.join(__dirname, "events");

if (fs.existsSync(eventsPath)) {

  const eventFiles = fs
    .readdirSync(eventsPath)
    .filter(file => file.endsWith(".js"));

  for (const file of eventFiles) {

    const filePath = path.join(eventsPath, file);

    const event = require(filePath);

    if (event.once) {
      client.once(event.name, (...args) => event.execute(...args));
    } else {
      client.on(event.name, (...args) => event.execute(...args));
    }

    console.log(`📌 Loaded event: ${event.name}`);
  }
}

/* ===============================
   READY EVENT
================================ */

client.once("ready", async () => {

  console.log(`✅ Logged in as ${client.user.tag}`);

  const commands = [];

  client.commands.forEach(cmd => {

    commands.push({
      name: cmd.name,
      description: cmd.description || "No description"
    });

  });

  try {

    await client.application.commands.set(commands);

    console.log("✅ Slash commands registered.");

  } catch (err) {

    console.log(err);

  }

});

/* ===============================
   LOGIN
================================ */

client.login("1501211350464991363");
