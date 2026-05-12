const mongoose = require("mongoose");

const profileSchema = new mongoose.Schema({
userId: String,
username: String,
accountType: String,
skinUrl: String,
});

module.exports = mongoose.model("Profile", profileSchema);
