const fs = require("fs");

const profiles = require("./profiles.json");
const config = require("./config");

function saveProfiles() {
  fs.writeFileSync(
    "./profiles.json",
    JSON.stringify(profiles, null, 2)
  );
}

async function giveWaitlistRole(member, mode) {
  const role = config.roles[mode];
  const cooldown = config.cooldownRoles[mode];

  if (!role || !cooldown) return;

  await member.roles.add(role);
  await member.roles.add(cooldown);

  setTimeout(async () => {
    await member.roles.remove(cooldown).catch(() => {});
  }, 5 * 24 * 60 * 60 * 1000);
}

module.exports = {
  profiles,
  saveProfiles,
  giveWaitlistRole
};
