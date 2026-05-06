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

const fs = require("fs");

// ================= CONFIG =================

const TOKEN = "MTUwMTIxMTM1MDQ2NDk5MTM2Mw.Gg5qnj.JG47HzokQQt-uMhlzJ7Di67OkfdpbK_3JIzRO8";
const CLIENT_ID = "1501211350464991363";
const CO_OWNER_ROLE = "1498188043016999012";

// ================= CLIENT =================

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMembers,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent
  ],
  partials: [Partials.Channel]
});

// ================= LOAD DATA =================

let profiles = {};
let queues = {};
let queueMessages = {};

if (fs.existsSync("./profiles.json")) {
  profiles = JSON.parse(
    fs.readFileSync("./profiles.json")
  );
}

if (fs.existsSync("./queues.json")) {
  queues = JSON.parse(
    fs.readFileSync("./queues.json")
  );
}

// ================= SAVE FUNCTIONS =================

function saveProfiles() {
  fs.writeFileSync(
    "./profiles.json",
    JSON.stringify(profiles, null, 2)
  );
}

function saveQueues() {
  fs.writeFileSync(
    "./queues.json",
    JSON.stringify(queues, null, 2)
  );
}

// ================= COMMANDS =================

client.once("ready", async () => {

  console.log(`${client.user.tag} online`);

  const commands = [

    new SlashCommandBuilder()
      .setName("setup")
      .setDescription("Send setup panel"),

    new SlashCommandBuilder()
      .setName("openqueue")
      .setDescription("Open queue")
      .addStringOption(option =>
        option
          .setName("gamemode")
          .setDescription("Gamemode")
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
      .setDescription("Move to next player")
      .addStringOption(option =>
        option
          .setName("gamemode")
          .setDescription("Queue")
          .setRequired(true)
          .addChoices(
            { name: "Netherite", value: "netherite" },
            { name: "Crystal", value: "crystal" },
            { name: "Potion", value: "potion" },
            { name: "SMP", value: "smp" }
          )
      ),

    new SlashCommandBuilder()
      .setName("test")
      .setDescription("Start testing")
      .addStringOption(option =>
        option
          .setName("gamemode")
          .setDescription("Queue")
          .setRequired(true)
          .addChoices(
            { name: "Netherite", value: "netherite" },
            { name: "Crystal", value: "crystal" },
            { name: "Potion", value: "potion" },
            { name: "SMP", value: "smp" }
          )
      ),

    new SlashCommandBuilder()
      .setName("result")
      .setDescription("Post result")
      .addUserOption(option =>
        option
          .setName("user")
          .setDescription("Player")
          .setRequired(true)
      )
      .addStringOption(option =>
        option
          .setName("rank")
          .setDescription("Rank")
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

// ================= QUEUE EMBED =================

function queueEmbed(gamemode, tester) {

  const queue = queues[gamemode] || [];

  const queueList =
    queue.length > 0
      ? queue.map((id, i) =>
          `${i + 1}. <@${id}>`
        ).join("\n")
      : "No players in queue.";

  return new EmbedBuilder()
    .setColor("#00ff88")
    .setTitle(`⚔️ ${gamemode.toUpperCase()} Waiting List`)
    .setDescription(`
Being in the waitlist simply means that you are waiting to be tested.

━━━━━━━━━━━━━━━━━━

👨‍⚖️ Tester:
${tester}

━━━━━━━━━━━━━━━━━━

${queueList}

━━━━━━━━━━━━━━━━━━

Players in Queue: ${queue.length}/20
    `);
}

// ================= UPDATE QUEUE MESSAGE =================

async function updateQueueMessage(gamemode, tester) {

  const data = queueMessages[gamemode];

  if (!data) return;

  try {

    const channel =
      await client.channels.fetch(
        data.channelId
      );

    const msg =
      await channel.messages.fetch(
        data.messageId
      );

    await msg.edit({
      embeds: [
        queueEmbed(gamemode, tester)
      ]
    });

  } catch (err) {
    console.log(err);
  }
}

// ================= INTERACTIONS =================

client.on("interactionCreate", async interaction => {

  // ================= SETUP =================

  if (
    interaction.isChatInputCommand() &&
    interaction.commandName === "setup"
  ) {

    const embed = new EmbedBuilder()
      .setColor("#ff0033")
      .setTitle("📜 Evaluation Testing Waitlist")
      .setDescription(`
Register your profile first.

Then select gamemode.

• Username
• Region
• Premium / Cracked
• Contact Email
      `);

    const row1 =
      new ActionRowBuilder().addComponents(

        new ButtonBuilder()
          .setCustomId("register")
          .setLabel("Register / Update Profile")
          .setStyle(ButtonStyle.Success)
      );

    const row2 =
      new ActionRowBuilder().addComponents(

        new StringSelectMenuBuilder()
          .setCustomId("gamemode_select")
          .setPlaceholder("Select gamemode")
          .addOptions([
            {
              label: "Netherite",
              value: "netherite"
            },
            {
              label: "Crystal",
              value: "crystal"
            },
            {
              label: "Potion",
              value: "potion"
            },
            {
              label: "SMP",
              value: "smp"
            }
          ])
      );

    return interaction.reply({
      embeds: [embed],
      components: [row1, row2]
    });
  }

  // ================= OPENQUEUE =================

  if (
    interaction.isChatInputCommand() &&
    interaction.commandName === "openqueue"
  ) {

    if (
      !interaction.member.roles.cache.has(
        CO_OWNER_ROLE
      )
    ) {

      return interaction.reply({
        content: "❌ No permission",
        ephemeral: true
      });
    }

    const gamemode =
      interaction.options.getString("gamemode");

    queues[gamemode] = [];
    saveQueues();

    const embed =
      queueEmbed(
        gamemode,
        interaction.user
      );

    const row =
      new ActionRowBuilder().addComponents(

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

    queueMessages[gamemode] = {
      messageId: msg.id,
      channelId: interaction.channel.id
    };

    return interaction.reply({
      content: "✅ Queue opened",
      ephemeral: true
    });
  }

  // ================= NEXT =================

  if (
    interaction.isChatInputCommand() &&
    interaction.commandName === "next"
  ) {

    const gamemode =
      interaction.options.getString("gamemode");

    const queue = queues[gamemode];

    if (!queue || queue.length === 0) {

      return interaction.reply({
        content: "❌ Queue empty",
        ephemeral: true
      });
    }

    const removed = queue.shift();

    saveQueues();

    await updateQueueMessage(
      gamemode,
      interaction.user
    );

    const nextPlayer =
      queue.length > 0
        ? `<@${queue[0]}>`
        : "Nobody";

    return interaction.reply({
      content:
`✅ Removed <@${removed}>

🎯 Next Player:
${nextPlayer}`
    });
  }

  // ================= TEST =================

  if (
    interaction.isChatInputCommand() &&
    interaction.commandName === "test"
  ) {

    const gamemode =
      interaction.options.getString("gamemode");

    const queue = queues[gamemode];

    if (!queue || queue.length === 0) {

      return interaction.reply({
        content: "❌ Queue empty",
        ephemeral: true
      });
    }

    const firstUser = queue[0];

    const channel =
      await interaction.guild.channels.create({
        name: `test-${gamemode}`,
        type: ChannelType.GuildText
      });

    await channel.send(
      `🎯 <@${firstUser}> your test started!`
    );

    return interaction.reply({
      content:
        `✅ Test started for <@${firstUser}>`,
      ephemeral: true
    });
  }

  // ================= RESULT =================

  if (
    interaction.isChatInputCommand() &&
    interaction.commandName === "result"
  ) {

    const user =
      interaction.options.getUser("user");

    const rank =
      interaction.options.getString("rank");

    const gamemode =
      interaction.options.getString("gamemode");

    const profile =
      profiles[user.id];

    const embed = new EmbedBuilder()
      .setColor("#ffaa00")
      .setTitle(`🏆 ${user.username}'s Tier Update`)
      .setThumbnail(
        `https://mc-heads.net/avatar/${profile?.username || "Steve"}`
      )
      .setDescription(`
👨‍⚖️ Tester:
${interaction.user}

👤 Minecraft Username:
${profile?.username || "Unknown"}

🌍 Region:
${profile?.region || "Unknown"}

🎮 Gamemode:
${gamemode}

🏆 Rank Earned:
${rank}
      `);

    return interaction.reply({
      embeds: [embed]
    });
  }

  // ================= REGISTER BUTTON =================

  if (
    interaction.isButton() &&
    interaction.customId === "register"
  ) {

    const modal = new ModalBuilder()
      .setCustomId("register_modal")
      .setTitle("Register Profile");

    const username =
      new TextInputBuilder()
        .setCustomId("username")
        .setLabel("Minecraft Username")
        .setStyle(TextInputStyle.Short);

    const region =
      new TextInputBuilder()
        .setCustomId("region")
        .setLabel("Region")
        .setStyle(TextInputStyle.Short);

    const account =
      new TextInputBuilder()
        .setCustomId("account")
        .setLabel("Premium or Cracked")
        .setStyle(TextInputStyle.Short);

    const email =
      new TextInputBuilder()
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

  // ================= SAVE PROFILE =================

  if (
    interaction.isModalSubmit() &&
    interaction.customId === "register_modal"
  ) {

    profiles[interaction.user.id] = {
      username:
        interaction.fields.getTextInputValue(
          "username"
        ),
      region:
        interaction.fields.getTextInputValue(
          "region"
        ),
      account:
        interaction.fields.getTextInputValue(
          "account"
        ),
      email:
        interaction.fields.getTextInputValue(
          "email"
        )
    };

    saveProfiles();

    return interaction.reply({
      content:
        "✅ Profile registered!",
      ephemeral: true
    });
  }

  // ================= GAMEMODE =================

  if (
    interaction.isStringSelectMenu() &&
    interaction.customId === "gamemode_select"
  ) {

    if (!profiles[interaction.user.id]) {

      return interaction.reply({
        content:
          "❌ Register profile first",
        ephemeral: true
      });
    }

    return interaction.reply({
      content:
        `✅ Selected ${interaction.values[0]} waitlist`,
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

    const queue =
      queues[gamemode];

    if (!queue) {

      return interaction.reply({
        content:
          "❌ Queue closed",
        ephemeral: true
      });
    }

    if (queue.length >= 20) {

      return interaction.reply({
        content:
          "❌ Queue full",
        ephemeral: true
      });
    }

    if (
      queue.includes(interaction.user.id)
    ) {

      return interaction.reply({
        content:
          "❌ Already joined",
        ephemeral: true
      });
    }

    queue.push(interaction.user.id);

    saveQueues();

    await updateQueueMessage(
      gamemode,
      interaction.user
    );

    return interaction.reply({
      content:
        `✅ Joined queue\nPosition: #${queue.length}`,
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

    let queue =
      queues[gamemode];

    if (!queue) return;

    queue =
      queue.filter(
        id => id !== interaction.user.id
      );

    queues[gamemode] = queue;

    saveQueues();

    await updateQueueMessage(
      gamemode,
      interaction.user
    );

    return interaction.reply({
      content:
        "✅ Left queue",
      ephemeral: true
    });
  }

});

client.login(TOKEN);
