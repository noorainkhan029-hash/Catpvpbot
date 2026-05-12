const mongoose = require("mongoose");

const queueSchema = new mongoose.Schema({
queueName: String,
users: {
type: Array,
default: [],
},
messageId: String,
channelId: String,
open: {
type: Boolean,
default: true,
},
});

module.exports = mongoose.model("Queue", queueSchema);
