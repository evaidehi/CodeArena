// Central XP and level configuration for CodeArena.

const XP_PER_LEVEL = 200;

function levelForXp(xp) {
    const safeXp = Math.max(0, Number(xp) || 0);
    return Math.floor(safeXp / XP_PER_LEVEL) + 1;
}

function nextLevelXp(level) {
    const safeLevel = Math.max(1, Number(level) || 1);
    return safeLevel * XP_PER_LEVEL;
}

module.exports = {
    XP_PER_LEVEL,
    levelForXp,
    nextLevelXp
};
