const mongoose = require('mongoose');
const playerSchema = require('./players');

const roomSchema = new mongoose.Schema({
    maxplayers: {
        type: Number,
        min: 3,
        max: 20,
    },
    maxtime: {
        type: Number,
        default: 2,
    },
    topic: {
        type: [Boolean],
        default: [
            false,
            true,
            true,
            true,
            false,
            false,
            false,
            false,
            false,
            false,
        ]
    },
    players: [playerSchema],
    isJoin: {
        type: Boolean,
        default: true,
    },
    liarnumb: {
        type: Number,
        default: 1,
    },
    liars: [playerSchema],
});

const roomModel = mongoose.model('Room', roomSchema);
module.exports = roomModel;