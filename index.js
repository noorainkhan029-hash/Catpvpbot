require("dotenv").config();

const {
Client,
GatewayIntentBits,
Partials,
EmbedBuilder,
ActionRowBuilder,
ButtonBuilder,
ButtonStyle,
SlashCommandBuilder,
Routes,
REST,
PermissionFlagsBits,
} = require("discord.js");

const mongoose = require("mongoose");

const Profile = require("./models/Profile");
const Queue = require("./models/Queue");
const updateQueueEmbed = require("./utils/updateQueueEmbed");

const client = new Client({
intents: [
GatewayIntentBits.Guilds,
GatewayIntentBits.GuildMessages,
GatewayIntentBits.GuildMembers,
],
partials: [Partials.Channel],
});

mongoose.connect(process.env.MONGO_URI)
.then(() => console.log("MongoDB Connected"))
.catch(console.error);

const TESTER_ROLE_ID = "PUT_TESTER_ROLE_ID_HERE";

const queueData = {
Sword: {
roleId: "1501876660272631889",
channelId: "1501876088605773934",
},
Mace: {
roleId: "1501876948975095852",
channelId: "1501876037443911800",
},
Crystal: {
roleId: "1501872130953052331",
channelId: "1501875818224423093",
},
NethPot: {
roleId: "1501876278536573108",
channelId: "1501875903846682634",
},
SMP: {
roleId: "1501876369477472439",
channelId: "1501876179043483648",
},
Axe: {
roleId: "1501876832440422564",
channelId: "1501875962655146014",
},
SpearMace: {
roleId: "1501877128155631646",
channelId: "1501878748285239346",
},
};

client.once("ready", async () => {
console.log(`${client.user.tag} Online`);

const commands = [
new SlashCommandBuilder()
.setName("setupqueue")
.setDescription("Setup PrimeTiers Queue")
.setDefaultMemberPermissions(PermissionFlagsBits.Administrator),
]
.map(c => c.toJSON());

const rest = new REST({ version: "10" }).setToken(process.env.TOKEN);

try {
await rest.put(
Routes.applicationCommands(client.user.id),
{ body: commands }
);

console.log("Slash Commands Registered");
} catch (err) {
console.log(err);
}
});

client.on("interactionCreate", async interaction => {

if (interaction.isChatInputCommand()) {

if (interaction.commandName === "setupqueue") {

const embed = new EmbedBuilder()
.setColor("#8b5cf6")
.setTitle("🏆 PrimeTiers Queue")
.setDescription(
`⚔️ Select a queue below.\n\n🎮 Users are added in order.\n🧑‍🔬 Only testers can use NEXT.\n⏳ Wait patiently for your turn.`
);

const selectRow = new ActionRowBuilder()
.addComponents(
new ButtonBuilder()
.setCustomId("join_sword")
.setLabel("Sword")
.setEmoji("⚔️")
.setStyle(ButtonStyle.Secondary),

new ButtonBuilder()
.setCustomId("join_mace")
.setLabel("Mace")
.setEmoji("⛏️")
.setStyle(ButtonStyle.Secondary),

new ButtonBuilder()
.setCustomId("join_crystal")
.setLabel("Crystal")
.setEmoji("💎")
.setStyle(ButtonStyle.Secondary),
);

const selectRow2 = new ActionRowBuilder()
.addComponents(
new ButtonBuilder()
.setCustomId("join_nethpot")
.setLabel("NethPot")
.setEmoji("🧪")
.setStyle(ButtonStyle.Secondary),

new ButtonBuilder()
.setCustomId("join_smp")
.setLabel("SMP")
.setEmoji("🌿")
.setStyle(ButtonStyle.Secondary),

new ButtonBuilder()
.setCustomId("join_axe")
.setLabel("Axe")
.setEmoji("🪓")
.setStyle(ButtonStyle.Secondary),
);

const controlRow = new ActionRowBuilder()
.addComponents(
new ButtonBuilder()
.setCustomId("leave_queue")
.setLabel("Leave")
.setEmoji("📤")
.setStyle(ButtonStyle.Danger),

new ButtonBuilder()
.setCustomId("next_queue")
.setLabel("Next")
.setEmoji("⏭️")
.setStyle(ButtonStyle.Success),

new ButtonBuilder()
.setCustomId("close_queue")
.setLabel("Close")
.setEmoji("🔒")
.setStyle(ButtonStyle.Secondary),
);

const msg = await interaction.channel.send({
embeds: [embed],
components: [selectRow, selectRow2, controlRow],
});

for (const queueName of Object.keys(queueData)) {

let queue = await Queue.findOne({ queueName });

if (!queue) {
queue = await Queue.create({
queueName,
users: [],
messageId: msg.id,
channelId: interaction.channel.id,
open: true,
});
}

await updateQueueEmbed(client, queueName);
}

await interaction.reply({
content: "✅ Queue setup complete.",
ephemeral: true,
});
}
}

if (interaction.isButton()) {

const member = interaction.member;

if (interaction.customId.startsWith("join_")) {

const queueName = interaction.customId.replace("join_", "");
const properQueue = queueName.charAt(0).toUpperCase() + queueName.slice(1);

const queue = await Queue.findOne({ queueName: properQueue });

if (!queue.open) {
return interaction.reply({
content: "🔒 Queue is closed.",
ephemeral: true,
});
}

if (queue.users.includes(member.id)) {
return interaction.reply({
content: "❌ You already joined this queue.",
ephemeral: true,
});
}

queue.users.push(member.id);
await queue.save();

const roleId = queueData[properQueue]?.roleId;

if (roleId) {
const role = interaction.guild.roles.cache.get(roleId);
if (role) {
await member.roles.add(role).catch(() => {});
}
}

await updateQueueEmbed(client, properQueue);

return interaction.reply({
content: `✅ Joined ${properQueue} queue.\n\n📍 Position: #${queue.users.length}`,
ephemeral: true,
});
}

if (interaction.customId === "leave_queue") {

let removed = false;

for (const queueName of Object.keys(queueData)) {

const queue = await Queue.findOne({ queueName });

if (!queue) continue;

if (queue.users.includes(member.id)) {

queue.users = queue.users.filter(id => id !== member.id);
await queue.save();

const roleId = queueData[queueName]?.roleId;

if (roleId) {
const role = interaction.guild.roles.cache.get(roleId);
if (role) {
await member.roles.remove(role).catch(() => {});
}
}

await updateQueueEmbed(client, queueName);
removed = true;
}
}

if (!removed) {
return interaction.reply({
content: "❌ You are not in any queue.",
ephemeral: true,
});
}

return interaction.reply({
content: "📤 You left the queue.",
ephemeral: true,
});
}

if (interaction.customId === "next_queue") {

if (!member.roles.cache.has(TESTER_ROLE_ID)) {
return interaction.reply({
content: "❌ Only testers can use this.",
ephemeral: true,
});
}

for (const queueName of Object.keys(queueData)) {

const queue = await Queue.findOne({ queueName });

if (!queue || queue.users.length === 0) continue;

const nextUser = queue.users.shift();
await queue.save();

await updateQueueEmbed(client, queueName);

const channelId = queueData[queueName]?.channelId;
const testChannel = interaction.guild.channels.cache.get(channelId);

if (testChannel) {
await testChannel.send(`🎉 <@${nextUser}> it's your turn for ${queueName} test.`);
}

return interaction.reply({
content: `⏭️ Sent next user from ${queueName}.`,
ephemeral: true,
});
}

return interaction.reply({
content: "❌ No users in queues.",
ephemeral: true,
});
}

if (interaction.customId === "close_queue") {

if (!member.roles.cache.has(TESTER_ROLE_ID)) {
return interaction.reply({
content: "❌ Only testers can close queues.",
ephemeral: true,
});
}

for (const queueName of Object.keys(queueData)) {

const queue = await Queue.findOne({ queueName });

if (!queue) continue;

queue.open = false;
await queue.save();

await updateQueueEmbed(client, queueName);
}

return interaction.reply({
content: "🔒 All queues closed.",
ephemeral: true,
});
}
}
});

client.login(process.env.TOKEN);
