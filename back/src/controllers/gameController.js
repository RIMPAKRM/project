import { Game } from '../models/Game.js';
import { titleSchema, platformSchema, ratingSchema } from '../urls/gameSchema.js';

export const createGame = async (req, res) => {
    try {
        const ownerId = req.user._id;
        await titleSchema.parseAsync(req.body.title);
        await platformSchema.parseAsync(req.body.platform);
        await ratingSchema.parseAsync(req.body.rating);
        const game = await Game.create({ ...req.body, owner: ownerId });
        return res.status(201).json({ game });
    } catch (error) {
        console.error(error.message);
        if (error.errors) {
            return res.status(400).json({ error: error.errors, message: error.message });
        }
        return res.status(400).json({ error: error.message, message: error.message });
    }
}

export const getGames = async (req, res) => {
    try {
        const ownerId = req.user._id;
        const games = await Game.find({ owner: ownerId });
        return res.status(200).json({ games });
    } catch (error) {
        console.error(error.message);
        return res.status(400).json({ error: error.message, message: error.message });
    }
}

export const redactGame = async (req, res) => {
    try {
        const ownerId = req.user._id;
        const gameId = req.params.id;
        const game = await Game.findOne({ _id: gameId, owner: ownerId });
        if (ownerId.toString() !== game.owner.toString()) {
            return res.status(403).json({ error: 'ОТКАЗАНО!' });
        }
        if (!game) {
            return res.status(404).json({ error: 'Game not found' });
        }
        await titleSchema.parseAsync(req.body.title);
        await platformSchema.parseAsync(req.body.platform);
        await ratingSchema.parseAsync(req.body.rating);
        game.title = req.body.title;
        game.platform = req.body.platform;
        game.rating = req.body.rating;
        await game.save();
        return res.status(200).json({ game });
    } catch (error) {
        console.error(error.message);
        if (error.errors) {
            return res.status(400).json({ error: error.errors, message: error.message });
        }
        return res.status(400).json({ error: error.message, message: error.message });
    }
}

export const deleteGame = async (req, res) => {
    try {
        const ownerId = req.user._id;
        const gameId = req.params.id;
        const game = await Game.findOneAndDelete({ _id: gameId, owner: ownerId });
        if (ownerId.toString() !== game.owner.toString()) {
            return res.status(403).json({ error: 'ОТКАЗАНО!' });
        }
        if (!game) {
            return res.status(404).json({ error: 'Game not found' });
        }
        return res.status(200).json({ game });
    } catch (error) {
        console.error(error.message);
        return res.status(400).json({ error: error.message, message: error.message });
    }
}