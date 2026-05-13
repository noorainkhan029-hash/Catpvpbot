const {
  EmbedBuilder
} = require("discord.js");

const queues = {};

module.exports = {
  name: "interactionCreate",

  async execute(interaction, client) {

    // SLASH COMMANDS
    if (interaction.isChatInputCommand()) {

      const command = client.commands.get(interaction.commandName);

      if (!command) return;

      try {
        await command.execute(interaction);
      } catch (error) {
        console.log(error);

        if (!interaction.replied) {
          await interaction.reply({
            content: "Command error.",
            ephemeral: true
          });
        }
      }
    }

    // BUTTONS
    if (interaction.isButton()) {

      const messageId = interaction.message.id;

      // CREATE QUEUE
      if (!queues[messageId]) {
        queues[messageId] = [];
      }

      // JOIN BUTTON
      if (interaction.customId === "join_queue") {

        const queue = queues[messageId];

        // ALREADY IN QUEUE
        if (queue.includes(interaction.user.id)) {
          return interaction.reply({
            content: "You are already in queue.",
            ephemeral: true
          });
        }

        // ADD USER
        queue.push(interaction.user.id);

        // FORMAT QUEUE
        const formattedQueue = queue
          .map((id, index) => `${index + 1}. <@${id}>`)
          .join("\n");

        // NEW EMBED
        const embed = new EmbedBuilder()
          .setColor(0x00ff00)
          .setTitle("✅ Sword Tester Available!")
          .setDescription(
            `Queue is now open.\n\n📋 **Queue**\n${formattedQueue}`
          );

        // UPDATE MESSAGE
        await interaction.update({
          embeds: [embed]
        });
      }

      // NEXT BUTTON
      if (interaction.customId === "next_queue") {

        const queue = queues[messageId];

        // EMPTY
        if (!queue.length) {
          return interaction.reply({
            content: "Queue is empty.",
            ephemeral: true
          });
        }

        // REMOVE FIRST PLAYER
        const nextPlayer = queue.shift();

        // FORMAT QUEUE
        const formattedQueue = queue.length
          ? queue.map((id, index) => `${index + 1}. <@${id}>`).join("\n")
          : "No players in queue.";

        // UPDATE EMBED
        const embed = new EmbedBuilder()
          .setColor(0x00ff00)
          .setTitle("✅ Sword Tester Available!")
          .setDescription(
            `📋 **Queue**\n${formattedQueue}\n\n🎮 Testing: <@${nextPlayer}>`
          );

        await interaction.update({
          embeds: [embed]
        });

        // CREATE TEST CHANNEL
        const channel = await interaction.guild.channels.create({
          name: `test-${nextPlayer}`,
          type: 0,
          permissionOverwrites: [
            {
              id: interaction.guild.id,
              deny: ["ViewChannel"]
            },
            {
              id: nextPlayer,
              allow: ["ViewChannel", "SendMessages"]
            },
            {
              id: interaction.user.id,
              allow: ["ViewChannel", "SendMessages"]
            }
          ]
        });

        await channel.send(
          `✅ Test started for <@${nextPlayer}>`
        );
      }
    }
  }
};
