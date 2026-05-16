const mongoose = require('mongoose');

const testerStatsSchema = new mongoose.Schema({

    testerId: {
        type: String,
        required: true,
        unique: true
    },

    totalTests: {
        type: Number,
        default: 0
    },

    acceptedTests: {
        type: Number,
        default: 0
    },

    rejectedTests: {
        type: Number,
        default: 0
    },

    lastActive: {
        type: Date,
        default: Date.now
    },

    gamemodeStats: {
        sword: {
            type: Number,
            default: 0
        },

        crystal: {
            type: Number,
            default: 0
        },

        axe: {
            type: Number,
            default: 0
        },

        nethpot: {
            type: Number,
            default: 0
        },

        smp: {
            type: Number,
            default: 0
        },

        mace: {
            type: Number,
            default: 0
        },

        spear: {
            type: Number,
            default: 0
        }
    }
});

module.exports = mongoose.model('TesterStats', testerStatsSchema);