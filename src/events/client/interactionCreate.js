const {
  PermissionsBitField
} = require("discord.js");

const queues = {
  nodebuff: [],
  crystal: [],
  sword: []
};

module.exports = {
  name: "interactionCreate",

  async execute(interaction) {

    // Slash Commands
    if (interaction.isChatInputCommand()) {

      const command = interaction.client.commands.get(interaction.commandName);

      if (!command) return;

      try {
        await command.execute(interaction);
      } catch (err) {
        console.log(err);

        await interaction.reply({
          content: "❌ Command Error",
          ephemeral: true
        });
      }
    }

    // Select Menu
    if (interaction.isStringSelectMenu()) {

      if (interaction.customId === "queue_select") {

        const value = interaction.values[0];
        const queue = queues[value];

        if (queue.includes(interaction.user.id)) {
          return interaction.reply({
            content: "❌ You are already in this queue.",
            ephemeral: true
          });
        }

        queue.push(interaction.user.id);

        await interaction.reply({
          content: `✅ You joined **${value}** queue.\n📍 Position: ${queue.length}`,
          ephemeral: true
        });
      }
    }

    // Buttons
    if (interaction.isButton()) {

      // Leave Queue
      if (interaction.customId === "leave_queue") {

        let removed = false;

        for (const queueName in queues) {

          const queue = queues[queueName];

          const index = queue.indexOf(interaction.user.id);

          if (index !== -1) {
            queue.splice(index, 1);
            removed = true;
          }
        }

        if (!removed) {
          return interaction.reply({
            content: "❌ You are not in any queue.",
            ephemeral: true
          });
        }

        await interaction.reply({
          content: "✅ You left the queue.",
          ephemeral: true
        });
      }

      // Next Queue
      if (interaction.customId === "next_queue") {

        if (
          !interaction.member.permissions.has(
            PermissionsBitField.Flags.ManageGuild
          )
        ) {
          return interaction.reply({
            content: "❌ Only testers/staff can use this.",
            ephemeral: true
          });
        }

        const queue = queues.nodebuff;

        if (queue.length === 0) {
          return interaction.reply({
            content: "❌ Queue is empty.",
            ephemeral: true
          });
        }

        const nextUser = queue.shift();

        await interaction.reply({
          content: `🎯 <@${nextUser}> it's your turn!`,
        });
      }

      // Close Queue
      if (interaction.customId === "close_queue") {

        if (
          !interaction.member.permissions.has(
            PermissionsBitField.Flags.ManageGuild
          )
        ) {
          return interaction.reply({
            content: "❌ Staff only.",
            ephemeral: true
          });
        }

        queues.nodebuff = [];
        queues.crystal = [];
        queues.sword = [];

        await interaction.reply({
          content: "🔒 All queues closed.",
        });
      }
    }
  }
};
