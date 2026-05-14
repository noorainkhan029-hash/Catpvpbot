const mongoose = require("mongoose");

module.exports = mongoose.model("Queue", new mongoose.Schema({
    gamemode: String,
    players: Array,
    active: String,
    messageId: String,
    channelId: String
}));
