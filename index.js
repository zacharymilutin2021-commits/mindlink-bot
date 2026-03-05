// ================= CONFIG =================
const TOKEN = process.env.TOKEN;
const CLIENT_ID = "1180963704288841768";
const GUILD_ID = "1457590634687889492";
// ==========================================

console.log("Starting MindLink Bot...");

const {
  Client,
  GatewayIntentBits,
  Partials,
  EmbedBuilder,
  SlashCommandBuilder,
  REST,
  Routes
} = require("discord.js");

// ================= CLIENT =================
const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMembers,
    GatewayIntentBits.GuildMessageReactions
  ],
  partials: [Partials.Message, Partials.Channel, Partials.Reaction]
});

// ================= ROLE CONFIG =================
let reactionMessageId = null;

const roles = {
  "💚": "1476447111422808156",
  "⚡": "1476447000571547771",
  "🧠": "1476446965343457280"
};

// ================= READY =================
client.once("ready", async () => {
  console.log(`Bot is online as ${client.user.tag}`);

  const commands = [
    new SlashCommandBuilder()
      .setName("rules")
      .setDescription("Displays the MindLink community guidelines"),

    new SlashCommandBuilder()
      .setName("roles")
      .setDescription("Posts the MindLink notification role panel")
  ].map(cmd => cmd.toJSON());

  const rest = new REST({ version: "10" }).setToken(TOKEN);

  try {
    await rest.put(
      Routes.applicationGuildCommands(CLIENT_ID, GUILD_ID),
      { body: commands }
    );
    console.log("Slash commands registered.");
  } catch (err) {
    console.error("Command registration failed:", err);
  }
});

// ================= INTERACTIONS =================
client.on("interactionCreate", async interaction => {
  if (!interaction.isChatInputCommand()) return;

  // ================= RULES =================
  if (interaction.commandName === "rules") {

    const rulesEmbed = new EmbedBuilder()
      .setColor("#2b2d31")
      .setTitle("MindLink Community Guidelines")
      .setDescription(
`Welcome to MindLink.

This community is built around **respect**, **clarity**, and **intentional growth**.  
These guidelines exist to ensure every member feels safe, supported, and valued.

Please review them carefully and follow them at all times.

━━━━━━━━━━━━━━━━━━━━━━━━━━━━

**1. Respect Every Member**

Harassment, discrimination, hate speech, or personal attacks are strictly prohibited.  
Every individual deserves to feel secure and treated with dignity.

━━━━━━━━━━━━━━━━━━━━━━━━━━━━

**2. Maintain Appropriate Content**

Explicit material, graphic content, or intentionally harmful behavior is not permitted.  
We prioritize a positive and mentally healthy atmosphere.

━━━━━━━━━━━━━━━━━━━━━━━━━━━━

**3. Protect Privacy**

Do not share private conversations, personal information, or recordings without consent.  
Privacy violations will result in serious moderation action.

━━━━━━━━━━━━━━━━━━━━━━━━━━━━

**4. No Spam or Disruption**

Avoid flooding chats, excessive tagging, mic spam, or behavior that derails conversations.  
Meaningful interaction matters more than volume.

━━━━━━━━━━━━━━━━━━━━━━━━━━━━

**5. Use Channels Properly**

Keep discussions in their intended channels and review pinned messages before posting.  
Organization keeps the community efficient and clear.

━━━━━━━━━━━━━━━━━━━━━━━━━━━━

**6. Respect Staff Decisions**

Moderators exist to maintain order and protect the environment.  
Concerns should be addressed respectfully through proper channels.

━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Failure to follow these guidelines may result in warnings, temporary restrictions, or removal from the community.`
      )
      .setFooter({ text: "MindLink • Community Standards" });

    await interaction.reply({ embeds: [rulesEmbed] });
  }

  // ================= ROLES =================
  if (interaction.commandName === "roles") {

    const rolesEmbed = new EmbedBuilder()
      .setColor("#2b2d31")
      .setTitle("MindLink Notification Roles")
      .setDescription(
`Manage how you stay connected within the MindLink community.

This system provides **complete flexibility** over the updates you receive.  
You may adjust your selections at any time.

━━━━━━━━━━━━━━━━━━━━━━━━━━━━

💚 **Daily Quotes**

Receive thoughtful daily messages focused on encouragement, reflection, and steady personal growth.  
Designed to support mental clarity and consistency.

━━━━━━━━━━━━━━━━━━━━━━━━━━━━

⚡ **Community Events**

Be notified about hangouts, game nights, creative sessions, discussions, and special activities.  
If something meaningful is happening, you will know.

━━━━━━━━━━━━━━━━━━━━━━━━━━━━

🧠 **Server Updates**

Stay informed about important announcements, structural improvements, new features, and key news.

━━━━━━━━━━━━━━━━━━━━━━━━━━━━

React below to add or remove a role.

Your notification preferences are entirely **customizable** at any time.`
      )
      .setFooter({ text: "MindLink • Notification System" });

    const message = await interaction.reply({
      embeds: [rolesEmbed],
      fetchReply: true
    });

    reactionMessageId = message.id;

    for (const emoji of Object.keys(roles)) {
      await message.react(emoji);
    }
  }
});

// ================= REACTION HANDLER =================
async function handleReaction(reaction, user, add) {
  if (user.bot) return;
  if (reaction.partial) await reaction.fetch();
  if (reaction.message.id !== reactionMessageId) return;

  const roleId = roles[reaction.emoji.name];
  if (!roleId) return;

  const member = await reaction.message.guild.members.fetch(user.id);

  if (add) {
    await member.roles.add(roleId);
  } else {
    await member.roles.remove(roleId);
  }
}

client.on("messageReactionAdd", (r, u) => handleReaction(r, u, true));
client.on("messageReactionRemove", (r, u) => handleReaction(r, u, false));

// ================= START BOT =================
client.login(TOKEN);