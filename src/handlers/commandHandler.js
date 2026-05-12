const fs = require("fs");
const path = require("path");

module.exports = (client) => {

  client.commands = new Map();

  const folders = fs.readdirSync("./src/commands");

  for (const folder of folders) {

    const files = fs
      .readdirSync(`./src/commands/${folder}`)
      .filter(file => file.endsWith(".js"));

    for (const file of files) {

      const command = require(`../commands/${folder}/${file}`);

      if (!command.data) continue;

client.commands.set(command.data.name, command);
      console.log(`✅ Loaded command: ${command.data.name}`);
    }
  }
};
