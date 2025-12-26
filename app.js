// Main Application Logic

class CravingCombatApp {
    constructor() {
        this.currentScreen = 'onboarding';
        this.currentGame = null;
        this.gameInstance = null;
        this.particleSystem = null;

        // User data
        this.userData = {
            quitDate: null,
            cigCost: 0,
            cigsPerDay: 0,
            totalXP: 0,
            level: 1,
            cravingsResisted: 0,
            unlockedAchievements: [],
            gamesPlayed: {
                breathFlow: 0,
                zenPatterns: 0,
                focusOrb: 0
            }
        };

        this.init();
    }

    init() {
        // Load saved data
        this.loadData();

        // Initialize particle background
        this.particleSystem = new ParticleSystem('particles-bg');

        // Set up event listeners
        this.setupEventListeners();

        // Show appropriate screen
        if (this.userData.quitDate) {
            this.showScreen('dashboard');
            this.updateDashboard();
        } else {
            this.showScreen('onboarding');
        }

        // Update stats every minute
        setInterval(() => {
            if (this.currentScreen === 'dashboard') {
                this.updateDashboard();
            }
        }, 60000);
    }

    setupEventListeners() {
        // Onboarding
        document.getElementById('start-journey').addEventListener('click', () => {
            this.handleOnboarding();
        });

        // Craving button
        document.getElementById('craving-btn').addEventListener('click', () => {
            this.showScreen('games');
        });

        // Navigation
        document.querySelectorAll('.nav-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const screen = e.currentTarget.dataset.screen;
                this.showScreen(screen);

                // Update active state
                document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
                e.currentTarget.classList.add('active');
            });
        });

        // Back buttons
        document.getElementById('back-to-dashboard').addEventListener('click', () => {
            this.showScreen('dashboard');
        });

        document.getElementById('back-from-settings').addEventListener('click', () => {
            this.showScreen('dashboard');
        });

        document.getElementById('exit-game').addEventListener('click', () => {
            if (this.gameInstance) {
                this.gameInstance.isRunning = false;
            }
            this.showScreen('games');
        });

        document.getElementById('back-to-dashboard-complete').addEventListener('click', () => {
            this.showScreen('dashboard');
            this.updateDashboard();
        });

        // Game selection
        document.querySelectorAll('.game-card').forEach(card => {
            card.addEventListener('click', (e) => {
                const gameType = e.currentTarget.dataset.game;
                this.startGame(gameType);
            });
        });

        // Settings
        document.getElementById('save-settings').addEventListener('click', () => {
            this.saveSettings();
        });

        document.getElementById('reset-data').addEventListener('click', () => {
            if (confirm('Are you sure? This will erase all your progress!')) {
                this.resetData();
            }
        });
    }

    handleOnboarding() {
        const quitDate = document.getElementById('quit-date').value;
        const cigCost = parseFloat(document.getElementById('cig-cost').value);
        const cigsPerDay = parseInt(document.getElementById('cigs-per-day').value);

        if (!quitDate || !cigCost || !cigsPerDay) {
            alert('Please fill in all fields');
            return;
        }

        this.userData.quitDate = quitDate;
        this.userData.cigCost = cigCost;
        this.userData.cigsPerDay = cigsPerDay;

        this.saveData();
        this.showScreen('dashboard');
        this.updateDashboard();
    }

    showScreen(screenName) {
        // Hide all screens
        document.querySelectorAll('.screen').forEach(screen => {
            screen.classList.remove('active');
        });

        // Show target screen
        document.getElementById(`${screenName}-screen`).classList.add('active');
        this.currentScreen = screenName;

        // Update settings if showing settings screen
        if (screenName === 'settings') {
            this.populateSettings();
        }
    }

    updateDashboard() {
        const stats = this.calculateStats();

        // Update stats display
        document.getElementById('time-smoke-free').textContent = stats.timeSmokeFree;
        document.getElementById('money-saved').textContent = `$${stats.moneySaved.toFixed(2)}`;
        document.getElementById('cigs-not-smoked').textContent = stats.cigsNotSmoked;
        document.getElementById('current-streak').textContent = stats.daysSmokeFree;
        document.getElementById('cravings-resisted').textContent = this.userData.cravingsResisted;

        // Update level
        const levelInfo = LevelSystem.getLevelFromXP(this.userData.totalXP);
        this.userData.level = levelInfo.level;
        document.getElementById('user-level').textContent = levelInfo.level;

        // Update XP bar
        const xpPercent = (levelInfo.currentXP / levelInfo.xpForNextLevel) * 100;
        document.getElementById('xp-fill').style.width = `${xpPercent}%`;
        document.getElementById('xp-text').textContent =
            `${levelInfo.currentXP} / ${levelInfo.xpForNextLevel} XP`;

        // Update milestones
        this.updateMilestones();

        // Update achievements
        this.updateAchievements(stats);
    }

    calculateStats() {
        if (!this.userData.quitDate) {
            return {
                timeSmokeFree: '0d 0h',
                moneySaved: 0,
                cigsNotSmoked: 0,
                daysSmokeFree: 0
            };
        }

        const now = new Date();
        const quitDate = new Date(this.userData.quitDate);
        const timeDiff = now - quitDate;

        const days = Math.floor(timeDiff / (1000 * 60 * 60 * 24));
        const hours = Math.floor((timeDiff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));

        const cigsNotSmoked = Math.floor((timeDiff / (1000 * 60 * 60 * 24)) * this.userData.cigsPerDay);
        const packsNotSmoked = cigsNotSmoked / 20;
        const moneySaved = packsNotSmoked * this.userData.cigCost;

        return {
            timeSmokeFree: `${days}d ${hours}h`,
            moneySaved: moneySaved,
            cigsNotSmoked: cigsNotSmoked,
            daysSmokeFree: days
        };
    }

    updateMilestones() {
        const list = document.getElementById('milestones-list');
        list.innerHTML = '';

        healthMilestones.forEach(milestone => {
            const achieved = isMilestoneAchieved(milestone, this.userData.quitDate);

            const div = document.createElement('div');
            div.className = `milestone ${achieved ? 'achieved' : ''}`;
            div.innerHTML = `
                <div class="milestone-icon">${milestone.icon}</div>
                <div class="milestone-content">
                    <div class="milestone-time">${milestone.title}</div>
                    <div class="milestone-desc">${milestone.description}</div>
                </div>
            `;

            list.appendChild(div);
        });
    }

    updateAchievements(stats) {
        const currentStats = {
            ...stats,
            cravingsResisted: this.userData.cravingsResisted,
            level: this.userData.level,
            gamesPlayed: this.userData.gamesPlayed
        };

        const newAchievements = checkAchievements(currentStats, this.userData.unlockedAchievements);

        // Award XP for new achievements
        newAchievements.forEach(achievement => {
            this.addXP(achievement.xpReward);
        });

        // Update display
        const grid = document.getElementById('achievements-grid');
        grid.innerHTML = '';

        achievements.forEach(achievement => {
            const unlocked = this.userData.unlockedAchievements.includes(achievement.id);

            const div = document.createElement('div');
            div.className = `achievement ${unlocked ? 'unlocked' : 'locked'}`;
            div.title = achievement.description;
            div.innerHTML = `
                <div class="achievement-icon">${achievement.icon}</div>
                <div class="achievement-name">${achievement.name}</div>
            `;

            grid.appendChild(div);
        });

        this.saveData();
    }

    startGame(gameType) {
        this.currentGame = gameType;
        this.showScreen('gameplay');

        const canvas = document.getElementById('game-canvas');
        const titleEl = document.getElementById('game-title');
        const instructionsEl = document.getElementById('game-instructions');

        const onComplete = (xp) => {
            this.handleGameComplete(gameType, xp);
        };

        // Create game instance
        switch (gameType) {
            case 'breath-flow':
                titleEl.textContent = 'Breath Flow';
                this.gameInstance = new BreathFlowGame(canvas, onComplete);
                break;
            case 'zen-patterns':
                titleEl.textContent = 'Zen Patterns';
                this.gameInstance = new ZenPatternsGame(canvas, onComplete);
                break;
            case 'focus-orb':
                titleEl.textContent = 'Focus Orb';
                this.gameInstance = new FocusOrbGame(canvas, onComplete);
                break;
        }

        instructionsEl.textContent = this.gameInstance.getInstructions();

        // Update timer
        const timerInterval = setInterval(() => {
            if (this.gameInstance && this.gameInstance.isRunning) {
                document.getElementById('game-timer').textContent =
                    this.gameInstance.getTimeRemaining();
            } else {
                clearInterval(timerInterval);
            }
        }, 1000);
    }

    handleGameComplete(gameType, xp) {
        // Update stats
        this.userData.cravingsResisted++;

        // Track game plays
        const gameKey = gameType.replace(/-([a-z])/g, (g) => g[1].toUpperCase());
        this.userData.gamesPlayed[gameKey]++;

        // Add XP
        const result = this.addXP(xp);

        // Show completion screen
        this.showScreen('complete');
        document.getElementById('xp-earned').textContent = `+${xp}`;
        document.getElementById('total-resisted').textContent = this.userData.cravingsResisted;

        // Show level up notification if applicable
        if (result.leveledUp) {
            const notification = document.getElementById('level-up-notification');
            notification.style.display = 'block';
            document.getElementById('new-level').textContent = result.newLevel;
        } else {
            document.getElementById('level-up-notification').style.display = 'none';
        }

        this.saveData();
    }

    addXP(amount) {
        const result = LevelSystem.addXP(this.userData.totalXP, amount);
        this.userData.totalXP = result.newXP;
        this.userData.level = result.newLevel;
        this.saveData();
        return result;
    }

    populateSettings() {
        document.getElementById('settings-quit-date').value = this.userData.quitDate || '';
        document.getElementById('settings-cig-cost').value = this.userData.cigCost || '';
        document.getElementById('settings-cigs-per-day').value = this.userData.cigsPerDay || '';
    }

    saveSettings() {
        this.userData.quitDate = document.getElementById('settings-quit-date').value;
        this.userData.cigCost = parseFloat(document.getElementById('settings-cig-cost').value);
        this.userData.cigsPerDay = parseInt(document.getElementById('settings-cigs-per-day').value);

        this.saveData();
        alert('Settings saved!');
        this.showScreen('dashboard');
        this.updateDashboard();
    }

    saveData() {
        localStorage.setItem('cravingCombatData', JSON.stringify(this.userData));
    }

    loadData() {
        const saved = localStorage.getItem('cravingCombatData');
        if (saved) {
            this.userData = JSON.parse(saved);
        }
    }

    resetData() {
        localStorage.removeItem('cravingCombatData');
        location.reload();
    }
}

// Initialize app when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    window.app = new CravingCombatApp();
});
