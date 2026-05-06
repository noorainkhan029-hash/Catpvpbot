const {
  Client,
  GatewayIntentBits,
  Partials,
  EmbedBuilder,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  StringSelectMenuBuilder,
  ModalBuilder,
  TextInputBuilder,
  TextInputStyle,
  SlashCommandBuilder,
  REST,
  Routes,
  ChannelType
} = require("discord.js");

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMembers,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent
  ],
  partials: [Partials.Channel]
});

const TOKEN = "MTUwMTIxMTM1MDQ2NDk5MTM2Mw.Gg5qnj.JG47HzokQQt-uMhlzJ7Di67OkfdpbK_3JIzRO8";
const CLIENT_ID = "1501211350464991363";

const CO_OWNER_ROLE = "1498188043016999012";

const profiles = new Map();
const queues = new Map();
const activeQueueMessages = new Map();

client.once("ready", async () => {
  console.log(`${client.user.tag} online`);

  const commands = [

    new SlashCommandBuilder()
      .setName("setup")
      .setDescription("Setup waitlist panel"),

    new SlashCommandBuilder()
      .setName("openqueue")
      .setDescription("Open a queue")
      .addStringOption(option =>
        option
          .setName("gamemode")
          .setDescription("Select gamemode")
          .setRequired(true)
          .addChoices(
            { name: "Netherite", value: "netherite" },
            { name: "Crystal", value: "crystal" },
            { name: "Potion", value: "potion" },
            { name: "SMP", value: "smp" }
          )
      ),

    new SlashCommandBuilder()
      .setName("next")
      .setDescription("Move queue to next player")
      .addStringOption(option =>
        option
          .setName("gamemode")
          .setDescription("Gamemode")
          .setRequired(true)
      ),

    new SlashCommandBuilder()
      .setName("test")
      .setDescription("Create testing channel")
      .addStringOption(option =>
        option
          .setName("gamemode")
          .setDescription("Gamemode")
          .setRequired(true)
      ),

    new SlashCommandBuilder()
      .setName("result")
      .setDescription("Post test result")
      .addUserOption(option =>
        option
          .setName("user")
          .setDescription("Player")
          .setRequired(true)
      )
      .addStringOption(option =>
        option
          .setName("rank")
          .setDescription("Rank earned")
          .setRequired(true)
      )
      .addStringOption(option =>
        option
          .setName("gamemode")
          .setDescription("Gamemode")
          .setRequired(true)
      )

  ].map(cmd => cmd.toJSON());

  const rest = new REST({ version: "10" }).setToken(TOKEN);

  await rest.put(
    Routes.applicationCommands(CLIENT_ID),
    { body: commands }
  );

  console.log("Commands registered");
});

function generateQueueEmbed(gamemode, tester) {

  const queue = queues.get(gamemode) || [];

  const queueText =
    queue.length > 0
      ? queue.map((id, i) =>
          `${i + 1}. <@${id}>`
        ).join("\n")
      : "No players yet.";

  return new EmbedBuilder()
    .setColor("#00ff88")
    .setTitle(`⚔️ ${gamemode.toUpperCase()} Waiting List`)
    .setDescription(`
Queue Opened

👨‍⚖️ Tester: ${tester}

━━━━━━━━━━━━━━━━━━

${queueText}

━━━━━━━━━━━━━━━━━━

Players in Queue: ${queue.length}/20
    `);
}

client.on("interactionCreate", async interaction => {

  // ================= SLASH COMMANDS =================

  if (interaction.isChatInputCommand()) {

    // ================= SETUP =================

    if (interaction.commandName === "setup") {

      const embed = new EmbedBuilder()
        .setColor("#ff0033")
        .setTitle("📜 Evaluation Testing Waitlist")
        .setDescription(`
Register profile first then select gamemode.

• Username
• Region
• Premium / Cracked
• Contact Email
        `);

      const row1 = new ActionRowBuilder().addComponents(
        new ButtonBuilder()
          .setCustomId("register")
          .setLabel("Register / Update Profile")
          .setStyle(ButtonStyle.Success)
      );

      const row2 = new ActionRowBuilder().addComponents(
        new StringSelectMenuBuilder()
          .setCustomId("gamemode_select")
          .setPlaceholder("Select gamemode")
          .addOptions([
            {
              label: "Netherite",
              value: "netherite",
              emoji: "⚔️"
            },
            {
              label: "Crystal",
              value: "crystal",
              emoji: "💎"
            },
            {
              label: "Potion",
              value: "potion",
              emoji: "🧪"
            },
            {
              label: "SMP",
              value: "smp",
              emoji: "🌍"
            }
          ])
      );

      return interaction.reply({
        embeds: [embed],
        components: [row1, row2]
      });
    }

    // ================= OPENQUEUE =================

    if (interaction.commandName === "openqueue") {

      if (
        !interaction.member.roles.cache.has(CO_OWNER_ROLE)
      ) {
        return interaction.reply({
          content: "❌ No permission",
          ephemeral: true
        });
      }

      const gamemode =
        interaction.options.getString("gamemode");

      queues.set(gamemode, []);

      const embed =
        generateQueueEmbed(
          gamemode,
          interaction.user
        );

      const row = new ActionRowBuilder().addComponents(
        new ButtonBuilder()
          .setCustomId(`join_${gamemode}`)
          .setLabel("Join")
          .setStyle(ButtonStyle.Success),

        new ButtonBuilder()
          .setCustomId(`leave_${gamemode}`)
          .setLabel("Leave")
          .setStyle(ButtonStyle.Danger)
      );

      const msg = await interaction.channel.send({
        content: "@here Queue is now open!",
        embeds: [embed],
        components: [row]
      });

      activeQueueMessages.set(gamemode, {
        messageId: msg.id,
        channelId: interaction.channel.id
      });

      return interaction.reply({
        content: "✅ Queue opened",
        ephemeral: true
      });
    }

    // ================= TEST =================

    if (interaction.commandName === "test") {

      const gamemode =
        interaction.options.getString("gamemode");

      const queue = queues.get(gamemode);

      if (!queue || queue.length === 0) {
        return interaction.reply({
          content: "❌ Queue empty",
          ephemeral: true
        });
      }

      const firstUserId = queue[0];

      const channel = await interaction.guild.channels.create({
        name: `test-${gamemode}`,
        type: ChannelType.GuildText
      });

      await channel.send(
        `🎯 <@${firstUserId}> your test started!`
      );

      queue.shift();

      const queueData =
        activeQueueMessages.get(gamemode);

      if (queueData) {

        const queueChannel =
          await client.channels.fetch(
            queueData.channelId
          );

        const queueMessage =
          await queueChannel.messages.fetch(
            queueData.messageId
          );

        const updatedEmbed =
          generateQueueEmbed(
            gamemode,
            interaction.user
          );

        await queueMessage.edit({
          embeds: [updatedEmbed]
        });
      }

      return interaction.reply({
        content: `✅ Test channel created for <@${firstUserId}>`,
        ephemeral: true
      });
    }

    // ================= NEXT =================

    if (interaction.commandName === "next") {

      const gamemode =
        interaction.options.getString("gamemode");

      const queue = queues.get(gamemode);

      if (!queue || queue.length === 0) {
        return interaction.reply({
          content: "❌ Queue empty",
          ephemeral: true
        });
      }

      const removed = queue.shift();

      let nextUser =
        queue.length > 0
          ? `<@${queue[0]}>`
          : "Nobody";

      const queueData =
        activeQueueMessages.get(gamemode);

      if (queueData) {

        const queueChannel =
          await client.channels.fetch(
            queueData.channelId
          );

        const queueMessage =
          await queueChannel.messages.fetch(
            queueData.messageId
          );

        const updatedEmbed =
          generateQueueEmbed(
            gamemode,
            interaction.user
          );

        await queueMessage.edit({
          embeds: [updatedEmbed]
        });
      }

      return interaction.reply({
        content: `
✅ Removed <@${removed}> from queue

🎯 Next Player:
${nextUser}
        `
      });
    }

    // ================= RESULT =================

    if (interaction.commandName === "result") {

      const user =
        interaction.options.getUser("user");

      const rank =
        interaction.options.getString("rank");

      const gamemode =
        interaction.options.getString("gamemode");

      const profile =
        profiles.get(user.id);

      const embed = new EmbedBuilder()
        .setColor("#ffaa00")
        .setTitle(`🏆 ${user.username}'s Tier Update`)
        .setDescription(`
Tester:
${interaction.user}

Minecraft Username:
${profile?.username || "Unknown"}

Game Mode:
${gamemode}

Rank Earned:
${rank}

Region:
${profile?.region || "Unknown"}
        `)
        .setThumbnail(user.displayAvatarURL());

      return interaction.reply({
        embeds: [embed]
      });
    }
  }

  // ================= REGISTER BUTTON =================

  if (
    interaction.isButton() &&
    interaction.customId === "register"
  ) {

    const modal = new ModalBuilder()
      .setCustomId("register_modal")
      .setTitle("Register Profile");

    const username = new TextInputBuilder()
      .setCustomId("mc_username")
      .setLabel("Minecraft Username")
      .setStyle(TextInputStyle.Short);

    const region = new TextInputBuilder()
      .setCustomId("region")
      .setLabel("Region")
      .setStyle(TextInputStyle.Short);

    const account = new TextInputBuilder()
      .setCustomId("account")
      .setLabel("Premium or Cracked")
      .setStyle(TextInputStyle.Short);

    const email = new TextInputBuilder()
      .setCustomId("email")
      .setLabel("Contact Email")
      .setStyle(TextInputStyle.Short)
      .setRequired(false);

    modal.addComponents(
      new ActionRowBuilder().addComponents(username),
      new ActionRowBuilder().addComponents(region),
      new ActionRowBuilder().addComponents(account),
      new ActionRowBuilder().addComponents(email)
    );

    return interaction.showModal(modal);
  }

  // ================= REGISTER SAVE =================

  if (
    interaction.isModalSubmit() &&
    interaction.customId === "register_modal"
  ) {

    profiles.set(interaction.user.id, {
      username:
        interaction.fields.getTextInputValue(
          "mc_username"
        ),
      region:
        interaction.fields.getTextInputValue("region"),
      account:
        interaction.fields.getTextInputValue("account"),
      email:
        interaction.fields.getTextInputValue("email")
    });

    return interaction.reply({
      content:
        "✅ Profile Registered! Select gamemode now.",
      ephemeral: true
    });
  }

  // ================= SELECT GAMEMODE =================

  if (
    interaction.isStringSelectMenu() &&
    interaction.customId === "gamemode_select"
  ) {

    if (!profiles.has(interaction.user.id)) {
      return interaction.reply({
        content: "❌ Register first",
        ephemeral: true
      });
    }

    const mode = interaction.values[0];

    return interaction.reply({
      content:
        `✅ You selected ${mode} waitlist`,
      ephemeral: true
    });
  }

  // ================= JOIN =================

  if (
    interaction.isButton() &&
    interaction.customId.startsWith("join_")
  ) {

    const gamemode =
      interaction.customId.split("_")[1];

    const queue = queues.get(gamemode);

    if (!queue) {
      return interaction.reply({
        content: "❌ Queue closed",
        ephemeral: true
      });
    }

    if (queue.length >= 20) {
      return interaction.reply({
        content: "❌ Queue full",
        ephemeral: true
      });
    }

    if (queue.includes(interaction.user.id)) {
      return interaction.reply({
        content: "❌ Already joined",
        ephemeral: true
      });
    }

    queue.push(interaction.user.id);

    const queueData =
      activeQueueMessages.get(gamemode);

    if (queueData) {

      const queueChannel =
        await client.channels.fetch(
          queueData.channelId
        );

      const queueMessage =
        await queueChannel.messages.fetch(
          queueData.messageId
        );

      const updatedEmbed =
        generateQueueEmbed(
          gamemode,
          interaction.user
        );

      await queueMessage.edit({
        embeds: [updatedEmbed]
      });
    }

    return interaction.reply({
      content: `✅ Joined queue.\n\nPosition: #${queue.length}`,
      ephemeral: true
    });
  }

  // ================= LEAVE =================

  if (
    interaction.isButton() &&
    interaction.customId.startsWith("leave_")
  ) {

    const gamemode =
      interaction.customId.split("_")[1];

    let queue = queues.get(gamemode);

    if (!queue) return;

    queue = queue.filter(
      id => id !== interaction.user.id
    );

    queues.set(gamemode, queue);

    const queueData =
      activeQueueMessages.get(gamemode);

    if (queueData) {

      const queueChannel =
        await client.channels.fetch(
          queueData.channelId
        );

      const queueMessage =
        await queueChannel.messages.fetch(
          queueData.messageId
        );

      const updatedEmbed =
        generateQueueEmbed(
          gamemode,
          interaction.user
        );

      await queueMessage.edit({
        embeds: [updatedEmbed]
      });
    }

    return interaction.reply({
      content: "✅ Left queue",
      ephemeral: true
    });
  }

});

client.login(TOKEN);
