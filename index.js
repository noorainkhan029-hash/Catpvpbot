const { Client, GatewayIntentBits } = require("discord.js");

const client = new Client({
  intents: [GatewayIntentBits.Guilds]
});

const TOKEN = "MTUwMTIxMTM1MDQ2NDk5MTM2Mw.Gb75Mh.RZnipt5aISPqmfoV7xRguLd6Jmtd-Sj8jbopME";

client.once("ready", () => {
  console.log(`${client.user.tag} is online`);
});

client.login(TOKEN);
