const mongoose = require('mongoose');

const gamemodeSchema = new mongoose.Schema({
    currentRank: {
        type: String,
        default: 'Unranked'
    },

    wins: {
        type: Number,
        default: 0
    },

    losses: {
        type: Number,
        default: 0
    },

    cooldownUntil: {
        type: Date,
        default: null
    }
});

const historySchema = new mongoose.Schema({
    gamemode: String,
    oldRank: String,
    newRank: String,
    testerId: String,
    testedAt: {
        type: Date,
        default: Date.now
    }
});

const userProfileSchema = new mongoose.Schema({

    userId: {
        type: String,
        required: true,
        unique: true
    },

    minecraftUsername: {
        type: String,
        default: 'Unknown'
    },

    accountType: {
        type: String,
        enum: ['Premium', 'Cracked'],
        default: 'Premium'
    },

    region: {
        type: String,
        default: 'AS'
    },

    totalTests: {
        type: Number,
        default: 0
    },

    gamemodes: {
        sword: gamemodeSchema,
        crystal: gamemodeSchema,
        axe: gamemodeSchema,
        nethpot: gamemodeSchema,
        smp: gamemodeSchema,
        mace: gamemodeSchema,
        spear: gamemodeSchema,
        uhc: gamemodeSchema
    },

    history: [historySchema],

    createdAt: {
        type: Date,
        default: Date.now
    }
});

module.exports = mongoose.model('UserProfile', userProfileSchema);