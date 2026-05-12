const mongoose = require("mongoose");

const queueSchema = new mongoose.Schema({

    guildId: String,

    channelId: String,

    messageId: String,

    gamemode: String,

    testerId: String,

    users: {
        type: Array,
        default: []
    },

    isOpen: {
        type: Boolean,
        default: true
    }

});

module.exports =
    mongoose.model("Queue", queueSchema);
