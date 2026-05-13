const {
  EmbedBuilder
} = require("discord.js");

const queues = {};

const TEST_CATEGORY_ID = "1502168943585132605";

module.exports = {
  name: "interactionCreate",

  async execute(interaction, client) {

    // COMMANDS
    if (interaction.isChatInputCommand()) {

      const command = client.commands.get(interaction.commandName);

      if (!command) return;

      try {
        await command.execute(interaction);
      } catch (error) {
        console.log(error);
      }
    }

    // BUTTONS
    if (interaction.isButton()) {

      const split = interaction.customId.split("_");

      const action = split[0];
      const gamemode = split[1];

      const messageId = interaction.message.id;

      if (!queues[messageId]) {
        queues[messageId] = [];
      }

      const queue = queues[messageId];

      // JOIN
      if (action === "join") {

        if (queue.includes(interaction.user.id)) {
          return interaction.reply({
            content: "You are already in queue.",
            ephemeral: true
          });
        }

        queue.push(interaction.user.id);

        const formattedQueue = queue.length
          ? queue.map((id, index) =>
              `${index + 1}. <@${id}>`
            ).join("\n")
          : "No players in queue.";

        const embed = new EmbedBuilder()
          .setColor(0x00ff00)
          .setTitle(`✅ ${gamemode} Tester Available!`)
          .setDescription(
            `The queue is now open and updates in real-time.\n\n` +
            `📋 **Queue**\n` +
            `${formattedQueue}\n\n` +
            `🧑‍💻 **Active Tester**\n` +
            `${interaction.message.interaction.user}\n\n` +
            `🕒 **Last Refresh**\n` +
            `${new Date().toLocaleTimeString()}`
          );

        await interaction.update({
          embeds: [embed]
        });
      }

      // LEAVE
      if (action === "leave") {

        const index = queue.indexOf(interaction.user.id);

        if (index === -1) {
          return interaction.reply({
            content: "You are not in queue.",
            ephemeral: true
          });
        }

        queue.splice(index, 1);

        const formattedQueue = queue.length
          ? queue.map((id, index) =>
              `${index + 1}. <@${id}>`
            ).join("\n")
          : "No players in queue.";

        const embed = new EmbedBuilder()
          .setColor(0x00ff00)
          .setTitle(`✅ ${gamemode} Tester Available!`)
          .setDescription(
            `The queue is now open and updates in real-time.\n\n` +
            `📋 **Queue**\n` +
            `${formattedQueue}\n\n` +
            `🧑‍💻 **Active Tester**\n` +
            `${interaction.message.interaction.user}\n\n` +
            `🕒 **Last Refresh**\n` +
            `${new Date().toLocaleTimeString()}`
          );

        await interaction.update({
          embeds: [embed]
        });
      }

      // NEXT
      if (action === "next") {

        if (!queue.length) {
          return interaction.reply({
            content: "Queue is empty.",
            ephemeral: true
          });
        }

        const nextPlayer = queue.shift();

        const formattedQueue = queue.length
          ? queue.map((id, index) =>
              `${index + 1}. <@${id}>`
            ).join("\n")
          : "No players in queue.";

        const embed = new EmbedBuilder()
          .setColor(0x00ff00)
          .setTitle(`✅ ${gamemode} Tester Available!`)
          .setDescription(
            `The queue is now open and updates in real-time.\n\n` +
            `📋 **Queue**\n` +
            `${formattedQueue}\n\n` +
            `🧑‍💻 **Active Tester**\n` +
            `${interaction.message.interaction.user}\n\n` +
            `🕒 **Last Refresh**\n` +
            `${new Date().toLocaleTimeString()}`
          );

        await interaction.update({
          embeds: [embed]
        });

        // CREATE PRIVATE CHANNEL
        const channel = await interaction.guild.channels.create({
          name: `test-${nextPlayer}`,
          type: 0,
          parent: TEST_CATEGORY_ID,

          permissionOverwrites: [
            {
              id: interaction.guild.id,
              deny: ["ViewChannel"]
            },
            {
              id: nextPlayer,
              allow: [
                "ViewChannel",
                "SendMessages"
              ]
            },
            {
              id: interaction.user.id,
              allow: [
                "ViewChannel",
                "SendMessages"
              ]
            }
          ]
        });

        await channel.send(
          `✅ Test started for <@${nextPlayer}>`
        );
      }

      // CLOSE
      if (action === "close") {

        await interaction.message.delete();
      }
    }
  }
};
