const { Client, GatewayIntentBits } = require('discord.js');

const client = new Client({
  intents: [GatewayIntentBits.Guilds]
});

client.once('ready', () => {
  console.log(`Logged in as ${client.user.tag}`);
});


client.login("MTUwMTIxMTM1MDQ2NDk5MTM2Mw.GFOGaj.WmpwB9nga8BH1YdpzGNVzAMHN21zs5VrqLcZP0")
