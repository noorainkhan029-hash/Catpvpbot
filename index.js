const {
  Client,
  GatewayIntentBits,
  REST,
  Routes,
  SlashCommandBuilder,
  EmbedBuilder,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  StringSelectMenuBuilder,
  ModalBuilder,
  TextInputBuilder,
  TextInputStyle
} = require("discord.js");

const fs = require("fs");

const config = require("./config");

const client = new Client({
  intents: [GatewayIntentBits.Guilds]
});

const profiles = require("./profiles.json");

const queues = {};

function saveProfiles() {
  fs.writeFileSync(
    "./profiles.json",
    JSON.stringify(profiles, null, 2)
  );
}

const commands = [
  new SlashCommandBuilder()
    .setName("queuepanel")
    .setDescription("Create queue panel"),

  new SlashCommandBuilder()
    .setName("sendpanel")
    .setDescription("Send register panel")
];

const rest = new REST({ version: "10" }).setToken(config.token);

(async () => {
  await rest.put(
    Routes.applicationGuildCommands(
      config.clientId,
      config.guildId
    ),
    {
      body: commands
    }
  );

  console.log("✅ Commands registered");
})();

function registerEmbed() {
  return new EmbedBuilder()
    .setColor("#ff4747")
    .setTitle("📋 PrimeTiers Testing Waitlist & Roles")
    .setDescription(`
## Step 1: Register Your Profile

Click **Register / Update Profile**
to save your IGN and account type.

## Step 2: Get Waitlist Role

Choose gamemode from dropdown.

• Username
• Account Type
• Skin URL (optional)

⚠️ False information may deny test.
`)
    .setFooter({
      text: "MC PVP TIER TEST"
    });
}

function queueEmbed(queue) {

  const players =
    queue.players.length > 0
      ? queue.players
          .map((x, i) => `${i + 1}. <@${x}>`)
          .join("\n")
      : "No players yet.";

  return new EmbedBuilder()
    .setColor("#57F287")
    .setTitle(`✅ ${queue.mode.toUpperCase()} Tester Available!`)
    .setDescription(`
📋 Queue

${players}

👨‍⚖️ Active Tester
<@${queue.owner}>

⏰ Last Refresh
<t:${Math.floor(Date.now() / 1000)}:t>
`)
    .setFooter({
      text: `PrimeTiers Queue | ${queue.players.length} Players`
    });
}

function queueButtons() {
  return new ActionRowBuilder().addComponents(
    new ButtonBuilder()
      .setCustomId("join_queue")
      .setLabel("Join")
      .setStyle(ButtonStyle.Success),

    new ButtonBuilder()
      .setCustomId("leave_queue")
      .setLabel("Leave")
      .setStyle(ButtonStyle.Secondary),

    new ButtonBuilder()
      .setCustomId("close_queue")
      .setLabel("Close")
      .setStyle(ButtonStyle.Danger)
  );
}

client.once("ready", async () => {

  console.log(`✅ ${client.user.tag} online`);

  const channel = await client.channels.fetch(
    config.requestChannelId
  );

  if (channel) {

    const row1 = new ActionRowBuilder().addComponents(
      new ButtonBuilder()
        .setCustomId("register_profile")
        .setLabel("Register / Update Profile")
        .setStyle(ButtonStyle.Success)
    );

    const row2 = new ActionRowBuilder().addComponents(
      new StringSelectMenuBuilder()
        .setCustomId("waitlist_select")
        .setPlaceholder(
          "Select gamemode to get waitlist role"
        )
        .addOptions([
          {
            label: "Sword",
            value: "sword",
            emoji: "⚔️"
          },
          {
            label: "Crystal",
            value: "crystal",
            emoji: "💎"
          },
          {
            label: "SMP",
            value: "smp",
            emoji: "🌍"
          },
          {
            label: "Axe",
            value: "axe",
            emoji: "🪓"
          },
          {
            label: "Mace",
            value: "mace",
            emoji: "🔨"
          },
          {
            label: "Spear Mace",
            value: "spearmace",
            emoji: "🏹"
          }
        ])
    );

    await channel.send({
      embeds: [registerEmbed()],
      components: [row1, row2]
    });
  }
});

client.on("interactionCreate", async interaction => {

  if (interaction.isChatInputCommand()) {

    if (interaction.commandName === "sendpanel") {

      const row1 = new ActionRowBuilder().addComponents(
        new ButtonBuilder()
          .setCustomId("register_profile")
          .setLabel("Register / Update Profile")
          .setStyle(ButtonStyle.Success)
      );

      const row2 = new ActionRowBuilder().addComponents(
        new StringSelectMenuBuilder()
          .setCustomId("waitlist_select")
          .setPlaceholder(
            "Select gamemode to get waitlist role"
          )
          .addOptions([
            {
              label: "Sword",
              value: "sword",
              emoji: "⚔️"
            },
            {
              label: "Crystal",
              value: "crystal",
              emoji: "💎"
            },
            {
              label: "SMP",
              value: "smp",
              emoji: "🌍"
            },
            {
              label: "Axe",
              value: "axe",
              emoji: "🪓"
            },
            {
              label: "Mace",
              value: "mace",
              emoji: "🔨"
            }
          ])
      );

      return interaction.reply({
        embeds: [registerEmbed()],
        components: [row1, row2]
      });
    }

    if (interaction.commandName === "queuepanel") {

      const row = new ActionRowBuilder().addComponents(
        new StringSelectMenuBuilder()
          .setCustomId("queue_create")
          .setPlaceholder("Select Gamemode")
          .addOptions([
            {
              label: "Sword",
              value: "sword",
              emoji: "⚔️"
            },
            {
              label: "Crystal",
              value: "crystal",
              emoji: "💎"
            },
            {
              label: "SMP",
              value: "smp",
              emoji: "🌍"
            },
            {
              label: "Axe",
              value: "axe",
              emoji: "🪓"
            },
            {
              label: "Mace",
              value: "mace",
              emoji: "🔨"
            }
          ])
      );

      return interaction.reply({
        content: "Select queue gamemode.",
        components: [row]
      });
    }
  }

  if (interaction.isButton()) {

    if (
      interaction.customId ===
      "register_profile"
    ) {

      const modal = new ModalBuilder()
        .setCustomId("register_modal")
        .setTitle("Register Profile");

      const username =
        new TextInputBuilder()
          .setCustomId("username")
          .setLabel("Minecraft Username")
          .setStyle(TextInputStyle.Short)
          .setRequired(true);

      const account =
        new TextInputBuilder()
          .setCustomId("account")
          .setLabel("Premium/Cracked")
          .setStyle(TextInputStyle.Short)
          .setRequired(true);

      const skin =
        new TextInputBuilder()
          .setCustomId("skin")
          .setLabel("Skin URL")
          .setStyle(TextInputStyle.Short)
          .setRequired(false);

      modal.addComponents(
        new ActionRowBuilder().addComponents(
          username
        ),
        new ActionRowBuilder().addComponents(
          account
        ),
        new ActionRowBuilder().addComponents(
          skin
        )
      );

      return interaction.showModal(modal);
    }

    const queue =
      queues[interaction.channel.id];

    if (!queue) {

      return interaction.reply({
        content: "❌ Queue not found.",
        ephemeral: true
      });
    }

    if (
      interaction.customId === "join_queue"
    ) {

      if (
        !queue.players.includes(
          interaction.user.id
        )
      ) {
        queue.players.push(
          interaction.user.id
        );
      }
    }

    if (
      interaction.customId === "leave_queue"
    ) {

      queue.players =
        queue.players.filter(
          x => x !== interaction.user.id
        );
    }

    if (
      interaction.customId === "close_queue"
    ) {

      if (
        interaction.user.id !==
        queue.owner
      ) {

        return interaction.reply({
          content:
            "❌ Only tester can close queue.",
          ephemeral: true
        });
      }

      delete queues[
        interaction.channel.id
      ];

      await interaction.message.delete();

      return interaction.reply({
        content: "✅ Queue closed.",
        ephemeral: true
      });
    }

    await queue.message.edit({
      embeds: [queueEmbed(queue)],
      components: [queueButtons()]
    });

    return interaction.reply({
      content: "✅ Queue updated.",
      ephemeral: true
    });
  }

  if (interaction.isModalSubmit()) {

    if (
      interaction.customId ===
      "register_modal"
    ) {

      profiles[interaction.user.id] = {
        username:
          interaction.fields.getTextInputValue(
            "username"
          ),

        account:
          interaction.fields.getTextInputValue(
            "account"
          ),

        skin:
          interaction.fields.getTextInputValue(
            "skin"
          )
      };

      saveProfiles();

      return interaction.reply({
        content:
          "✅ Profile Registered Successfully.",
        ephemeral: true
      });
    }
  }

  if (interaction.isStringSelectMenu()) {

    if (
      interaction.customId ===
      "waitlist_select"
    ) {

      const profile =
        profiles[interaction.user.id];

      if (!profile) {

        return interaction.reply({
          content:
            "❌ You must register first.",
          ephemeral: true
        });
      }

      const mode =
        interaction.values[0];

      const member =
        await interaction.guild.members.fetch(
          interaction.user.id
        );

      const roleId =
        config.roles[mode];

      const cooldownRole =
        config.cooldownRoles[mode];

      if (
        member.roles.cache.has(
          cooldownRole
        )
      ) {

        return interaction.reply({
          content:
            "⏰ You are on cooldown.",
          ephemeral: true
        });
      }

      await member.roles.add(roleId);
      await member.roles.add(
        cooldownRole
      );

      setTimeout(async () => {
        await member.roles
          .remove(cooldownRole)
          .catch(() => {});
      }, 5 * 24 * 60 * 60 * 1000);

      return interaction.reply({
        content:
          `✅ ${mode} waitlist role received.`,
        ephemeral: true
      });
    }

    if (
      interaction.customId ===
      "queue_create"
    ) {

      if (
        queues[interaction.channel.id]
      ) {

        return interaction.reply({
          content:
            "❌ Queue already exists.",
          ephemeral: true
        });
      }

      const mode =
        interaction.values[0];

      const queue = {
        mode,
        owner: interaction.user.id,
        players: []
      };

      const msg =
        await interaction.channel.send({
          embeds: [queueEmbed(queue)],
          components: [queueButtons()]
        });

      queue.message = msg;

      queues[
        interaction.channel.id
      ] = queue;

      return interaction.reply({
        content:
          "✅ Queue created successfully.",
        ephemeral: true
      });
    }
  }
});

client.login(config.token);
