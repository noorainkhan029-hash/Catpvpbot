// =========================================
// MC PVP TIER TEST BOT
// FULL SAFE VERSION
// discord.js v14
// =========================================

const {
  Client,
  GatewayIntentBits,
  Partials,
  REST,
  Routes,
  SlashCommandBuilder,
  EmbedBuilder,
  ActionRowBuilder,
  StringSelectMenuBuilder,
  ButtonBuilder,
  ButtonStyle,
  ModalBuilder,
  TextInputBuilder,
  TextInputStyle,
  PermissionsBitField,
  ChannelType
} = require("discord.js");

const fs = require("fs");

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMembers,
    GatewayIntentBits.GuildMessages
  ],
  partials: [Partials.Channel]
});

// =========================================
// CONFIG
// =========================================

const TOKEN = "MTUwMTIxMTM1MDQ2NDk5MTM2Mw.GeqaLU.QFIcKcPRgvIoz68qsW4ddarEm6VoPPmx93Zmio";
const CLIENT_ID = "1501211350464991363";
const GUILD_ID = "1501811437956874341";

// channels
const REQUEST_CHANNEL_ID = "1501860819611422801";
const TEST_CATEGORY_ID = "1501911437956874341";

// roles
const TESTER_ROLE_ID = "1501510241928609863";
const CO_OWNER_ROLE_ID = "1498188043016999012";

// =========================================
// GAMEMODES
// =========================================

const GAMEMODES = {

  crystal: {
    role: "1501872130953052331",
    waitlistRole: "1501875818224423093",
    cooldownRole: "1501882727702728734"
  },

  nethpot: {
    role: "1501876278536573108",
    waitlistRole: "1501875903846682634",
    cooldownRole: "1501883072654737408"
  },

  smp: {
    role: "1501876369477472439",
    waitlistRole: "1501876179043483648",
    cooldownRole: "1501882937153421332"
  },

  sword: {
    role: "1501876660272631889",
    waitlistRole: "1501876088605773934",
    cooldownRole: "1501883230259773551"
  },

  axe: {
    role: "1501876832440422564",
    waitlistRole: "1501875962655146014",
    cooldownRole: "1501883315223924846"
  },

  mace: {
    role: "1501876948975095852",
    waitlistRole: "1501876037443911800",
    cooldownRole: "1501882427046629566"
  },

  spearmace: {
    role: "1501877128155631646",
    waitlistRole: "1501878748285239346",
    cooldownRole: "1501883162912096326"
  }
};

// =========================================
// FILES
// =========================================

if (!fs.existsSync("./profiles.json")) {
  fs.writeFileSync("./profiles.json", "{}");
}

if (!fs.existsSync("./queues.json")) {
  fs.writeFileSync("./queues.json", "{}");
}

if (!fs.existsSync("./cooldowns.json")) {
  fs.writeFileSync("./cooldowns.json", "{}");
}

// =========================================
// FUNCTIONS
// =========================================

function loadProfiles() {
  return JSON.parse(fs.readFileSync("./profiles.json"));
}

function saveProfiles(data) {
  fs.writeFileSync(
    "./profiles.json",
    JSON.stringify(data, null, 2)
  );
}

function loadQueues() {
  return JSON.parse(fs.readFileSync("./queues.json"));
}

function saveQueues(data) {
  fs.writeFileSync(
    "./queues.json",
    JSON.stringify(data, null, 2)
  );
}

function loadCooldowns() {
  return JSON.parse(fs.readFileSync("./cooldowns.json"));
}

function saveCooldowns(data) {
  fs.writeFileSync(
    "./cooldowns.json",
    JSON.stringify(data, null, 2)
  );
}

// =========================================
// SLASH COMMANDS
// =========================================

const commands = [

  new SlashCommandBuilder()
    .setName("panel")
    .setDescription("Send panel"),

  new SlashCommandBuilder()
    .setName("openqueue")
    .setDescription("Open queue")
    .addStringOption(option =>
      option
        .setName("gamemode")
        .setDescription("gamemode")
        .setRequired(true)
        .addChoices(
          { name: "Crystal", value: "crystal" },
          { name: "Nethpot", value: "nethpot" },
          { name: "SMP", value: "smp" },
          { name: "Sword", value: "sword" },
          { name: "Axe", value: "axe" },
          { name: "Mace", value: "mace" },
          { name: "SpearMace", value: "spearmace" }
        )
    ),

  new SlashCommandBuilder()
    .setName("test")
    .setDescription("Start test")
    .addStringOption(option =>
      option
        .setName("gamemode")
        .setDescription("gamemode")
        .setRequired(true)
        .addChoices(
          { name: "Crystal", value: "crystal" },
          { name: "Nethpot", value: "nethpot" },
          { name: "SMP", value: "smp" },
          { name: "Sword", value: "sword" },
          { name: "Axe", value: "axe" },
          { name: "Mace", value: "mace" },
          { name: "SpearMace", value: "spearmace" }
        )
    ),

  new SlashCommandBuilder()
    .setName("testdone")
    .setDescription("Finish test")
];

const rest = new REST({ version: "10" })
  .setToken(TOKEN);

// =========================================
// READY
// =========================================

client.once("ready", async () => {

  console.log(`${client.user.tag} online`);

  try {

    await rest.put(
      Routes.applicationGuildCommands(
        CLIENT_ID,
        GUILD_ID
      ),
      { body: commands }
    );

    console.log("Slash commands loaded");

  } catch (err) {
    console.log(err);
  }

  //
  // AUTO PANEL
  //

  const channel =
    await client.channels.fetch(
      REQUEST_CHANNEL_ID
    );

  const messages =
    await channel.messages.fetch({
      limit: 10
    });

  const exists =
    messages.find(
      m =>
        m.author.id === client.user.id
    );

  if (!exists) {

    const embed =
      new EmbedBuilder()

        .setColor("Red")

        .setTitle(
          "📜 Evaluation Testing Waitlist & Roles"
        )

        .setDescription(

`**Step 1: Register Your Profile**

Click the button below to setup your profile.

**Step 2: Get Waitlist Role**

Select a gamemode below.

Each role has a 5-day cooldown.`

        );

    const row1 =
      new ActionRowBuilder().addComponents(

        new ButtonBuilder()
          .setCustomId("register")
          .setLabel(
            "Register / Update Profile"
          )
          .setStyle(ButtonStyle.Success)

      );

    const row2 =
      new ActionRowBuilder().addComponents(

        new StringSelectMenuBuilder()
          .setCustomId("gamemode_select")
          .setPlaceholder(
            "Select gamemode"
          )
          .addOptions([
            {
              label: "Crystal",
              value: "crystal"
            },
            {
              label: "Nethpot",
              value: "nethpot"
            },
            {
              label: "SMP",
              value: "smp"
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
              label: "Mace",
              value: "mace"
            },
            {
              label: "SpearMace",
              value: "spearmace"
            }
          ])

      );

    await channel.send({
      embeds: [embed],
      components: [row1, row2]
    });
  }
});

// =========================================
// INTERACTIONS
// =========================================

client.on(
  "interactionCreate",
  async interaction => {

    try {

      // =====================================
      // BUTTON REGISTER
      // =====================================

      if (
        interaction.isButton() &&
        interaction.customId === "register"
      ) {

        const modal =
          new ModalBuilder()
            .setCustomId("profile_modal")
            .setTitle("Register");

        const username =
          new TextInputBuilder()
            .setCustomId("username")
            .setLabel("Minecraft Username")
            .setStyle(TextInputStyle.Short)
            .setRequired(true);

        const region =
          new TextInputBuilder()
            .setCustomId("region")
            .setLabel("Region")
            .setStyle(TextInputStyle.Short)
            .setRequired(true);

        const youtube =
          new TextInputBuilder()
            .setCustomId("youtube")
            .setLabel("YouTube")
            .setStyle(TextInputStyle.Short)
            .setRequired(false);

        modal.addComponents(
          new ActionRowBuilder()
            .addComponents(username),

          new ActionRowBuilder()
            .addComponents(region),

          new ActionRowBuilder()
            .addComponents(youtube)
        );

        return interaction.showModal(modal);
      }

      // =====================================
      // SAVE PROFILE
      // =====================================

      if (
        interaction.isModalSubmit() &&
        interaction.customId === "profile_modal"
      ) {

        const profiles =
          loadProfiles();

        profiles[interaction.user.id] = {

          username:
            interaction.fields.getTextInputValue("username"),

          region:
            interaction.fields.getTextInputValue("region"),

          youtube:
            interaction.fields.getTextInputValue("youtube")
        };

        saveProfiles(profiles);

        return interaction.reply({

          content:
            "✅ Profile saved permanently",

          ephemeral: true
        });
      }

      // =====================================
      // SELECT GAMEMODE
      // =====================================

      if (
        interaction.isStringSelectMenu() &&
        interaction.customId === "gamemode_select"
      ) {

        await interaction.deferReply({
          ephemeral: true
        });

        const gamemode =
          interaction.values[0];

        const profiles =
          loadProfiles();

        if (
          !profiles[interaction.user.id]
        ) {

          return interaction.editReply({

            content:
              "❌ Register profile first"
          });
        }

        const member =
          interaction.member;

        //
        // REMOVE OLD WAITLIST
        //

        for (const gm in GAMEMODES) {

          const role =
            GAMEMODES[gm]
              .waitlistRole;

          if (
            member.roles.cache.has(role)
          ) {

            await member.roles.remove(role)
              .catch(() => {});
          }
        }

        //
        // ADD NEW WAITLIST
        //

        await member.roles.add(
          GAMEMODES[gamemode]
            .waitlistRole
        );

        //
        // QUEUE
        //

        const queues =
          loadQueues();

        if (!queues[gamemode]) {
          queues[gamemode] = [];
        }

        //
        // REMOVE FROM OTHER QUEUES
        //

        for (const gm in queues) {

          queues[gm] =
            queues[gm].filter(
              id =>
                id !== interaction.user.id
            );
        }

        //
        // ADD
        //

        queues[gamemode].push(
          interaction.user.id
        );

        saveQueues(queues);

        return interaction.editReply({

          content:
            `✅ Added to ${gamemode} queue\n📍 Position: #${queues[gamemode].length}`
        });
      }

      // =====================================
      // SLASH COMMANDS
      // =====================================

      if (interaction.isChatInputCommand()) {

        // ===================================
        // /PANEL
        // ===================================

        if (
          interaction.commandName === "panel"
        ) {

          if (
            !interaction.member.roles.cache.has(
              CO_OWNER_ROLE_ID
            )
          ) {

            return interaction.reply({
              content:
                "❌ No permission",
              ephemeral: true
            });
          }

          return interaction.reply({
            content:
              "✅ Panel already automatic",
            ephemeral: true
          });
        }

        // ===================================
        // /OPENQUEUE
        // ===================================

        if (
          interaction.commandName === "openqueue"
        ) {

          const gamemode =
            interaction.options.getString(
              "gamemode"
            );

          const queues =
            loadQueues();

          const users =
            queues[gamemode] || [];

          let text = "";

          if (users.length === 0) {

            text =
              "Nobody waiting.";

          } else {

            users.forEach((id, index) => {

              text +=
                `${index + 1}. <@${id}>\n`;
            });
          }

          const embed =
            new EmbedBuilder()

              .setColor("Green")

              .setTitle(
                `${gamemode.toUpperCase()} Queue`
              )

              .setDescription(text);

          return interaction.reply({
            embeds: [embed]
          });
        }

        // ===================================
        // /TEST
        // ===================================

        if (
          interaction.commandName === "test"
        ) {

          if (
            !interaction.member.roles.cache.has(
              TESTER_ROLE_ID
            )
          ) {

            return interaction.reply({
              content:
                "❌ Tester only",
              ephemeral: true
            });
          }

          const gamemode =
            interaction.options.getString(
              "gamemode"
            );

          const queues =
            loadQueues();

          if (
            !queues[gamemode] ||
            queues[gamemode].length === 0
          ) {

            return interaction.reply({
              content:
                "❌ Queue empty",
              ephemeral: true
            });
          }

          const userId =
            queues[gamemode][0];

          queues[gamemode].shift();

          saveQueues(queues);

          const profile =
            loadProfiles()[userId];

          const channel =
            await interaction.guild.channels.create({

              name:
                `test-${profile.username}`,

              type:
                ChannelType.GuildText,

              permissionOverwrites: [

                {
                  id:
                    interaction.guild.roles.everyone,

                  deny: [
                    PermissionsBitField.Flags.ViewChannel
                  ]
                },

                {
                  id:
                    userId,

                  allow: [
                    PermissionsBitField.Flags.ViewChannel,
                    PermissionsBitField.Flags.SendMessages
                  ]
                },

                {
                  id:
                    TESTER_ROLE_ID,

                  allow: [
                    PermissionsBitField.Flags.ViewChannel,
                    PermissionsBitField.Flags.SendMessages
                  ]
                }
              ]
            });

          const embed =
            new EmbedBuilder()

              .setColor("Green")

              .setTitle(
                "📋 Tier Test Request"
              )

              .setDescription(

`👤 User
<@${userId}>

🎮 Username
${profile.username}

🌍 Region
${profile.region}

⚔️ Gamemode
${gamemode}

📺 YouTube
${profile.youtube || "None"}`
              );

          await channel.send({
            embeds: [embed]
          });

          return interaction.reply({

            content:
              `✅ Test started for <@${userId}>`
          });
        }

        // ===================================
        // /TESTDONE
        // ===================================

        if (
          interaction.commandName === "testdone"
        ) {

          const channel =
            interaction.channel;

          if (
            !channel.name.startsWith("test-")
          ) {

            return interaction.reply({
              content:
                "❌ Use inside test channel",
              ephemeral: true
            });
          }

          const name =
            channel.name.replace(
              "test-",
              ""
            );

          const members =
            await interaction.guild.members.fetch();

          const member =
            members.find(
              m =>
                m.user.username === name
            );

          if (!member) {

            return interaction.reply({
              content:
                "❌ User not found",
              ephemeral: true
            });
          }

          //
          // REMOVE WAITLIST
          //

          for (const gm in GAMEMODES) {

            const waitlist =
              GAMEMODES[gm]
                .waitlistRole;

            if (
              member.roles.cache.has(waitlist)
            ) {

              await member.roles.remove(waitlist);

              await member.roles.add(
                GAMEMODES[gm]
                  .cooldownRole
              );
            }
          }

          await interaction.reply({

            content:
              "✅ Test completed\n🗑️ Channel deleting in 5 seconds"
          });

          setTimeout(async () => {

            await channel.delete()
              .catch(() => {});

          }, 5000);
        }
      }

    } catch (err) {

      console.log(err);

      if (
        interaction.deferred ||
        interaction.replied
      ) {

        interaction.editReply({
          content:
            "❌ Error"
        }).catch(() => {});

      } else {

        interaction.reply({
          content:
            "❌ Error",
          ephemeral: true
        }).catch(() => {});
      }
    }
  }
);

// =========================================
// LOGIN
// =========================================

client.login(TOKEN);
