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
  PermissionFlagsBits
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

client.once("ready", async () => {
  console.log(`${client.user.tag} online`);

  const commands = [
    new SlashCommandBuilder()
      .setName("setup")
      .setDescription("Setup registration panel"),

    new SlashCommandBuilder()
      .setName("openqueue")
      .setDescription("Open queue")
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
      )
  ].map(cmd => cmd.toJSON());

  const rest = new REST({ version: "10" }).setToken(TOKEN);

  await rest.put(
    Routes.applicationCommands(CLIENT_ID),
    { body: commands }
  );

  console.log("Commands registered");
});

client.on("interactionCreate", async interaction => {

  // ================= SETUP =================

  if (interaction.isChatInputCommand()) {

    if (interaction.commandName === "setup") {

      const embed = new EmbedBuilder()
        .setColor("#ff0033")
        .setTitle("📜 Evaluation Testing Waitlist & Roles")
        .setDescription(`
## Step 1: Register Your Profile

Click the **Register / Update Profile** button to set your details.

━━━━━━━━━━━━━━━━━━

## Step 2: Get a Waitlist Role

Select your gamemode below.

• Username  
• Region  
• Premium / Cracked  
• Contact Email  

⚒️ Fake information may deny your test.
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

      const embed = new EmbedBuilder()
        .setColor("#00ff88")
        .setTitle(`⚔️ ${gamemode.toUpperCase()} Waiting List`)
        .setDescription(`
Being in the waitlist simply means that you are waiting to be tested at some point, it does not mean you are immediately going to be tested right away. Please be patient!

The queue is what you join once you are ready to actually test. When a tester becomes available, @here will be pinged with a button to join the queue.

If no testers are available, the queue remains closed.

━━━━━━━━━━━━━━━━━━

🟢 Queue Opened
👨‍⚖️ Tester: ${interaction.user}
🌍 Region: AS/AU
⏰ Updates in real-time

━━━━━━━━━━━━━━━━━━

Queue:
No players yet.
        `)
        .setImage("https://i.imgur.com/Z4KXo4E.png");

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

      await interaction.channel.send({
        content: "@here Queue is now open!",
        embeds: [embed],
        components: [row]
      });

      await interaction.reply({
        content: "✅ Queue opened",
        ephemeral: true
      });
    }
  }

  // ================= REGISTER =================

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
      .setStyle(TextInputStyle.Short)
      .setRequired(true);

    const region = new TextInputBuilder()
      .setCustomId("region")
      .setLabel("Region")
      .setPlaceholder("AS/AU")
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

  // ================= SAVE PROFILE =================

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

    await interaction.reply({
      content:
        "✅ Profile Registered! Now select your gamemode.",
      ephemeral: true
    });
  }

  // ================= GAMEMODE =================

  if (
    interaction.isStringSelectMenu() &&
    interaction.customId === "gamemode_select"
  ) {

    const profile =
      profiles.get(interaction.user.id);

    if (!profile) {
      return interaction.reply({
        content: "❌ Register profile first.",
        ephemeral: true
      });
    }

    const mode = interaction.values[0];

    await interaction.reply({
      content:
        `✅ You selected **${mode}** waitlist.`,
      ephemeral: true
    });
  }

  // ================= JOIN QUEUE =================

  if (
    interaction.isButton() &&
    interaction.customId.startsWith("join_")
  ) {

    const gamemode =
      interaction.customId.split("_")[1];

    const queue = queues.get(gamemode);

    if (!queue.includes(interaction.user.id)) {
      queue.push(interaction.user.id);
    }

    const list = queue
      .map((id, i) => `${i + 1}. <@${id}>`)
      .join("\n");

    const embed = new EmbedBuilder()
      .setColor("#00ff88")
      .setTitle(`⚔️ ${gamemode.toUpperCase()} Queue`)
      .setDescription(`
${list}

━━━━━━━━━━━━━━━━━━
Players in queue: ${queue.length}
      `);

    await interaction.update({
      embeds: [embed],
      components: interaction.message.components
    });
  }

  // ================= LEAVE QUEUE =================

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
            .map((id, i) => `${i + 1}. <@${id}>`)
            .join("\n")
        : "No players in queue.";

    const embed = new EmbedBuilder()
      .setColor("#ff0000")
      .setTitle(`⚔️ ${gamemode.toUpperCase()} Queue`)
      .setDescription(`
${list}

━━━━━━━━━━━━━━━━━━
Players in queue: ${queue.length}
      `);

    await interaction.update({
      embeds: [embed],
      components: interaction.message.components
    });
  }

});

client.login(TOKEN);
