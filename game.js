/**
 * Horole Brawl Q&A - Game Logic
 */

const CONFIG = {
    ARENAS: {
        forest: 'assets/forest_arena.png',
        volcano: 'assets/volcano_arena.png',
        crystal: 'assets/crystal_arena.png'
    },
    EPISODE_SEQUENCE: ['episode1', 'episode2', 'episode3', 'episode4']
};

const STORY_DATA = {
    episode1: {
        panels: [
            'assets/panel (1).png',
            'assets/panel (2).png',
            'assets/panel (3).png',
            'assets/panel (4).png',
            'assets/panel (5).png',
            'assets/panel (6).png',
            'assets/panel (7).png'
        ],
        questions: [
            {
                text: "'This is not who you are Ben 10!' said...",
                options: ["Grandpa Max", "Tetrax", "Villgax", "Kevin 11", "Gwen Tennyson"],
                correctIndex: 4
            },
            {
                text: "'You know who I am and I know who you are Benjimin Tennyson!' said...",
                options: ["Grandpa Max", "Tetrax", "Villgax", "Kevin 11", "Forever Knight"],
                correctIndex: 2
            }
        ],
        winMessage: 'New Memory Unlocked.',
        loseMessage: 'Memory Loss.'
    },
    episode2: {
        panels: [
            'assets/panel (8).png',
            'assets/panel (9).png',
            'assets/panel (10).png',
            'assets/panel (11).png',
            'assets/panel (12).png',
            'assets/panel (13).png',
            'assets/panel (14).png'
        ],
        questions: [
            {
                text: "Im nothing without the watch, if i can't go hero then I'm nothing but Zero!said...",
                options: ["Grandpa Max", "Ben Tennyson", "Albedo", "Kevin 11", "Gwen Tennyson"],
                correctIndex: 1
            },
            {
                text: "Who is your Hero? Said by...",
                options: ["Gwen", "Kevin", "Ben", "Julie", "Cooper"],
                correctIndex: 2
            }
        ],
        winMessage: 'New Memory Unlocked.',
        loseMessage: 'Memory Loss.'
    },
    episode3: {
        panels: [
            'assets/panel (15).png',
            'assets/panel (16).png',
            'assets/panel (17).png',
            'assets/panel (18).png',
            'assets/panel (19).png',
            'assets/panel (20).png',
            'assets/panel (21).png'
        ],
        questions: [
            {
                text: "'Weldone done kiddo, you make this old man proud!' Was said By...",
                options: ["Grandpa Max", "Tetrax", "Villgax", "Kevin", "Gwen Tennyson"],
                correctIndex: 1
            }
        ],
        winMessage: 'The old man seems to trust you, Saving memory...',
        loseMessage: 'New Memory Lost...'
    },
    episode4: {
        panels: [
            'assets/panel (22).png',
            'assets/panel (23).png',
            'assets/panel (24).png',
            'assets/panel (25).png',
            'assets/panel (27).png'
        ],
        questions: [
            {
                text: "Who is Grandpa Max?",
                options: ["Bens Grandfather", "Bens Uncle", "Bens Father", "Bens Brother"],
                correctIndex: 1
            }
        ],
        winMessage: 'New Memory Unlocked... for now.',
        loseMessage: 'Failed to Remember.'
    }
};

class Game {
    constructor() {
        this.gameActive = false;
        this.currentQuestionIndex = 0;

        // Story tracking
        this.currentEpisode = 'episode1';

        this.initDOM();
        this.initEvents();

        if (this.introPage) {
            this.startIntro();
        }
    }

    initDOM() {
        this.introPage = document.getElementById('intro-page');
        this.introTitle = document.getElementById('intro-title');
        this.landingPage = document.getElementById('landing-page');
        this.comicPage = document.getElementById('comic-page');
        this.gamePage = document.getElementById('game-page');

        this.comicContainer = document.getElementById('comic-container');
        this.fightBtn = document.getElementById('fight-btn');
        this.startBtn = document.getElementById('start-story-btn');
        this.saveBtn = document.getElementById('save-game-btn');
        this.resetBtn = document.getElementById('reset-game-btn');
        this.musicBtn = document.getElementById('toggle-music-btn');
        this.bgMusic = document.getElementById('bg-music');

        // Q&A DOM
        this.qaQuestionText = document.getElementById('qa-question-text');
        this.qaOptionsContainer = document.getElementById('qa-options-container');
        this.qaProgress = document.getElementById('qa-progress');

        this.continueStoryBtn = document.getElementById('continue-story-btn');
        this.saveProgressBtn = document.getElementById('save-progress-btn');
        this.gameOverMessage = document.getElementById('game-over-message');
        this.victoryGraphic = document.getElementById('victory-graphic');
    }

    initEvents() {
        this.startBtn.addEventListener('click', () => {
            if (this.bgMusic && this.bgMusic.paused && this.musicBtn.textContent === 'Music: On') {
                this.bgMusic.play();
            }
            this.startComic();
        });

        this.fightBtn.addEventListener('click', () => this.startQA());

        if (this.continueStoryBtn) {
            this.continueStoryBtn.addEventListener('click', () => this.nextEpisode());
        }

        if (this.victoryGraphic) {
            this.victoryGraphic.addEventListener('click', () => {
                if (this.continueStoryBtn.style.display !== 'none') {
                    this.nextEpisode();
                }
            });
        }

        if (this.saveProgressBtn) {
            this.saveProgressBtn.addEventListener('click', () => {
                const currentIndex = CONFIG.EPISODE_SEQUENCE.indexOf(this.currentEpisode);
                let nextEp = this.currentEpisode;
                if (currentIndex < CONFIG.EPISODE_SEQUENCE.length - 1) {
                    nextEp = CONFIG.EPISODE_SEQUENCE[currentIndex + 1];
                }
                const state = { currentEpisode: nextEp };
                localStorage.setItem('lastCardRPG', JSON.stringify(state));
                alert('Game progress saved! You can safely return to the menu.');
            });
        }

        const replayBtn = document.getElementById('replay-btn');
        if (replayBtn) {
            replayBtn.addEventListener('click', () => {
                document.getElementById('game-over-screen').style.display = 'none';
                this.startQA();
            });
        }

        if (this.musicBtn) {
            this.musicBtn.addEventListener('click', () => {
                if (this.bgMusic.paused) {
                    this.bgMusic.play().catch(e => console.log(e));
                    this.musicBtn.textContent = 'Music: On';
                } else {
                    this.bgMusic.pause();
                    this.musicBtn.textContent = 'Music: Off';
                }
            });
        }

        if (this.saveBtn) {
            this.saveBtn.addEventListener('click', () => {
                const state = { currentEpisode: this.currentEpisode };
                localStorage.setItem('lastCardRPG', JSON.stringify(state));
                alert('Progress saved successfully!');
            });
        }

        if (this.resetBtn) {
            this.resetBtn.addEventListener('click', () => {
                if (confirm("Are you sure you want to reset all progress?")) {
                    localStorage.removeItem('lastCardRPG');
                    this.currentEpisode = 'episode1';
                    this.startBtn.textContent = 'Start Story';
                    alert('Progress reset.');
                }
            });
        }
        const saved = localStorage.getItem('lastCardRPG');
        if (saved) {
            try {
                const state = JSON.parse(saved);
                if (state.currentEpisode) {
                    this.currentEpisode = state.currentEpisode;
                    if (this.startBtn) this.startBtn.textContent = 'Continue Story';
                }
            } catch (e) { }
        }

        // Scroll behavior for Return to Menu button
        this.lastScrollY = window.scrollY;
        window.addEventListener('scroll', () => {
            const returnBtn = document.querySelector('.return-menu-btn');
            if (!returnBtn) return;

            const currentScrollY = window.scrollY;
            const threshold = 100;

            if (currentScrollY > this.lastScrollY && currentScrollY > threshold) {
                // Scrolling down - hide
                if (window.innerWidth <= 768) {
                    returnBtn.style.transform = 'translate(-50%, 100px)';
                } else {
                    returnBtn.style.transform = 'translateY(-100px)';
                }
                returnBtn.style.opacity = '0';
            } else {
                // Scrolling up - show
                if (window.innerWidth <= 768) {
                    returnBtn.style.transform = 'translateX(-50%)';
                } else {
                    returnBtn.style.transform = 'translateY(0)';
                }
                returnBtn.style.opacity = '1';
            }
            this.lastScrollY = currentScrollY;
        });
    }

    startIntro() {
        this.introTitle.classList.add('glitch-in');

        setTimeout(() => {
            this.introTitle.classList.remove('glitch-in');
            this.introTitle.classList.add('glitch-out');
        }, 2000);

        setTimeout(() => {
            this.introPage.style.display = 'none';
            this.landingPage.style.display = 'flex';
            setTimeout(() => {
                this.landingPage.style.transition = 'opacity 0.8s ease';
                this.landingPage.style.opacity = '1';
            }, 50);
        }, 2800);
    }

    startComic() {
        this.landingPage.style.opacity = '0';
        if (this.gamePage && this.gamePage.style.display !== 'none') {
            this.gamePage.style.opacity = '0';
            this.gamePage.style.transition = 'opacity 0.8s ease';
        }

        setTimeout(() => {
            this.landingPage.style.display = 'none';
            if (this.gamePage) this.gamePage.style.display = 'none';

            this.comicPage.style.display = 'flex';

            setTimeout(() => {
                this.comicPage.style.transition = 'opacity 0.8s ease';
                this.comicPage.style.opacity = '1';
            }, 50);

            this.loadComicPanels(this.currentEpisode);
        }, 800);
    }

    loadComicPanels(episodeKey) {
        this.comicContainer.innerHTML = '';
        this.fightBtn.style.display = 'none';

        const data = STORY_DATA[episodeKey];

        data.panels.forEach((src, index) => {
            const img = document.createElement('img');
            img.src = src;
            img.className = 'comic-panel';
            this.comicContainer.appendChild(img);

            setTimeout(() => {
                img.classList.add('visible');
            }, 500 + (index * 800));
        });

        setTimeout(() => {
            this.fightBtn.style.display = 'inline-block';
            this.fightBtn.style.animation = 'fadeInDown 1s ease-out forwards';
        }, 500 + (data.panels.length * 800) + 1000);
    }

    startQA() {
        this.comicPage.style.opacity = '0';
        this.comicPage.style.transition = 'opacity 0.8s ease';

        setTimeout(() => {
            this.comicPage.style.display = 'none';
            this.gamePage.style.display = 'block';
            this.gamePage.style.opacity = '0';

            setTimeout(() => {
                this.gamePage.style.transition = 'opacity 1s ease';
                this.gamePage.style.opacity = '1';
            }, 100);

            this.currentQuestionIndex = 0;
            this.gameActive = true;
            this.loadQuestion();
        }, 800);
    }

    loadQuestion() {
        const episodeData = STORY_DATA[this.currentEpisode];
        const questions = episodeData.questions;

        if (this.currentQuestionIndex >= questions.length) {
            this.endGame(true); // Player won the episode
            return;
        }

        const currentQ = questions[this.currentQuestionIndex];

        this.qaProgress.textContent = `Question ${this.currentQuestionIndex + 1} / ${questions.length}`;
        this.qaQuestionText.textContent = currentQ.text;

        this.qaOptionsContainer.innerHTML = '';
        currentQ.options.forEach((optText, index) => {
            const btn = document.createElement('button');
            btn.className = 'qa-option-btn';
            btn.textContent = optText;
            btn.addEventListener('click', () => this.checkAnswer(index));
            this.qaOptionsContainer.appendChild(btn);
        });
    }

    checkAnswer(selectedIndex) {
        if (!this.gameActive) return;

        const episodeData = STORY_DATA[this.currentEpisode];
        const currentQ = episodeData.questions[this.currentQuestionIndex];

        if (selectedIndex === currentQ.correctIndex) {
            // Correct answer
            this.currentQuestionIndex++;
            this.loadQuestion();
        } else {
            // Wrong answer - sudden death
            this.endGame(false);
        }
    }

    endGame(isWin) {
        this.gameActive = false;

        const gameOverScreen = document.getElementById('game-over-screen');
        gameOverScreen.style.display = 'flex';

        const victoryGraphic = document.getElementById('victory-graphic');
        const defeatGraphic = document.getElementById('defeat-graphic');
        const victoryReturn = document.getElementById('victory-return-btn');
        const defeatReturn = document.getElementById('defeat-return-btn');
        const replayBtn = document.getElementById('replay-btn');
        const saveProgressBtn = document.getElementById('save-progress-btn');

        if (isWin) {
            if (victoryGraphic) victoryGraphic.style.display = 'block';
            if (defeatGraphic) defeatGraphic.style.display = 'none';
            if (replayBtn) replayBtn.style.display = 'none';
            if (defeatReturn) defeatReturn.style.display = 'none';
            if (saveProgressBtn) saveProgressBtn.style.display = 'block';

            if (this.gameOverMessage) {
                this.gameOverMessage.textContent = STORY_DATA[this.currentEpisode].winMessage || "Victory!";
            }

            const currentIndex = CONFIG.EPISODE_SEQUENCE.indexOf(this.currentEpisode);
            if (currentIndex < CONFIG.EPISODE_SEQUENCE.length - 1) {
                this.continueStoryBtn.style.display = 'block';
                if (victoryReturn) victoryReturn.style.display = 'block';
            } else {
                this.continueStoryBtn.style.display = 'none';
                if (victoryReturn) victoryReturn.style.display = 'block';
                if (this.gameOverMessage) this.gameOverMessage.textContent = "The journey is over... for now.";
            }
        } else {
            if (victoryGraphic) victoryGraphic.style.display = 'none';
            if (defeatGraphic) defeatGraphic.style.display = 'block';
            this.continueStoryBtn.style.display = 'none';
            if (victoryReturn) victoryReturn.style.display = 'none';
            if (saveProgressBtn) saveProgressBtn.style.display = 'none';

            if (this.gameOverMessage) {
                this.gameOverMessage.textContent = STORY_DATA[this.currentEpisode].loseMessage || "Defeat...";
            }

            if (replayBtn) replayBtn.style.display = 'block';
            if (defeatReturn) defeatReturn.style.display = 'block';
        }
    }

    nextEpisode() {
        const currentIndex = CONFIG.EPISODE_SEQUENCE.indexOf(this.currentEpisode);
        if (currentIndex < CONFIG.EPISODE_SEQUENCE.length - 1) {
            this.currentEpisode = CONFIG.EPISODE_SEQUENCE[currentIndex + 1];

            // Hide game over screen
            document.getElementById('game-over-screen').style.display = 'none';

            if (this.gameOverMessage) this.gameOverMessage.textContent = "";

            // Go back to comic reader for new episode
            this.startComic();

            // Save progress
            const state = { currentEpisode: this.currentEpisode };
            localStorage.setItem('lastCardRPG', JSON.stringify(state));
        }
    }
}

// Start Game
window.addEventListener('DOMContentLoaded', () => {
    window.game = new Game();
});
