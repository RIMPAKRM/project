import mongoose from "mongoose";

const gameSchema = new mongoose.Schema({
    title: {
        type: String,
        required: true,
        trim: true,
    },
    platform: {
        type: String,
        required: true,
        enum: ['PC', 'PlayStation', 'Xbox', 'Nintendo Switch', 'Mobile']
    },
    status: {
        type: String,
        required: true,
        enum: ['Backlog', 'In Progress', 'Completed', 'Dropped'],
        default: 'Backlog'
    },
    rating: {
        type: Number,
        min: 1,
        max: 10,
        default: 10
    },
    owner: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    }

})

export const Game = mongoose.model("Game", gameSchema);