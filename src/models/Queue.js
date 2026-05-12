const mongoose = require("mongoose");

const queueSchema = new mongoose.Schema({
    guildId: String,
    channelId: String,
    messageId: String,

    queueType: String,

    users: {
        type: Array,
        default: []
    },

    activeTester: {
        type: String,
        default: "None"
    },

    isClosed: {
        type: Boolean,
        default: false
    }
});

module.exports = mongoose.model("Queue", queueSchema);
