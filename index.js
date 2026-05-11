require("dotenv").config();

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
  Events
} = require("discord.js");

const mongoose = require("mongoose");
const Profile = require("./profileSchema");

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
    GatewayIntentBits.GuildMembers
  ],
  partials: [Partials.Channel]
});

mongoose.connect(process.env.MONGO_URI)
.then(() => console.log("MongoDB Connected"))
.catch(err => console.log(err));

client.once("ready", async () => {
  console.log(`${client.user.tag} Online`);
});

client.on("messageCreate", async (message) => {

  if (message.author.bot) return;

  if (message.content === "!panel") {

    const embed = new EmbedBuilder()
      .setColor("#8b5cf6")
      .setTitle("📋 PrimeTiers Testing Waitlist & Roles")
      .setDescription(
`**Step 1: Register Your Profile**
Click the **Register / Update Profile** button to save your IGN and account type.

**Step 2: Get a Waitlist Role**
After registering, use the dropdown to select a gamemode and receive its waitlist role.

• **Username:** the account you will be testing on
• **Account Type:** Premium or Cracked

👾 **Skin URL (Cracked Only)**
• Mineskin.org → upload skin → Generate
• Copy Image Address from preview
• Paste that URL in register form

⚠️ Failure to provide authentic information may result in denied test.`
      )
      .setFooter({ text: "PrimeTiers" });

    const registerButton = new ButtonBuilder()
      .setCustomId("register_profile")
      .setLabel("Register / Update Profile")
      .setStyle(ButtonStyle.Success);

    const row1 = new ActionRowBuilder().addComponents(registerButton);

    const menu = new StringSelectMenuBuilder()
      .setCustomId("queue_select")
      .setPlaceholder("🔨 Select Queue")
      .addOptions([
        {
          label: "Axe & Shield",
          emoji: "🪓",
          description: "Join Axe Queue",
          value: "axe"
        },
        {
          label: "Neth Pot",
          emoji: "🧪",
          description: "Join NethPot Queue",
          value: "nethpot"
        },
        {
          label: "Dia Pot",
          emoji: "💎",
          description: "Join Crystal Queue",
          value: "crystal"
        },
        {
          label: "SMP Kit",
          emoji: "🌿",
          description: "Join SMP Queue",
          value: "smp"
        },
        {
          label: "Mace",
          emoji: "🔨",
          description: "Join Mace Queue",
          value: "mace"
        },
        {
          label: "Sword",
          emoji: "⚔️",
          description: "Join Sword Queue",
          value: "sword"
        },
        {
          label: "Spear & Mace",
          emoji: "🛡️",
          description: "Join SpearMace Queue",
          value: "spearmace"
        }
      ]);

    const row2 = new ActionRowBuilder().addComponents(menu);

    await message.channel.send({
      embeds: [embed],
      components: [row1, row2]
    });
  }
});

client.on(Events.InteractionCreate, async (interaction) => {

  // REGISTER BUTTON
  if (interaction.isButton()) {

    if (interaction.customId === "register_profile") {

      const modal = new ModalBuilder()
        .setCustomId("register_modal")
        .setTitle("Register Profile");

      const ignInput = new TextInputBuilder()
        .setCustomId("ign")
        .setLabel("Minecraft Username")
        .setStyle(TextInputStyle.Short)
        .setRequired(true);

      const accountInput = new TextInputBuilder()
        .setCustomId("account")
        .setLabel("Account Type (Premium/Cracked)")
        .setStyle(TextInputStyle.Short)
        .setRequired(true);

      const skinInput = new TextInputBuilder()
        .setCustomId("skin")
        .setLabel("Skin URL (Optional)")
        .setStyle(TextInputStyle.Short)
        .setRequired(false);

      const row1 = new ActionRowBuilder().addComponents(ignInput);
      const row2 = new ActionRowBuilder().addComponents(accountInput);
      const row3 = new ActionRowBuilder().addComponents(skinInput);

      modal.addComponents(row1, row2, row3);

      await interaction.showModal(modal);
    }
  }

  // MODAL SUBMIT
  if (interaction.isModalSubmit()) {

    if (interaction.customId === "register_modal") {

      const ign = interaction.fields.getTextInputValue("ign");
      const account = interaction.fields.getTextInputValue("account");
      const skin = interaction.fields.getTextInputValue("skin");

      let profile = await Profile.findOne({
        userId: interaction.user.id
      });

      if (!profile) {
        profile = new Profile({
          userId: interaction.user.id,
          ign,
          accountType: account,
          skinUrl: skin
        });
      } else {
        profile.ign = ign;
        profile.accountType = account;
        profile.skinUrl = skin;
      }

      await profile.save();

      const embed = new EmbedBuilder()
        .setColor("Green")
        .setTitle("✅ Profile Registered")
        .setDescription(
`👤 Username: **${ign}**
📦 Account Type: **${account}**
👾 Skin URL Saved Successfully`
        );

      await interaction.reply({
        embeds: [embed],
        ephemeral: true
      });
    }
  }

  // QUEUE SELECT
  if (interaction.isStringSelectMenu()) {

    if (interaction.customId === "queue_select") {

      const value = interaction.values[0];

      const member = interaction.member;

      // WAITLIST ROLE IDS
      const roles = {
        crystal: "1501872130953052331",
        nethpot: "1501876278536573108",
        smp: "1501876369477472439",
        sword: "1501876660272631889",
        axe: "1501876832440422564",
        mace: "1501876948975095852",
        spearmace: "1501877128155631646"
      };

      if (roles[value]) {

        await member.roles.add(roles[value]);

        return interaction.reply({
          content: `🎉 You received the ${value} waitlist role!`,
          ephemeral: true
        });
      }
    }
  }
});

client.login(process.env.TOKEN);
