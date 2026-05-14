const mongoose = require("mongoose");

module.exports = mongoose.model("User", new mongoose.Schema({
    userId: String,
    ign: String,
    accountType: String,
    cooldowns: Object
}));
