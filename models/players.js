const mongoose = require('mongoose');

const playerSchema = new mongoose.Schema({
    nickname: {
        type: String,
        trim: true,
    },
    socketID: {
        type: String,
    },
    votes: {
        type: Number,
        default: 0,
    },
    answered: {
        type: Boolean,
        default: false,
    },
    playerAnswer: {
        //require: true,
        type: String,
        default: "",
    },
    voteused: {
        type: Boolean,
        default: false,
    }
});

module.exports = playerSchema;