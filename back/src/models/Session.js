import mongoose from "mongoose";
import { User } from "./User.js";

const sessionSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User"
    },
    refreshToken: {
        type: String,
        required: true,
    },
    userAgent: {
        type: String,
    },
    ip: {
        type: String,
    },
    lastActive: {
        type: Date,
        default: Date.now,
    },
    isBlocked: {
        type: Boolean,
        default: false,
    }
}, {
    timestamps: true,
});

export const Session = mongoose.model("Session", sessionSchema);