const mongoose = require("mongoose");

const profileSchema = new mongoose.Schema({

    userId: {
        type: String,
        required: true,
        unique: true
    },

    ign: {
        type: String,
        required: true
    },

    type: {
        type: String,
        required: true
    },

    skin: {
        type: String,
        default: "None"
    }

});

module.exports = mongoose.model(
    "Profile",
    profileSchema
);
