const {
  Client,
  GatewayIntentBits,
  EmbedBuilder,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  StringSelectMenuBuilder,
  ModalBuilder,
  TextInputBuilder,
  TextInputStyle,
  PermissionsBitField,
  ChannelType,
  Partials
} = require("discord.js");

const fs = require("fs");

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMembers
  ],
  partials: [Partials.Channel]
});

const TOKEN = "MTUwMTIxMTM1MDQ2NDk5MTM2Mw.GeqaLU.QFIcKcPRgvIoz68qsW4ddarEm6VoPPmx93Zmio";

/*━━━━━━━━━━━━━━━━━━
CONFIG
━━━━━━━━━━━━━━━━━━*/

const REQUEST_CHANNEL_ID = "1501860819611422801";
const TEST_CATEGORY_ID = "1501882687286280323";

const TESTER_ROLE_ID = "1501876278536573108";

const GAME_MODES = {
  crystal: {
    role: "1501872130953052331",
    cooldown: "1501882727702728734"
  },

  nethpot: {
    role: "1501876278536573108",
    cooldown: "1501883072654737408"
  },

  smp: {
    role: "1501876369477472439",
    cooldown: "1501882937153421332"
  },

  sword: {
    role: "1501876660272631889",
    cooldown: "1501883230259773551"
  },

  axe: {
    role: "1501876832440422564",
    cooldown: "1501883315223924846"
  },

  mace: {
    role: "1501876948975095852",
    cooldown: "1501882427046629566"
  },

  spearmace: {
    role: "1501877128155631646",
    cooldown: "1501883162912096326"
  }
};

/*━━━━━━━━━━━━━━━━━━
DATABASE
━━━━━━━━━━━━━━━━━━*/

function load(file) {
  if (!fs.existsSync(file)) {
    fs.writeFileSync(file, "{}");
  }

  return JSON.parse(fs.readFileSync(file));
}

function save(file, data) {
  fs.writeFileSync(
    file,
    JSON.stringify(data, null, 2)
  );
}

let profiles = load("./profile.json");
let queues = load("./queues.json");
let activeTests = load("./activeTests.json");

/*━━━━━━━━━━━━━━━━━━
READY
━━━━━━━━━━━━━━━━━━*/

client.once("ready", async () => {

  console.log(`${client.user.tag} online`);

  const channel =
    await client.channels.fetch(
      REQUEST_CHANNEL_ID
    );

  if (!channel) return;

  const messages =
    await channel.messages.fetch({
      limit: 20
    });

  const alreadyExists =
    messages.find(
      m =>
        m.author.id === client.user.id &&
        m.embeds.length > 0 &&
        m.embeds[0].title?.includes(
          "PrimeTiers"
        )
    );

  if (alreadyExists) return;

  const embed = new EmbedBuilder()
    .setColor("#5865F2")
    .setTitle(
      "📋 PrimeTiers Testing Waitlist & Roles"
    )
    .setDescription(
`**Step 1:** Register profile

**Step 2:** Select gamemode

You will receive waitlist role.

Tester opens queue manually.`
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
        .setCustomId("select_mode")
        .setPlaceholder(
          "Select gamemode"
        )
        .addOptions([
          {
            label: "Crystal",
            value: "crystal"
          },
          {
            label: "NethPot",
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

});

/*━━━━━━━━━━━━━━━━━━
INTERACTIONS
━━━━━━━━━━━━━━━━━━*/

client.on(
  "interactionCreate",
  async interaction => {

    /*━━━━━━━━ REGISTER ━━━━━━━━*/

    if (
      interaction.isButton() &&
      interaction.customId ===
        "register"
    ) {

      const row =
        new ActionRowBuilder().addComponents(
          new StringSelectMenuBuilder()
            .setCustomId(
              "account_type"
            )
            .setPlaceholder(
              "Select account type"
            )
            .addOptions([
              {
                label: "Premium",
                value: "premium"
              },

              {
                label: "Cracked",
                value: "cracked"
              }
            ])
        );

      const embed =
        new EmbedBuilder()
          .setColor("#5865F2")
          .setTitle(
            "📝 Profile Registration"
          )
          .setDescription(
            "Select account type."
          );

      return interaction.reply({
        embeds: [embed],
        components: [row],
        ephemeral: true
      });

    }

    /*━━━━━━━━ ACCOUNT TYPE ━━━━━━━━*/

    if (
      interaction.isStringSelectMenu() &&
      interaction.customId ===
        "account_type"
    ) {

      const modal =
        new ModalBuilder()
          .setCustomId(
            "register_modal"
          )
          .setTitle(
            "Profile Registration"
          );

      const ign =
        new TextInputBuilder()
          .setCustomId("ign")
          .setLabel(
            "Minecraft Username"
          )
          .setStyle(
            TextInputStyle.Short
          )
          .setRequired(true);

      modal.addComponents(
        new ActionRowBuilder().addComponents(
          ign
        )
      );

      return interaction.showModal(
        modal
      );

    }

    /*━━━━━━━━ SAVE PROFILE ━━━━━━━━*/

    if (
      interaction.isModalSubmit() &&
      interaction.customId ===
        "register_modal"
    ) {

      profiles[interaction.user.id] = {
        ign:
          interaction.fields.getTextInputValue(
            "ign"
          )
      };

      save("./profile.json", profiles);

      return interaction.reply({
        content:
          "✅ Profile saved successfully.",
        ephemeral: true
      });

    }

    /*━━━━━━━━ SELECT MODE ━━━━━━━━*/

    if (
      interaction.isStringSelectMenu() &&
      interaction.customId ===
        "select_mode"
    ) {

      const mode =
        interaction.values[0];

      const profile =
        profiles[interaction.user.id];

      if (!profile) {

        return interaction.reply({
          content:
            "❌ Register your profile first.",
          ephemeral: true
        });

      }

      const member =
        await interaction.guild.members.fetch(
          interaction.user.id
        );

      if (
        member.roles.cache.has(
          GAME_MODES[mode].role
        )
      ) {

        return interaction.reply({
          content:
            `⏳ You already received the waitlist role.`,
          ephemeral: true
        });

      }

      await member.roles.add(
        GAME_MODES[mode].role
      );

      return interaction.reply({
        content:
          `✅ You received the ${mode} waitlist role.`,
        ephemeral: true
      });

    }

    /*━━━━━━━━ OPEN QUEUE ━━━━━━━━*/

    if (
      interaction.isChatInputCommand() &&
      interaction.commandName ===
        "openqueue"
    ) {

      if (
        !interaction.member.roles.cache.has(
          TESTER_ROLE_ID
        )
      ) {

        return interaction.reply({
          content:
            "❌ Tester only.",
          ephemeral: true
        });

      }

      const mode =
        interaction.options.getString(
          "mode"
        );

      const embed =
        new EmbedBuilder()
          .setColor("#00ff99")
          .setTitle(
            `📋 ${mode} Queue Opened`
          )
          .setDescription(
`Click Join Queue to enter queue.

Current Queue Size: ${
  queues[mode]
    ? queues[mode].length
    : 0
}`
          );

      const row =
        new ActionRowBuilder().addComponents(
          new ButtonBuilder()
            .setCustomId(
              `join_${mode}`
            )
            .setLabel("Join Queue")
            .setStyle(
              ButtonStyle.Success
            ),

          new ButtonBuilder()
            .setCustomId(
              `next_${mode}`
            )
            .setLabel("Next")
            .setStyle(
              ButtonStyle.Primary
            )
        );

      await interaction.channel.send({
        embeds: [embed],
        components: [row]
      });

      return interaction.reply({
        content:
          `✅ ${mode} queue opened.`,
        ephemeral: true
      });

    }

    /*━━━━━━━━ JOIN QUEUE ━━━━━━━━*/

    if (
      interaction.isButton() &&
      interaction.customId.startsWith(
        "join_"
      )
    ) {

      const mode =
        interaction.customId.split(
          "_"
        )[1];

      if (!queues[mode]) {
        queues[mode] = [];
      }

      if (
        queues[mode].includes(
          interaction.user.id
        )
      ) {

        return interaction.reply({
          content:
            "❌ Already in queue.",
          ephemeral: true
        });

      }

      queues[mode].push(
        interaction.user.id
      );

      save("./queues.json", queues);

      return interaction.reply({
        content:
          `✅ Joined ${mode} queue.\n📍 Position: #${queues[mode].length}`,
        ephemeral: true
      });

    }

    /*━━━━━━━━ NEXT ━━━━━━━━*/

    if (
      interaction.isButton() &&
      interaction.customId.startsWith(
        "next_"
      )
    ) {

      const mode =
        interaction.customId.split(
          "_"
        )[1];

      if (
        !queues[mode] ||
        queues[mode].length === 0
      ) {

        return interaction.reply({
          content:
            "❌ Queue empty.",
          ephemeral: true
        });

      }

      const userId =
        queues[mode][0];

      queues[mode].shift();

      save("./queues.json", queues);

      const user =
        await client.users.fetch(
          userId
        );

      const profile =
        profiles[userId];

      const channel =
        await interaction.guild.channels.create({
          name: `test-${user.username}`,
          type:
            ChannelType.GuildText,
          parent:
            TEST_CATEGORY_ID,

          permissionOverwrites: [
            {
              id:
                interaction.guild.id,
              deny: [
                PermissionsBitField
                  .Flags
                  .ViewChannel
              ]
            },

            {
              id: userId,
              allow: [
                PermissionsBitField
                  .Flags
                  .ViewChannel,
                PermissionsBitField
                  .Flags
                  .SendMessages
              ]
            },

            {
              id:
                TESTER_ROLE_ID,
              allow: [
                PermissionsBitField
                  .Flags
                  .ViewChannel,
                PermissionsBitField
                  .Flags
                  .SendMessages
              ]
            }
          ]
        });

      activeTests[userId] = {
        channel: channel.id,
        mode
      };

      save(
        "./activeTests.json",
        activeTests
      );

      const embed =
        new EmbedBuilder()
          .setColor("#00ff99")
          .setTitle(
            "📋 Tier Test Request"
          )
          .addFields(
            {
              name: "👤 User",
              value: `<@${userId}>`
            },

            {
              name: "🎮 Username",
              value:
                profile.ign
            },

            {
              name: "⚔ Gamemode",
              value: mode
            }
          );

      const row =
        new ActionRowBuilder().addComponents(
          new ButtonBuilder()
            .setCustomId(
              `close_${userId}`
            )
            .setLabel("Close")
            .setStyle(
              ButtonStyle.Danger
            )
        );

      await channel.send({
        content: `<@${userId}>`,
        embeds: [embed],
        components: [row]
      });

      return interaction.reply({
        content:
          `✅ Sent ${user.username} for testing.`,
        ephemeral: true
      });

    }

    /*━━━━━━━━ CLOSE ━━━━━━━━*/

    if (
      interaction.isButton() &&
      interaction.customId.startsWith(
        "close_"
      )
    ) {

      const userId =
        interaction.customId.split(
          "_"
        )[1];

      const data =
        activeTests[userId];

      if (!data) return;

      const member =
        await interaction.guild.members.fetch(
          userId
        );

      await member.roles.add(
        GAME_MODES[data.mode]
          .cooldown
      );

      delete activeTests[userId];

      save(
        "./activeTests.json",
        activeTests
      );

      return interaction.channel.delete();

    }

  }
);

/*━━━━━━━━━━━━━━━━━━
SLASH COMMANDS
━━━━━━━━━━━━━━━━━━*/

client.on("ready", async () => {

  await client.application.commands.set([
    {
      name: "openqueue",
      description:
        "Open a queue",

      options: [
        {
          name: "mode",
          description:
            "Gamemode",

          type: 3,

          required: true,

          choices: [
            {
              name: "crystal",
              value: "crystal"
            },

            {
              name: "nethpot",
              value: "nethpot"
            },

            {
              name: "smp",
              value: "smp"
            },

            {
              name: "sword",
              value: "sword"
            },

            {
              name: "axe",
              value: "axe"
            },

            {
              name: "mace",
              value: "mace"
            },

            {
              name: "spearmace",
              value:
                "spearmace"
            }
          ]
        }
      ]
    }
  ]);

  console.log(
    "✅ Slash commands registered."
  );

});

/*━━━━━━━━━━━━━━━━━━
LOGIN
━━━━━━━━━━━━━━━━━━*/

client.login(TOKEN);
