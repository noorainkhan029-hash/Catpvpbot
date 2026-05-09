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
  Events
} = require("discord.js");

const TOKEN = "MTUwMTIxMTM1MDQ2NDk5MTM2Mw.Gb75Mh.RZnipt5aISPqmfoV7xRguLd6Jmtd-Sj8jbopME";
const CLIENT_ID = "1501211350464991363";

const TESTER_ROLE_ID = "1501510241928609863";

const client = new Client({
  intents: [GatewayIntentBits.Guilds]
});

let queue = [];
let queueOpen = false;
let activeTester = null;

function queueEmbed() {

  return new EmbedBuilder()
    .setColor("Green")
    .setTitle("✅ Sword Tester Available!")
    .setDescription("The queue is now open and updates in real-time.")
    .addFields(
      {
        name: "📋 Queue",
        value:
          queue.length > 0
            ? queue.map((u, i) => `${i + 1}. <@${u}>`).join("\n")
            : "No players yet."
      },
      {
        name: "🧑‍💻 Active Tester",
        value: activeTester ? `<@${activeTester}>` : "None"
      },
      {
        name: "🕒 Last Refresh",
        value: `<t:${Math.floor(Date.now() / 1000)}:T>`
      }
    )
    .setFooter({
      text: `PrimeTiers Queue | ${queue.length} Players`
    });

}

function queueButtons() {

  return new ActionRowBuilder().addComponents(
    new ButtonBuilder()
      .setCustomId("join")
      .setLabel("Join")
      .setStyle(ButtonStyle.Success),

    new ButtonBuilder()
      .setCustomId("leave")
      .setLabel("Leave")
      .setStyle(ButtonStyle.Secondary),

    new ButtonBuilder()
      .setCustomId("next")
      .setLabel("Next")
      .setStyle(ButtonStyle.Primary),

    new ButtonBuilder()
      .setCustomId("close")
      .setLabel("Close")
      .setStyle(ButtonStyle.Danger)
  );

}

client.once("ready", async () => {

  console.log(`${client.user.tag} online`);

  const commands = [
    new SlashCommandBuilder()
      .setName("ping")
      .setDescription("Ping bot"),

    new SlashCommandBuilder()
      .setName("queuepanel")
      .setDescription("Open queue panel")
  ].map(cmd => cmd.toJSON());

  const rest = new REST({ version: "10" }).setToken(TOKEN);

  try {

    const guilds = await client.guilds.fetch();

    for (const guild of guilds.values()) {

      await rest.put(
        Routes.applicationGuildCommands(CLIENT_ID, guild.id),
        { body: commands }
      );

    }

    console.log("✅ Commands registered");

  } catch (err) {
    console.log(err);
  }

});

client.on(Events.InteractionCreate, async interaction => {

  // COMMANDS
  if (interaction.isChatInputCommand()) {

    if (interaction.commandName === "ping") {

      return interaction.reply("🏓 Pong!");

    }

    if (interaction.commandName === "queuepanel") {

      if (!interaction.member.roles.cache.has(TESTER_ROLE_ID)) {

        return interaction.reply({
          content: "❌ Only testers can create queue.",
          ephemeral: true
        });

      }

      queue = [];
      queueOpen = true;
      activeTester = interaction.user.id;

      await interaction.channel.send({
        embeds: [queueEmbed()],
        components: [queueButtons()]
      });

      return interaction.reply({
        content: "✅ Queue created",
        ephemeral: true
      });

    }

  }

  // BUTTONS
  if (interaction.isButton()) {

    // JOIN
    if (interaction.customId === "join") {

      if (!queueOpen) {

        return interaction.reply({
          content: "❌ Queue closed.",
          ephemeral: true
        });

      }

      if (interaction.member.roles.cache.has(TESTER_ROLE_ID)) {

        return interaction.reply({
          content: "❌ Testers cannot join queue.",
          ephemeral: true
        });

      }

      if (queue.includes(interaction.user.id)) {

        return interaction.reply({
          content: "❌ Already in queue.",
          ephemeral: true
        });

      }

      queue.push(interaction.user.id);

      await interaction.message.edit({
        embeds: [queueEmbed()],
        components: [queueButtons()]
      });

      return interaction.reply({
        content: "✅ Joined queue",
        ephemeral: true
      });

    }

    // LEAVE
    if (interaction.customId === "leave") {

      if (!queue.includes(interaction.user.id)) {

        return interaction.reply({
          content: "❌ You are not in queue.",
          ephemeral: true
        });

      }

      queue = queue.filter(id => id !== interaction.user.id);

      await interaction.message.edit({
        embeds: [queueEmbed()],
        components: [queueButtons()]
      });

      return interaction.reply({
        content: "✅ Left queue",
        ephemeral: true
      });

    }

    // NEXT
    if (interaction.customId === "next") {

      if (!interaction.member.roles.cache.has(TESTER_ROLE_ID)) {

        return interaction.reply({
          content: "❌ Only testers can use next.",
          ephemeral: true
        });

      }

      if (queue.length === 0) {

        return interaction.reply({
          content: "❌ Queue empty",
          ephemeral: true
        });

      }

      const nextPlayer = queue.shift();

      await interaction.message.edit({
        embeds: [queueEmbed()],
        components: [queueButtons()]
      });

      return interaction.reply({
        content: `✅ Next player: <@${nextPlayer}>`
      });

    }

    // CLOSE
    if (interaction.customId === "close") {

      if (!interaction.member.roles.cache.has(TESTER_ROLE_ID)) {

        return interaction.reply({
          content: "❌ Only testers can close queue.",
          ephemeral: true
        });

      }

      queueOpen = false;
      queue = [];
      activeTester = null;

      const closedEmbed = new EmbedBuilder()
        .setColor("Red")
        .setTitle("🔒 Sword Queue Closed")
        .setDescription(
`This testing session has ended.

📋 Reason
Queue manually ended by tester

⏰ Session Ended
<t:${Math.floor(Date.now() / 1000)}:F>

Thank you for testing!`
        );

      await interaction.message.edit({
        embeds: [closedEmbed],
        components: []
      });

      return interaction.reply({
        content: "🔒 Queue closed",
        ephemeral: true
      });

    }

  }

});

client.login(TOKEN);
