const mongoose = require("mongoose");

const profileSchema = new mongoose.Schema({

  userId: String,
  username: String,
  accountType: String,
  skinUrl: String,
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model(
  "Profile",
  profileSchema
);
