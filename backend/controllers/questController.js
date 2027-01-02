const { getTodayDailyChallenge } = require("../services/dailyService");
const {
    listQuestsForUser,
    claimQuestReward,
    claimDailyAllBonus,
    listAchievementsForUser
} = require("../services/questService");

async function listQuests(req, res) {
    try {
        const data = await listQuestsForUser(req.user ? req.user.id : null);
        return res.status(200).json(data);
    } catch (error) {
        console.error("List quests error:", error.message);
        return res.status(500).json({ error: "Could not load quests." });
    }
}

async function claim(req, res) {
    const questId = Number(req.params.id);
    if (!Number.isInteger(questId) || questId <= 0) {
        return res.status(400).json({ error: "Invalid quest id." });
    }

    try {
        const result = await claimQuestReward({ userId: req.user.id, questId });
        return res.status(200).json(result);
    } catch (error) {
        if (error.code === "NOT_FOUND") return res.status(404).json({ error: error.message });
        if (error.code === "NOT_COMPLETED") return res.status(400).json({ error: error.message });
        if (error.code === "ALREADY_CLAIMED") return res.status(409).json({ error: error.message });
        console.error("Claim quest error:", error.message);
        return res.status(500).json({ error: "Could not claim quest reward." });
    }
}

async function listAchievements(req, res) {
    try {
        const achievements = await listAchievementsForUser(req.user.id);
        return res.status(200).json({ achievements });
    } catch (error) {
        console.error("List achievements error:", error.message);
        return res.status(500).json({ error: "Could not load achievements." });
    }
}

async function dailyChallenge(req, res) {
    try {
        const challenge = await getTodayDailyChallenge(req.user ? req.user.id : null);
        return res.status(200).json({ challenge });
    } catch (error) {
        console.error("Daily challenge error:", error.message);
        return res.status(500).json({ error: "Could not load daily challenge." });
    }
}

async function claimBonus(req, res) {
    try {
        const result = await claimDailyAllBonus({ userId: req.user.id });
        return res.status(200).json(result);
    } catch (error) {
        if (error.code === "NOT_FOUND") return res.status(404).json({ error: error.message });
        if (error.code === "NOT_COMPLETED") return res.status(400).json({ error: error.message });
        if (error.code === "ALREADY_CLAIMED") return res.status(409).json({ error: error.message });
        console.error("Claim daily bonus error:", error.message);
        return res.status(500).json({ error: "Could not claim daily bonus." });
    }
}

module.exports = {
    listQuests,
    claim,
    claimBonus,
    listAchievements,
    dailyChallenge
};
