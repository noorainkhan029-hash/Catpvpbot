const { EmbedBuilder } = require("discord.js");
const Queue = require("../models/Queue");

module.exports = async (client, queueName) => {

const queue = await Queue.findOne({ queueName });

if (!queue) return;

const channel = await client.channels.fetch(queue.channelId).catch(() => null);
if (!channel) return;

const msg = await channel.messages.fetch(queue.messageId).catch(() => null);
if (!msg) return;

const users = queue.users
.map((id, index) => `#${index + 1} <@${id}>`)
.join("\n");

const embed = new EmbedBuilder()
.setColor(queue.open ? "#8b5cf6" : "#ef4444")
.setTitle(`🏆 ${queueName} Queue`)
.setDescription(
`⚔️ Queue Status: ${queue.open ? "🟢 OPEN" : "🔴 CLOSED"}\n\n${users || "No users in queue."}`
)
.setFooter({ text: `Users in Queue: ${queue.users.length}` });

await msg.edit({ embeds: [embed] });
};
