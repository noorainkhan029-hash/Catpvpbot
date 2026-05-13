const {
  Events,
  ChannelType,
  PermissionFlagsBits,
  ActionRowBuilder,
  StringSelectMenuBuilder
} = require("discord.js");

const testerRoleId = "1501510241928609863";
const testCategoryId = "1502168943585132605";

const queue = [];

const gameEmojis = {
  Sword: "<:SwordFFA:1389192870824513648>",
  NethPot: "<:NethPot:1337343461665275905>",
  Axe: "<:Axe:1337343463670153226>",
  SMP: "<:SMP:1337343467386441738>",
  Crystal: "<:Crystal:1388725885829517484>",
  Mace: "<:Mace:1360563645465231441>",
  UHC: "<:uhc:1389196371739021312>",
  Diasmp: "<:Diasmp:1443551971951906899>"
};

const tiers = [
  "LT5",
  "HT5",
  "LT4",
  "HT4",
  "LT3",
  "HT3",
  "LT2",
  "HT2",
  "LT1",
  "HT1"
];

module.exports = {
  name: Events.InteractionCreate,

  async execute(interaction) {

    // =========================
    // JOIN BUTTON
    // =========================

    if (interaction.isButton()) {

      if (interaction.customId === "join_queue") {

        if (queue.includes(interaction.user.id)) {
          return interaction.reply({
            content: "❌ Already in queue.",
            ephemeral: true
          });
        }

        queue.push(interaction.user.id);

        return interaction.reply({
          content: "✅ Joined queue.",
          ephemeral: true
        });
      }

      // =========================
      // NEXT BUTTON
      // =========================

      if (interaction.customId === "next_queue") {

        if (!interaction.member.roles.cache.has(testerRoleId)) {
          return interaction.reply({
            content: "❌ Tester only.",
            ephemeral: true
          });
        }

        if (queue.length === 0) {
          return interaction.reply({
            content: "❌ Queue empty.",
            ephemeral: true
          });
        }

        const userId = queue.shift();

        const channel = await interaction.guild.channels.create({
          name: `test-${userId}`,
          type: ChannelType.GuildText,
          parent: testCategoryId,

          permissionOverwrites: [
            {
              id: interaction.guild.id,
              deny: [PermissionFlagsBits.ViewChannel]
            },
            {
              id: userId,
              allow: [
                PermissionFlagsBits.ViewChannel,
                PermissionFlagsBits.SendMessages
              ]
            },
            {
              id: testerRoleId,
              allow: [
                PermissionFlagsBits.ViewChannel,
                PermissionFlagsBits.SendMessages
              ]
            }
          ]
        });

        const menu =
          new StringSelectMenuBuilder()
            .setCustomId(`result_${userId}`)
            .setPlaceholder("Select Result")
            .addOptions([
              {
                label: "Sword LT5",
                value: "Sword_LT5"
              },
              {
                label: "Sword HT5",
                value: "Sword_HT5"
              },
              {
                label: "Sword LT4",
                value: "Sword_LT4"
              },
              {
                label: "Sword HT4",
                value: "Sword_HT4"
              },
              {
                label: "Sword LT3",
                value: "Sword_LT3"
              },
              {
                label: "Sword HT3",
                value: "Sword_HT3"
              },
              {
                label: "Sword LT2",
                value: "Sword_LT2"
              },
              {
                label: "Sword HT2",
                value: "Sword_HT2"
              },
              {
                label: "Sword LT1",
                value: "Sword_LT1"
              },
              {
                label: "Sword HT1",
                value: "Sword_HT1"
              }
            ]);

        const row =
          new ActionRowBuilder().addComponents(menu);

        await channel.send({
          content: `✅ Test started for <@${userId}>`,
          components: [row]
        });

        return interaction.reply({
          content: `✅ Started test for <@${userId}>`,
          ephemeral: true
        });
      }
    }

    // =========================
    // DROPDOWN
    // =========================

    if (interaction.isStringSelectMenu()) {

      if (!interaction.customId.startsWith("result_")) return;

      if (!interaction.member.roles.cache.has(testerRoleId)) {
        return interaction.reply({
          content: "❌ Tester only.",
          ephemeral: true
        });
      }

      const selected = interaction.values[0];

      const [game, tier] = selected.split("_");

      const targetUserId =
        interaction.customId.replace("result_", "");

      const member =
        await interaction.guild.members.fetch(targetUserId);

      const emoji =
        gameEmojis[game];

      const roleName =
        `🔵 ${emoji} ${tier}`;

      let role =
        interaction.guild.roles.cache.find(
          r => r.name === roleName
        );

      // CREATE ROLE
      if (!role) {

        role =
          await interaction.guild.roles.create({
            name: roleName,
            mentionable: false
          });
      }

      // REMOVE OLD ROLES
      const removeRoles =
        member.roles.cache.filter(r =>
          r.name.includes(emoji)
        );

      for (const r of removeRoles.values()) {
        await member.roles.remove(r).catch(() => {});
      }

      // ADD NEW ROLE
      await member.roles.add(role);

      await interaction.reply({
        content:
          `✅ Assigned ${roleName} to ${member.user.tag}`,
        ephemeral: true
      });

      await interaction.channel.send({
        content:
          `🏆 ${member} received ${roleName}`
      });
    }
  }
};
