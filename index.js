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
  ChannelType,
  PermissionFlagsBits,
  REST,
  Routes
} = require("discord.js");

const fs = require("fs");

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.GuildMembers,
    GatewayIntentBits.MessageContent
  ],
  partials: [Partials.Channel]
});


// ================= TOKENS =================

const TOKEN = "MTUwMTIxMTM1MDQ2NDk5MTM2Mw.Gg5qnj.JG47HzokQQt-uMhlzJ7Di67OkfdpbK_3JIzRO8";
const CLIENT_ID = "1501211350464991363";


// ================= ROLE IDS =================

const OWNER_ROLE = "1497316690470371381";
const CO_OWNER_ROLE = "1498188043016999012";
const TESTER_ROLE = "1501510241928609863";


// ================= DATABASE =================

if (!fs.existsSync("./profiles.json")) {
  fs.writeFileSync("./profiles.json", "{}");
}

if (!fs.existsSync("./testerstats.json")) {
  fs.writeFileSync("./testerstats.json", "{}");
}

let profiles = JSON.parse(fs.readFileSync("./profiles.json"));
let testerStats = JSON.parse(fs.readFileSync("./testerstats.json"));

const queues = new Map();
const queueMessages = new Map();
const queueOpen = new Map();


// ================= SAVE =================

function saveProfiles() {
  fs.writeFileSync(
    "./profiles.json",
    JSON.stringify(profiles, null, 2)
  );
}

function saveStats() {
  fs.writeFileSync(
    "./testerstats.json",
    JSON.stringify(testerStats, null, 2)
  );
}


// ================= READY =================

client.once("ready", async () => {
  console.log(`${client.user.tag} online`);

  const commands = [

    new SlashCommandBuilder()
      .setName("setup")
      .setDescription("Setup waitlist panel"),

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
      .setName("closequeue")
      .setDescription("Close queue")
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
      .setDescription("Next player")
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
      .setName("test")
      .setDescription("Create test channel")
      .addUserOption(option =>
        option
          .setName("user")
          .setDescription("User")
          .setRequired(true)
      )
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
      .setName("closechannel")
      .setDescription("Delete test channel"),

    new SlashCommandBuilder()
      .setName("result")
      .setDescription("Send result")
      .addUserOption(option =>
        option
          .setName("user")
          .setDescription("User")
          .setRequired(true)
      )
      .addStringOption(option =>
        option
          .setName("gamemode")
          .setDescription("Gamemode")
          .setRequired(true)
      )
      .addStringOption(option =>
        option
          .setName("previousrank")
          .setDescription("Previous rank")
          .setRequired(true)
      )
      .addStringOption(option =>
        option
          .setName("rankearned")
          .setDescription("Rank earned")
          .setRequired(true)
      ),

    new SlashCommandBuilder()
      .setName("testerstats")
      .setDescription("Tester statistics")
      .addUserOption(option =>
        option
          .setName("tester")
          .setDescription("Tester")
          .setRequired(true)
      ),

    new SlashCommandBuilder()
      .setName("ippremium")
      .setDescription("Premium server ips"),

    new SlashCommandBuilder()
      .setName("ipcracked")
      .setDescription("Cracked server ips")

  ].map(cmd => cmd.toJSON());

  const rest = new REST({ version: "10" }).setToken(TOKEN);

  await rest.put(
    Routes.applicationCommands(CLIENT_ID),
    { body: commands }
  );

  console.log("Commands registered");
});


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
## Step 1: Register Profile

Click register button.

━━━━━━━━━━━━━━━━━━

## Step 2: Select Gamemode

⚠️ Cracked users cannot add email.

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

    await interaction.reply({
      embeds: [embed],
      components: [row1, row2]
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

    const username = new TextInputBuilder()
      .setCustomId("username")
      .setLabel("Minecraft Username")
      .setStyle(TextInputStyle.Short)
      .setRequired(true);

    const region = new TextInputBuilder()
      .setCustomId("region")
      .setLabel("Region")
      .setStyle(TextInputStyle.Short)
      .setRequired(true);

    const account = new TextInputBuilder()
      .setCustomId("account")
      .setLabel("Premium or Cracked")
      .setStyle(TextInputStyle.Short)
      .setRequired(true);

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

    await interaction.showModal(modal);
  }


  // ================= REGISTER SAVE =================

  if (
    interaction.isModalSubmit() &&
    interaction.customId === "register_modal"
  ) {

    const account =
      interaction.fields
        .getTextInputValue("account")
        .toLowerCase();

    const email =
      interaction.fields.getTextInputValue("email");

    if (
      account.includes("cracked") &&
      email.length > 0
    ) {

      await interaction.member.kick(
        "Cracked account added email"
      );

      return interaction.reply({
        content:
          "❌ Cracked account cannot add email.",
        ephemeral: true
      });
    }

    profiles[interaction.user.id] = {
      username:
        interaction.fields.getTextInputValue(
          "username"
        ),
      region:
        interaction.fields.getTextInputValue(
          "region"
        ),
      account,
      email
    };

    saveProfiles();

    await interaction.reply({
      content:
        "✅ Profile saved permanently.",
      ephemeral: true
    });
  }


  // ================= OPENQUEUE =================

  if (
    interaction.isChatInputCommand() &&
    interaction.commandName === "openqueue"
  ) {

    if (
      !interaction.member.roles.cache.has(
        OWNER_ROLE
      ) &&
      !interaction.member.roles.cache.has(
        CO_OWNER_ROLE
      ) &&
      !interaction.member.roles.cache.has(
        TESTER_ROLE
      )
    ) {
      return interaction.reply({
        content: "❌ No permission",
        ephemeral: true
      });
    }

    const gamemode =
      interaction.options.getString(
        "gamemode"
      );

    if (queueOpen.get(gamemode)) {
      return interaction.reply({
        content:
          "❌ Queue already opened.",
        ephemeral: true
      });
    }

    queues.set(gamemode, []);
    queueOpen.set(gamemode, true);

    const embed = new EmbedBuilder()
      .setColor("#00ff99")
      .setTitle(
        `⚔️ ${gamemode.toUpperCase()} Waiting List`
      )
      .setDescription(`
Being in the waitlist simply means that you are waiting to be tested.

━━━━━━━━━━━━━━━━━━

🧑‍⚖️ Tester:
${interaction.user}

━━━━━━━━━━━━━━━━━━

No players in queue.

━━━━━━━━━━━━━━━━━━

Players in Queue: 0/20
      `)
      .setImage("https://i.ibb.co/kVbpSr2f/image.png");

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

    const oldMessage =
      queueMessages.get(gamemode);

    if (oldMessage) {
      try {
        const msg =
          await interaction.channel.messages.fetch(
            oldMessage
          );

        await msg.delete();
      } catch {}
    }

    const msg =
      await interaction.channel.send({
        content:
          "@here Queue is now open!",
        embeds: [embed],
        components: [row]
      });

    queueMessages.set(gamemode, msg.id);

    await interaction.reply({
      content:
        "✅ Queue opened successfully.",
      ephemeral: true
    });
  }


  // ================= CLOSEQUEUE =================

  if (
    interaction.isChatInputCommand() &&
    interaction.commandName === "closequeue"
  ) {

    const gamemode =
      interaction.options.getString(
        "gamemode"
      );

    queueOpen.set(gamemode, false);

    await interaction.reply({
      content:
        `❌ ${gamemode} queue closed.`,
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

    if (!queueOpen.get(gamemode)) {
      return interaction.reply({
        content: "❌ Queue closed",
        ephemeral: true
      });
    }

    const queue = queues.get(gamemode);

    if (queue.includes(interaction.user.id)) {
      return interaction.reply({
        content:
          "❌ Already joined.",
        ephemeral: true
      });
    }

    if (queue.length >= 20) {
      return interaction.reply({
        content:
          "❌ Queue full.",
        ephemeral: true
      });
    }

    queue.push(interaction.user.id);

    const list = queue
      .map(
        (id, i) => `${i + 1}. <@${id}>`
      )
      .join("\n");

    const embed = EmbedBuilder.from(
      interaction.message.embeds[0]
    ).setDescription(`
Being in the waitlist simply means that you are waiting to be tested.

━━━━━━━━━━━━━━━━━━

🧑‍⚖️ Tester:
${interaction.message.embeds[0].description.match(/<@.*>/)?.[0] || "Unknown"}

━━━━━━━━━━━━━━━━━━

${list}

━━━━━━━━━━━━━━━━━━

Players in Queue: ${queue.length}/20
    `);

    await interaction.update({
      embeds: [embed],
      components:
        interaction.message.components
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

    queue = queue.filter(
      id => id !== interaction.user.id
    );

    queues.set(gamemode, queue);

    const list =
      queue.length > 0
        ? queue
            .map(
              (id, i) =>
                `${i + 1}. <@${id}>`
            )
            .join("\n")
        : "No players in queue.";

    const embed = EmbedBuilder.from(
      interaction.message.embeds[0]
    ).setDescription(`
${list}

━━━━━━━━━━━━━━━━━━

Players in Queue: ${queue.length}/20
    `);

    await interaction.update({
      embeds: [embed],
      components:
        interaction.message.components
    });
  }


  // ================= NEXT =================

  if (
    interaction.isChatInputCommand() &&
    interaction.commandName === "next"
  ) {

    const gamemode =
      interaction.options.getString(
        "gamemode"
      );

    const queue = queues.get(gamemode);

    if (!queue || queue.length === 0) {
      return interaction.reply({
        content:
          "❌ Queue empty.",
        ephemeral: true
      });
    }

    const nextUser = queue.shift();

    queues.set(gamemode, queue);

    const member =
      await interaction.guild.members.fetch(
        nextUser
      );

    await member.send(
      `🎮 Your ${gamemode} test is ready.`
    );

    await interaction.reply({
      content:
        `✅ ${member.user.username} notified.`,
      ephemeral: true
    });
  }


  // ================= TEST =================

  if (
    interaction.isChatInputCommand() &&
    interaction.commandName === "test"
  ) {

    const user =
      interaction.options.getUser("user");

    const gamemode =
      interaction.options.getString(
        "gamemode"
      );

    const channelName =
      `test-${gamemode}`;

    const existing =
      interaction.guild.channels.cache.find(
        c => c.name === channelName
      );

    if (existing) {
      return interaction.reply({
        content:
          "❌ Test channel already exists.",
        ephemeral: true
      });
    }

    const channel =
      await interaction.guild.channels.create({
        name: channelName,
        type: ChannelType.GuildText
      });

    await channel.send(
      `🎮 ${user} your test started.`
    );

    await interaction.reply({
      content:
        `✅ Created ${channel}`,
      ephemeral: true
    });
  }


  // ================= CLOSECHANNEL =================

  if (
    interaction.isChatInputCommand() &&
    interaction.commandName === "closechannel"
  ) {

    await interaction.reply({
      content:
        "✅ Channel deleting...",
      ephemeral: true
    });

    await interaction.channel.delete();
  }


  // ================= RESULT =================

  if (
    interaction.isChatInputCommand() &&
    interaction.commandName === "result"
  ) {

    const user =
      interaction.options.getUser("user");

    const gamemode =
      interaction.options.getString(
        "gamemode"
      );

    const previous =
      interaction.options.getString(
        "previousrank"
      );

    const earned =
      interaction.options.getString(
        "rankearned"
      );

    const profile =
      profiles[user.id];

    const embed = new EmbedBuilder()
      .setColor("#ffaa00")
      .setTitle(
        `🏆 ${user.username}'s Tier Update`
      )
      .setDescription(`
Tester:
${interaction.user}

Minecraft Username:
${profile?.username || "Unknown"}

Game Mode:
${gamemode}

Previous Rank:
${previous}

Rank Earned:
${earned}

Region:
${profile?.region || "Unknown"}
      `)
      .setThumbnail(user.displayAvatarURL());

    await interaction.channel.send({
      content: `${user}`,
      embeds: [embed]
    });

    if (!testerStats[interaction.user.id]) {
      testerStats[interaction.user.id] = 0;
    }

    testerStats[interaction.user.id]++;

    saveStats();

    await interaction.reply({
      content:
        "✅ Result sent.",
      ephemeral: true
    });
  }


  // ================= TESTERSTATS =================

  if (
    interaction.isChatInputCommand() &&
    interaction.commandName === "testerstats"
  ) {

    const tester =
      interaction.options.getUser("tester");

    const amount =
      testerStats[tester.id] || 0;

    await interaction.reply({
      content:
        `📊 ${tester.username} tested ${amount} players.`
    });
  }


  // ================= PREMIUM IPS =================

  if (
    interaction.isChatInputCommand() &&
    interaction.commandName === "ippremium"
  ) {

    if (
      !interaction.member.roles.cache.has(
        TESTER_ROLE
      )
    ) {
      return interaction.reply({
        content:
          "❌ Tester only command.",
        ephemeral: true
      });
    }

    if (
      !interaction.channel.name.startsWith(
        "test-"
      )
    ) {
      return interaction.reply({
        content:
          "❌ Use in test channel only.",
        ephemeral: true
      });
    }

    await interaction.reply({
      content: `
Hypixel.net
PvPClub.io
Minemen.club
Stray.gg
Veltpvp.com
      `
    });
  }


  // ================= CRACKED IPS =================

  if (
    interaction.isChatInputCommand() &&
    interaction.commandName === "ipcracked"
  ) {

    if (
      !interaction.member.roles.cache.has(
        TESTER_ROLE
      )
    ) {
      return interaction.reply({
        content:
          "❌ Tester only command.",
        ephemeral: true
      });
    }

    if (
      !interaction.channel.name.startsWith(
        "test-"
      )
    ) {
      return interaction.reply({
        content:
          "❌ Use in test channel only.",
        ephemeral: true
      });
    }

    await interaction.reply({
      content: `
Pika.host
Jartex.fun
Blocksmc.com
UltimisMC.com
FusionNetwork.pro
      `
    });
  }

});

client.login(TOKEN);
