import mongoose from "mongoose";
import { User } from "./User.js";

const notificationSchema = new mongoose.Schema({
    ObjectId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true,
    },
    message: {
        type: String,
        required: true,
    },
    isRead: {
        type: Boolean,
        default: false,
    },
    createdAt: {
        type: Date,
        default: Date.now,
    }
}, {
    timestamps: true,
});

export const Notification = mongoose.model("Notification", notificationSchema);