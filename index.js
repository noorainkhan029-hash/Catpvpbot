const {
  Client,
  GatewayIntentBits,
  PermissionsBitField,
  ChannelType,
  EmbedBuilder,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  StringSelectMenuBuilder,
  ModalBuilder,
  TextInputBuilder,
  TextInputStyle,
  REST,
  Routes,
  SlashCommandBuilder,
  Events
} = require("discord.js");

const fs = require("fs");

// ================= CONFIG =================

const TOKEN = "MTUwMTIxMTM1MDQ2NDk5MTM2Mw.GeqaLU.QFIcKcPRgvIoz68qsW4ddarEm6VoPPmx93Zmio";
const CLIENT_ID = "1501211350464991363";

const REQUEST_CHANNEL_ID = "1501860819611422801";
const TESTER_ROLE_ID = "1501510241928609863";
const CO_OWNER_ROLE_ID = "1498188043016999012";

// ================= GAMEMODES =================

const GAMEMODES = {
  crystal: {
    waitlistRole: "PUT_ROLE_ID",
    cooldownRole: "PUT_ROLE_ID",
    queueChannel: "PUT_CHANNEL_ID"
  },

  sword: {
    waitlistRole: "PUT_ROLE_ID",
    cooldownRole: "PUT_ROLE_ID",
    queueChannel: "PUT_CHANNEL_ID"
  },

  axe: {
    waitlistRole: "PUT_ROLE_ID",
    cooldownRole: "PUT_ROLE_ID",
    queueChannel: "PUT_CHANNEL_ID"
  },

  nethpot: {
    waitlistRole: "PUT_ROLE_ID",
    cooldownRole: "PUT_ROLE_ID",
    queueChannel: "PUT_CHANNEL_ID"
  }
};

// ================= FILES =================

if (!fs.existsSync("./profiles.json")) {
  fs.writeFileSync("./profiles.json", "{}");
}

if (!fs.existsSync("./queues.json")) {

  fs.writeFileSync(
    "./queues.json",

    JSON.stringify({
      crystal: [],
      sword: [],
      axe: [],
      nethpot: []
    }, null, 2)
  );
}

function loadProfiles() {

  return JSON.parse(
    fs.readFileSync("./profiles.json")
  );
}

function saveProfiles(data) {

  fs.writeFileSync(
    "./profiles.json",
    JSON.stringify(data, null, 2)
  );
}

function loadQueues() {

  return JSON.parse(
    fs.readFileSync("./queues.json")
  );
}

function saveQueues(data) {

  fs.writeFileSync(
    "./queues.json",
    JSON.stringify(data, null, 2)
  );
}

// ================= CLIENT =================

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMembers
  ]
});

// ================= COMMANDS =================

const commands = [

  new SlashCommandBuilder()
    .setName("panel")
    .setDescription("Send panel"),

  new SlashCommandBuilder()
    .setName("openqueue")
    .setDescription("Open queue"),

  new SlashCommandBuilder()
    .setName("close")
    .setDescription("Close channel"),

  new SlashCommandBuilder()
    .setName("test")
    .setDescription("Start test")
    .addStringOption(option =>
      option
        .setName("gamemode")
        .setDescription("gamemode")
        .setRequired(true)
        .addChoices(
          { name: "crystal", value: "crystal" },
          { name: "sword", value: "sword" },
          { name: "axe", value: "axe" },
          { name: "nethpot", value: "nethpot" }
        )
    ),

  new SlashCommandBuilder()
    .setName("testdone")
    .setDescription("Finish test")
    .addUserOption(option =>
      option
        .setName("user")
        .setDescription("user")
        .setRequired(true)
    )
    .addStringOption(option =>
      option
        .setName("gamemode")
        .setDescription("gamemode")
        .setRequired(true)
        .addChoices(
          { name: "crystal", value: "crystal" },
          { name: "sword", value: "sword" },
          { name: "axe", value: "axe" },
          { name: "nethpot", value: "nethpot" }
        )
    )

].map(c => c.toJSON());

// ================= READY =================

client.once("ready", async () => {

  console.log(`${client.user.tag} online`);

  const rest = new REST({ version: "10" })
    .setToken(TOKEN);

  await rest.put(
    Routes.applicationCommands(CLIENT_ID),
    { body: commands }
  );

  console.log("✅ Slash commands loaded");
});

// ================= PANEL =================

async function sendPanel(channel) {

  const embed = new EmbedBuilder()

    .setColor("#ff0000")

    .setTitle(
      "📜 Evaluation Testing Waitlist & Roles"
    )

    .setDescription(
`## Step 1: Register Your Profile

Click the \`Register / Update Profile\` button to set your in-game details.

## Step 2: Get a Waitlist Role

After registering, select any gamemode below.

Each role has a **5-day cooldown**

• Region  
• Username  

🔨 Failure to provide authentic information will result in denied test.`
    );

  const row1 =
    new ActionRowBuilder()

      .addComponents(

        new ButtonBuilder()

          .setCustomId("register")

          .setLabel("Register / Update Profile")

          .setStyle(ButtonStyle.Success)
      );

  const row2 =
    new ActionRowBuilder()

      .addComponents(

        new StringSelectMenuBuilder()

          .setCustomId("gamemode_select")

          .setPlaceholder("Select gamemode")

          .addOptions([
            {
              label: "Crystal",
              value: "crystal"
            },

            {
              label: "Sword",
              value: "sword"
            },

            {
              label: "Axe",
              value: "axe"
            },

            {
              label: "Nethpot",
              value: "nethpot"
            }
          ])
      );

  await channel.send({
    embeds: [embed],
    components: [row1, row2]
  });
}

// ================= QUEUE UPDATE =================

async function updateQueue(guild, gamemode) {

  const queues = loadQueues();

  const channel =
    guild.channels.cache.get(
      GAMEMODES[gamemode].queueChannel
    );

  if (!channel) return;

  let queueText = "";

  if (queues[gamemode].length === 0) {

    queueText = "No players in queue.";

  } else {

    queues[gamemode].forEach((id, i) => {

      queueText += `${i + 1}. <@${id}>\n`;
    });
  }

  const embed = new EmbedBuilder()

    .setColor("#00ff99")

    .setTitle(`${gamemode.toUpperCase()} Queue`)

    .setDescription(queueText);

  const row =
    new ActionRowBuilder()

      .addComponents(

        new ButtonBuilder()

          .setCustomId(`join_${gamemode}`)

          .setLabel("Join")

          .setStyle(ButtonStyle.Success),

        new ButtonBuilder()

          .setCustomId(`leave_${gamemode}`)

          .setLabel("Leave")

          .setStyle(ButtonStyle.Danger)
      );

  const messages =
    await channel.messages.fetch({
      limit: 10
    });

  const existing =
    messages.find(
      m =>
        m.author.id === client.user.id &&
        m.embeds.length > 0
    );

  if (existing) {

    await existing.edit({
      embeds: [embed],
      components: [row]
    });

  } else {

    await channel.send({
      embeds: [embed],
      components: [row]
    });
  }
}

// ================= INTERACTION =================

client.on(
  Events.InteractionCreate,
  async interaction => {

    try {

      // ================= COMMANDS =================

      if (interaction.isChatInputCommand()) {

        // PANEL

        if (interaction.commandName === "panel") {

          await interaction.deferReply({
            ephemeral: true
          });

          if (
            !interaction.member.roles.cache.has(
              CO_OWNER_ROLE_ID
            )
          ) {
            return interaction.editReply({
              content: "❌ No permission"
            });
          }

          await sendPanel(interaction.channel);

          return interaction.editReply({
            content: "✅ Panel sent"
          });
        }

        // OPENQUEUE

        if (
          interaction.commandName === "openqueue"
        ) {

          await interaction.deferReply({
            ephemeral: true
          });

          for (const gamemode in GAMEMODES) {

            await updateQueue(
              interaction.guild,
              gamemode
            );
          }

          return interaction.editReply({
            content: "✅ Queues opened"
          });
        }

        // TEST

        if (interaction.commandName === "test") {

          await interaction.deferReply({
            ephemeral: true
          });

          if (
            !interaction.member.roles.cache.has(
              TESTER_ROLE_ID
            )
          ) {
            return interaction.editReply({
              content: "❌ Tester only"
            });
          }

          const gamemode =
            interaction.options.getString(
              "gamemode"
            );

          const queues = loadQueues();

          const userId =
            queues[gamemode][0];

          if (!userId) {

            return interaction.editReply({
              content: "❌ Queue empty"
            });
          }

          queues[gamemode].shift();

          saveQueues(queues);

          await updateQueue(
            interaction.guild,
            gamemode
          );

          const profiles = loadProfiles();

          const profile =
            profiles[userId];

          const category =
            interaction.guild.channels.cache.find(
              c =>
                c.name === "tier-tests" &&
                c.type ===
                  ChannelType.GuildCategory
            );

          const channel =
            await interaction.guild.channels.create({
              name: `test-${profile.username}`,
              type: ChannelType.GuildText,
              parent: category?.id
            });

          const embed =
            new EmbedBuilder()

              .setColor("#00ffaa")

              .setTitle("📋 Tier Test Request")

              .setDescription(
`👤 User
<@${userId}>

🎮 Username
${profile.username}

🌍 Region
${profile.region}

⚔ Gamemode
${gamemode}`
              );

          await channel.send({
            content: `<@&${TESTER_ROLE_ID}>`,
            embeds: [embed]
          });

          return interaction.editReply({
            content: `✅ ${channel}`
          });
        }

        // TESTDONE

        if (
          interaction.commandName ===
          "testdone"
        ) {

          await interaction.deferReply({
            ephemeral: true
          });

          const user =
            interaction.options.getUser(
              "user"
            );

          const gamemode =
            interaction.options.getString(
              "gamemode"
            );

          const member =
            await interaction.guild.members.fetch(
              user.id
            );

          await member.roles.remove(
            GAMEMODES[gamemode].waitlistRole
          );

          await member.roles.add(
            GAMEMODES[gamemode].cooldownRole
          );

          return interaction.editReply({
            content:
              "✅ Cooldown role added"
          });
        }

        // CLOSE

        if (interaction.commandName === "close") {

          await interaction.reply({
            content: "🗑 Closing...",
            ephemeral: true
          });

          setTimeout(() => {
            interaction.channel.delete();
          }, 3000);
        }
      }

      // ================= BUTTONS =================

      if (interaction.isButton()) {

        // REGISTER BUTTON

        if (
          interaction.customId ===
          "register"
        ) {

          const modal =
            new ModalBuilder()

              .setCustomId(
                "register_modal"
              )

              .setTitle("Register");

          const username =
            new TextInputBuilder()

              .setCustomId("username")

              .setLabel(
                "Minecraft Username"
              )

              .setStyle(
                TextInputStyle.Short
              );

          const region =
            new TextInputBuilder()

              .setCustomId("region")

              .setLabel("Region")

              .setStyle(
                TextInputStyle.Short
              );

          modal.addComponents(

            new ActionRowBuilder()
              .addComponents(username),

            new ActionRowBuilder()
              .addComponents(region)
          );

          return interaction.showModal(modal);
        }

        // JOIN

        if (
          interaction.customId.startsWith(
            "join_"
          )
        ) {

          await interaction.deferReply({
            ephemeral: true
          });

          const gamemode =
            interaction.customId.split("_")[1];

          const queues = loadQueues();

          if (
            queues[gamemode].includes(
              interaction.user.id
            )
          ) {

            return interaction.editReply({
              content:
                "❌ Already in queue"
            });
          }

          queues[gamemode].push(
            interaction.user.id
          );

          saveQueues(queues);

          await updateQueue(
            interaction.guild,
            gamemode
          );

          return interaction.editReply({
            content:
              "✅ Joined queue"
          });
        }

        // LEAVE

        if (
          interaction.customId.startsWith(
            "leave_"
          )
        ) {

          await interaction.deferReply({
            ephemeral: true
          });

          const gamemode =
            interaction.customId.split("_")[1];

          const queues = loadQueues();

          queues[gamemode] =
            queues[gamemode].filter(
              id =>
                id !== interaction.user.id
            );

          saveQueues(queues);

          await updateQueue(
            interaction.guild,
            gamemode
          );

          return interaction.editReply({
            content:
              "✅ Left queue"
          });
        }
      }

      // ================= MODAL =================

      if (interaction.isModalSubmit()) {

        if (
          interaction.customId ===
          "register_modal"
        ) {

          await interaction.deferReply({
            ephemeral: true
          });

          const profiles =
            loadProfiles();

          profiles[interaction.user.id] = {

            username:
              interaction.fields.getTextInputValue(
                "username"
              ),

            region:
              interaction.fields.getTextInputValue(
                "region"
              )
          };

          saveProfiles(profiles);

          return interaction.editReply({
            content:
              "✅ Profile saved permanently"
          });
        }
      }

      // ================= SELECT MENU =================

      if (interaction.isStringSelectMenu()) {

        if (
          interaction.customId ===
          "gamemode_select"
        ) {

          await interaction.deferReply({
            ephemeral: true
          });

          const gamemode =
            interaction.values[0];

          const profiles =
            loadProfiles();

          // FIXED BUG HERE

          if (
            !profiles[
              interaction.user.id
            ]
          ) {

            return interaction.editReply({
              content:
                "❌ Register profile first"
            });
          }

          const member =
            await interaction.guild.members.fetch(
              interaction.user.id
            );

          await member.roles.add(
            GAMEMODES[gamemode]
              .waitlistRole
          );

          return interaction.editReply({
            content:
              `✅ Added to ${gamemode} waitlist`
          });
        }
      }

    } catch (err) {

      console.log(err);

      if (
        interaction.deferred ||
        interaction.replied
      ) {

        interaction.editReply({
          content: "❌ Error"
        }).catch(() => {});

      } else {

        interaction.reply({
          content: "❌ Error",
          ephemeral: true
        }).catch(() => {});
      }
    }
  }
);

client.login(TOKEN);
