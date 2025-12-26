// Achievement System

const achievements = [
    {
        id: 'first_craving',
        name: 'First Victory',
        icon: '🎯',
        description: 'Resist your first craving',
        condition: (stats) => stats.cravingsResisted >= 1,
        xpReward: 50
    },
    {
        id: 'five_cravings',
        name: 'Warrior',
        icon: '⚔️',
        description: 'Resist 5 cravings',
        condition: (stats) => stats.cravingsResisted >= 5,
        xpReward: 100
    },
    {
        id: 'ten_cravings',
        name: 'Champion',
        icon: '🏆',
        description: 'Resist 10 cravings',
        condition: (stats) => stats.cravingsResisted >= 10,
        xpReward: 200
    },
    {
        id: 'one_day',
        name: 'Day One',
        icon: '☀️',
        description: 'Stay smoke-free for 1 day',
        condition: (stats) => stats.daysSmokeFree >= 1,
        xpReward: 100
    },
    {
        id: 'one_week',
        name: 'Week Warrior',
        icon: '📅',
        description: 'Stay smoke-free for 1 week',
        condition: (stats) => stats.daysSmokeFree >= 7,
        xpReward: 300
    },
    {
        id: 'one_month',
        name: 'Monthly Master',
        icon: '🌙',
        description: 'Stay smoke-free for 1 month',
        condition: (stats) => stats.daysSmokeFree >= 30,
        xpReward: 500
    },
    {
        id: 'level_5',
        name: 'Rising Star',
        icon: '⭐',
        description: 'Reach Level 5',
        condition: (stats) => stats.level >= 5,
        xpReward: 150
    },
    {
        id: 'level_10',
        name: 'Zen Master',
        icon: '🧘',
        description: 'Reach Level 10',
        condition: (stats) => stats.level >= 10,
        xpReward: 300
    },
    {
        id: 'save_100',
        name: 'Saver',
        icon: '💵',
        description: 'Save $100',
        condition: (stats) => stats.moneySaved >= 100,
        xpReward: 200
    },
    {
        id: 'save_500',
        name: 'Investor',
        icon: '💰',
        description: 'Save $500',
        condition: (stats) => stats.moneySaved >= 500,
        xpReward: 400
    },
    {
        id: 'breath_master',
        name: 'Breath Master',
        icon: '🌬️',
        description: 'Complete Breath Flow 10 times',
        condition: (stats) => stats.gamesPlayed.breathFlow >= 10,
        xpReward: 250
    },
    {
        id: 'zen_seeker',
        name: 'Zen Seeker',
        icon: '🔷',
        description: 'Complete Zen Patterns 10 times',
        condition: (stats) => stats.gamesPlayed.zenPatterns >= 10,
        xpReward: 250
    }
];

// XP and Leveling System
class LevelSystem {
    static getXPForLevel(level) {
        // XP required increases with each level
        return Math.floor(100 * Math.pow(1.5, level - 1));
    }

    static getLevelFromXP(xp) {
        let level = 1;
        let totalXP = 0;

        while (totalXP + this.getXPForLevel(level) <= xp) {
            totalXP += this.getXPForLevel(level);
            level++;
        }

        return {
            level: level,
            currentXP: xp - totalXP,
            xpForNextLevel: this.getXPForLevel(level)
        };
    }

    static addXP(currentXP, xpToAdd) {
        const newXP = currentXP + xpToAdd;
        const oldLevel = this.getLevelFromXP(currentXP).level;
        const newLevel = this.getLevelFromXP(newXP).level;

        return {
            newXP: newXP,
            leveledUp: newLevel > oldLevel,
            newLevel: newLevel
        };
    }
}

// Check for newly unlocked achievements
function checkAchievements(stats, unlockedAchievements) {
    const newlyUnlocked = [];

    achievements.forEach(achievement => {
        if (!unlockedAchievements.includes(achievement.id)) {
            if (achievement.condition(stats)) {
                newlyUnlocked.push(achievement);
                unlockedAchievements.push(achievement.id);
            }
        }
    });

    return newlyUnlocked;
}

// Get achievement by ID
function getAchievement(id) {
    return achievements.find(a => a.id === id);
}
