/**
 * NeonSnake Arcade - Premium Web Game Engine
 * Features: Web Audio synthesis, particle effects, game modes, snake skins, high-score memory.
 */

// --- Audio Synthesizer Engine (Web Audio API) ---
class AudioSynth {
    constructor() {
        this.ctx = null;
        this.enabled = true;
    }

    init() {
        if (!this.ctx) {
            this.ctx = new (window.AudioContext || window.webkitAudioContext)();
        }
    }

    toggle(state) {
        this.enabled = state;
    }

    playClick() {
        if (!this.enabled) return;
        this.init();
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.connect(gain);
        gain.connect(this.ctx.destination);

        osc.type = 'sine';
        osc.frequency.setValueAtTime(400, this.ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(100, this.ctx.currentTime + 0.05);

        gain.gain.setValueAtTime(0.1, this.ctx.currentTime);
        gain.gain.linearRampToValueAtTime(0.01, this.ctx.currentTime + 0.05);

        osc.start();
        osc.stop(this.ctx.currentTime + 0.05);
    }

    playEat() {
        if (!this.enabled) return;
        this.init();
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.connect(gain);
        gain.connect(this.ctx.destination);

        osc.type = 'triangle';
        osc.frequency.setValueAtTime(523.25, this.ctx.currentTime); // C5
        osc.frequency.exponentialRampToValueAtTime(1046.50, this.ctx.currentTime + 0.08); // C6

        gain.gain.setValueAtTime(0.15, this.ctx.currentTime);
        gain.gain.linearRampToValueAtTime(0.01, this.ctx.currentTime + 0.08);

        osc.start();
        osc.stop(this.ctx.currentTime + 0.08);
    }

    playGold() {
        if (!this.enabled) return;
        this.init();
        const now = this.ctx.currentTime;
        const notes = [523.25, 659.25, 783.99, 1046.50]; // C5, E5, G5, C6 arpeggio
        notes.forEach((freq, index) => {
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            osc.connect(gain);
            gain.connect(this.ctx.destination);

            osc.type = 'sine';
            osc.frequency.setValueAtTime(freq, now + index * 0.06);
            gain.gain.setValueAtTime(0.1, now + index * 0.06);
            gain.gain.linearRampToValueAtTime(0.001, now + index * 0.06 + 0.12);

            osc.start(now + index * 0.06);
            osc.stop(now + index * 0.06 + 0.12);
        });
    }

    playBuff() {
        if (!this.enabled) return;
        this.init();
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.connect(gain);
        gain.connect(this.ctx.destination);

        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(200, now);
        osc.frequency.exponentialRampToValueAtTime(800, now + 0.3);

        gain.gain.setValueAtTime(0.08, now);
        gain.gain.linearRampToValueAtTime(0.001, now + 0.3);

        osc.start();
        osc.stop(now + 0.3);
    }

    playDebuff() {
        if (!this.enabled) return;
        this.init();
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.connect(gain);
        gain.connect(this.ctx.destination);

        osc.type = 'triangle';
        osc.frequency.setValueAtTime(600, now);
        osc.frequency.exponentialRampToValueAtTime(150, now + 0.35);

        gain.gain.setValueAtTime(0.12, now);
        gain.gain.linearRampToValueAtTime(0.001, now + 0.35);

        osc.start();
        osc.stop(now + 0.35);
    }

    playCrash() {
        if (!this.enabled) return;
        this.init();
        const now = this.ctx.currentTime;

        // Custom retro crash sound (Low pitch drop with filter/distortion effect)
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.connect(gain);
        gain.connect(this.ctx.destination);

        osc.type = 'square';
        osc.frequency.setValueAtTime(180, now);
        osc.frequency.linearRampToValueAtTime(30, now + 0.5);

        gain.gain.setValueAtTime(0.2, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.5);

        osc.start();
        osc.stop(now + 0.5);
    }
}

const audio = new AudioSynth();

// --- Particle System ---
class Particle {
    constructor(x, y, color) {
        this.x = x;
        this.y = y;
        this.color = color;
        this.radius = Math.random() * 3 + 2;
        
        // Random velocity vector
        const angle = Math.random() * Math.PI * 2;
        const speed = Math.random() * 4 + 2;
        this.vx = Math.cos(angle) * speed;
        this.vy = Math.sin(angle) * speed;
        
        this.alpha = 1;
        this.decay = Math.random() * 0.03 + 0.02;
    }

    update() {
        this.x += this.vx;
        this.y += this.vy;
        this.vx *= 0.98; // Friction
        this.vy *= 0.98;
        this.alpha -= this.decay;
    }

    draw(ctx) {
        ctx.save();
        ctx.globalAlpha = this.alpha;
        ctx.shadowBlur = 10;
        ctx.shadowColor = this.color;
        ctx.fillStyle = this.color;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    }
}

// --- Game Engine Class ---
class Game {
    constructor() {
        this.canvas = document.getElementById('game-canvas');
        this.ctx = this.canvas.getContext('2d');
        
        // Grid setup
        this.gridSize = 20; // 20x20 grid
        this.cellSize = this.canvas.width / this.gridSize; // 30px per cell
        
        // Game states
        this.snake = [];
        this.direction = 'RIGHT';
        this.nextDirection = 'RIGHT';
        this.food = null; // {x, y, type: 'apple'|'golden'|'shield'|'haste'|'slow'}
        this.obstacles = []; // Array of {x, y}
        this.particles = [];
        this.score = 0;
        this.highScore = parseInt(localStorage.getItem('neonSnake_highScore')) || 0;
        this.applesEaten = 0;
        this.startTime = null;
        this.elapsedTime = 0;
        this.gameState = 'START'; // START, PLAYING, PAUSED, GAMEOVER
        
        // Settings
        this.gameMode = 'classic'; // classic, obstacles, speed
        this.skin = 'neon'; // neon, cyber, gold, rainbow
        this.baseSpeed = 130; // ms per tick
        this.currentSpeed = 130;
        this.applesUntilSpeedup = 5; // Speed Run mode variable
        
        // Active Buffs / Power-ups (duration in ms)
        this.buffs = {
            shield: { active: false, duration: 0, maxDuration: 6000, color: 'var(--neon-cyan)' },
            speed: { active: false, duration: 0, maxDuration: 6000, color: 'var(--neon-gold)' },
            slow: { active: false, duration: 0, maxDuration: 6000, color: 'var(--neon-green)' }
        };

        this.foodSpawnTimer = 0; // Speed Run mode food decay timer
        this.foodLifetime = 5000; // Food stays for 5s in speed run mode

        // Loop controls
        this.lastTime = 0;
        this.tickAccumulator = 0;

        this.bindEvents();
        this.updateLeaderboardUI();
    }

    bindEvents() {
        // Keyboard controls
        window.addEventListener('keydown', (e) => {
            const key = e.key.toUpperCase();
            
            // Prevent browser scrolling with arrow keys / space
            if (['ARROWUP', 'ARROWDOWN', 'ARROWLEFT', 'ARROWRIGHT', ' '].includes(e.key)) {
                e.preventDefault();
            }

            if (this.gameState === 'PLAYING') {
                if ((key === 'ARROWUP' || key === 'W') && this.direction !== 'DOWN') this.nextDirection = 'UP';
                if ((key === 'ARROWDOWN' || key === 'S') && this.direction !== 'UP') this.nextDirection = 'DOWN';
                if ((key === 'ARROWLEFT' || key === 'A') && this.direction !== 'RIGHT') this.nextDirection = 'LEFT';
                if ((key === 'ARROWRIGHT' || key === 'D') && this.direction !== 'LEFT') this.nextDirection = 'RIGHT';
                if (key === ' ' || e.key === 'Escape') this.pauseGame();
            } else if (this.gameState === 'PAUSED' && (key === ' ' || e.key === 'Escape')) {
                this.resumeGame();
            }
        });

        // Touch Control D-Pad
        const dpadIds = {
            'dpad-up': 'UP',
            'dpad-down': 'DOWN',
            'dpad-left': 'LEFT',
            'dpad-right': 'RIGHT'
        };

        Object.entries(dpadIds).forEach(([id, dir]) => {
            const btn = document.getElementById(id);
            const triggerDir = () => {
                if (this.gameState !== 'PLAYING') return;
                audio.playClick();
                if (dir === 'UP' && this.direction !== 'DOWN') this.nextDirection = 'UP';
                if (dir === 'DOWN' && this.direction !== 'UP') this.nextDirection = 'DOWN';
                if (dir === 'LEFT' && this.direction !== 'RIGHT') this.nextDirection = 'LEFT';
                if (dir === 'RIGHT' && this.direction !== 'LEFT') this.nextDirection = 'RIGHT';
            };
            btn.addEventListener('mousedown', triggerDir);
            btn.addEventListener('touchstart', (e) => {
                e.preventDefault();
                triggerDir();
            });
        });

        // Menu Overlays Action buttons
        document.getElementById('btn-start').addEventListener('click', () => {
            audio.playClick();
            this.startGame();
        });
        document.getElementById('btn-resume').addEventListener('click', () => {
            audio.playClick();
            this.resumeGame();
        });
        document.getElementById('btn-restart').addEventListener('click', () => {
            audio.playClick();
            this.startGame();
        });

        // Game Modes Selection
        document.querySelectorAll('.mode-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                audio.playClick();
                document.querySelectorAll('.mode-btn').forEach(b => b.classList.remove('active'));
                const modeBtn = e.target.closest('.mode-btn');
                modeBtn.classList.add('active');
                this.gameMode = modeBtn.dataset.mode;
                
                // Adjust parameters based on mode
                if (this.gameMode === 'speed') {
                    this.baseSpeed = 140;
                } else {
                    this.baseSpeed = 130;
                }
                
                if (this.gameState === 'START' || this.gameState === 'GAMEOVER') {
                    this.resetStats();
                    this.drawGridOverlay();
                }
            });
        });

        // Skin Customization
        document.querySelectorAll('.skin-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                audio.playClick();
                document.querySelectorAll('.skin-btn').forEach(b => b.classList.remove('active'));
                const skinBtn = e.target.closest('.skin-btn');
                skinBtn.classList.add('active');
                this.skin = skinBtn.dataset.skin;
            });
        });

        // Sound Toggle
        const soundBtn = document.getElementById('btn-sound-toggle');
        soundBtn.addEventListener('click', () => {
            audio.toggle(!audio.enabled);
            audio.playClick();
            if (audio.enabled) {
                soundBtn.textContent = 'ON';
                soundBtn.classList.remove('muted');
            } else {
                soundBtn.textContent = 'OFF';
                soundBtn.classList.add('muted');
            }
        });
    }

    startGame() {
        this.snake = [
            { x: 10, y: 10 },
            { x: 9, y: 10 },
            { x: 8, y: 10 }
        ];
        this.direction = 'RIGHT';
        this.nextDirection = 'RIGHT';
        this.score = 0;
        this.applesEaten = 0;
        this.startTime = Date.now();
        this.elapsedTime = 0;
        this.particles = [];
        this.obstacles = [];

        // Clear Buffs
        Object.keys(this.buffs).forEach(key => {
            this.buffs[key].active = false;
            this.buffs[key].duration = 0;
        });

        if (this.gameMode === 'obstacles') {
            this.generateObstacles();
        }

        this.generateFood();
        this.gameState = 'PLAYING';
        this.updateStatsUI();

        // Hide overlays
        document.getElementById('start-overlay').classList.add('hidden');
        document.getElementById('pause-overlay').classList.add('hidden');
        document.getElementById('gameover-overlay').classList.add('hidden');

        // Request animation loop
        this.lastTime = performance.now();
        this.tickAccumulator = 0;
        requestAnimationFrame((t) => this.gameLoop(t));
    }

    pauseGame() {
        if (this.gameState !== 'PLAYING') return;
        this.gameState = 'PAUSED';
        document.getElementById('pause-overlay').classList.remove('hidden');
    }

    resumeGame() {
        if (this.gameState !== 'PAUSED') return;
        this.gameState = 'PLAYING';
        document.getElementById('pause-overlay').classList.add('hidden');
        this.lastTime = performance.now();
        requestAnimationFrame((t) => this.gameLoop(t));
    }

    gameOver() {
        this.gameState = 'GAMEOVER';
        audio.playCrash();

        // Update score leaderboard
        if (this.score > this.highScore) {
            this.highScore = this.score;
            localStorage.setItem('neonSnake_highScore', this.highScore);
            this.updateLeaderboardUI();
        }

        // Show Game Over panel stats
        document.getElementById('final-score').textContent = this.score;
        document.getElementById('final-apples').textContent = this.applesEaten;
        const totalSecs = Math.floor(this.elapsedTime / 1000);
        document.getElementById('final-time').textContent = `${totalSecs}s`;

        document.getElementById('gameover-overlay').classList.remove('hidden');
    }

    resetStats() {
        this.score = 0;
        this.applesEaten = 0;
        this.elapsedTime = 0;
        this.updateStatsUI();
    }

    generateObstacles() {
        const obstacleCount = 8;
        this.obstacles = [];
        
        while (this.obstacles.length < obstacleCount) {
            const obs = {
                x: Math.floor(Math.random() * (this.gridSize - 4)) + 2,
                y: Math.floor(Math.random() * (this.gridSize - 4)) + 2
            };

            // Avoid spawning on the snake initial center horizontal track
            const isTooCloseToCenter = obs.y === 10 && obs.x >= 5 && obs.x <= 15;
            
            // Check collision with existing obstacles
            const isDuplicate = this.obstacles.some(o => o.x === obs.x && o.y === obs.y);

            if (!isTooCloseToCenter && !isDuplicate) {
                this.obstacles.push(obs);
            }
        }
    }

    generateFood() {
        let attempts = 0;
        let newFood = null;
        
        while (attempts < 200) {
            const x = Math.floor(Math.random() * this.gridSize);
            const y = Math.floor(Math.random() * this.gridSize);

            // Verify not spawning on Snake
            const onSnake = this.snake.some(segment => segment.x === x && segment.y === y);
            // Verify not spawning on Obstacles
            const onObstacle = this.obstacles.some(obs => obs.x === x && obs.y === y);

            if (!onSnake && !onObstacle) {
                // Determine food type based on probabilities
                const rand = Math.random();
                let type = 'apple';
                
                if (rand < 0.10) {
                    type = 'golden';
                } else if (rand < 0.15) {
                    type = 'shield';
                } else if (rand < 0.20) {
                    type = 'haste';
                } else if (rand < 0.25) {
                    type = 'slow';
                }

                newFood = { x, y, type };
                break;
            }
            attempts++;
        }

        // Fallback to normal apple on free space if loop fails
        if (!newFood) {
            newFood = { x: 1, y: 1, type: 'apple' };
        }

        this.food = newFood;
        this.foodSpawnTimer = 0; // Reset timer for decay mode
    }

    // Main Game Loop running at screen refresh rate
    gameLoop(time) {
        if (this.gameState !== 'PLAYING') return;

        const delta = time - this.lastTime;
        this.lastTime = time;

        // Track survival duration
        this.elapsedTime = Date.now() - this.startTime;
        this.updateTimeUI();

        // Update active timers for buffs
        this.updateBuffTimers(delta);

        // Speed run food decaying logic
        if (this.gameMode === 'speed' && this.food) {
            this.foodSpawnTimer += delta;
            if (this.foodSpawnTimer >= this.foodLifetime) {
                this.generateFood(); // Respawn food if expired
                audio.playClick();
            }
        }

        // Adjust velocity ticks based on current speed modifiers
        let tickRate = this.baseSpeed;
        if (this.buffs.speed.active) {
            tickRate *= 0.6; // Speed up tick interval (faster gameplay)
        } else if (this.buffs.slow.active) {
            tickRate *= 1.5; // Slow down tick interval (slower gameplay)
        }

        this.tickAccumulator += delta;

        if (this.tickAccumulator >= tickRate) {
            this.updatePhysics();
            this.tickAccumulator -= tickRate;
        }

        // Smooth animations for particles
        this.particles.forEach((p, idx) => {
            p.update();
            if (p.alpha <= 0) {
                this.particles.splice(idx, 1);
            }
        });

        // Draw Frame
        this.draw();

        requestAnimationFrame((t) => this.gameLoop(t));
    }

    updatePhysics() {
        this.direction = this.nextDirection;
        const head = { ...this.snake[0] };

        // Determine future head coordinates
        if (this.direction === 'UP') head.y -= 1;
        if (this.direction === 'DOWN') head.y += 1;
        if (this.direction === 'LEFT') head.x -= 1;
        if (this.direction === 'RIGHT') head.x += 1;

        // Collision Checks
        const wallCollision = head.x < 0 || head.x >= this.gridSize || head.y < 0 || head.y >= this.gridSize;
        const selfCollision = this.snake.some((seg, idx) => idx > 0 && seg.x === head.x && seg.y === head.y);
        const obstacleCollision = this.obstacles.some(obs => obs.x === head.x && obs.y === head.y);

        if (wallCollision || selfCollision || obstacleCollision) {
            if (this.buffs.shield.active) {
                // Consume Nano Shield protection
                this.buffs.shield.active = false;
                this.buffs.shield.duration = 0;
                audio.playDebuff();
                this.spawnShieldFlash();
                
                // Reposition / Bounce back inside the arena safely if wall crash
                if (wallCollision) {
                    if (this.direction === 'UP') head.y = 0;
                    if (this.direction === 'DOWN') head.y = this.gridSize - 1;
                    if (this.direction === 'LEFT') head.x = 0;
                    if (this.direction === 'RIGHT') head.x = this.gridSize - 1;
                }
            } else {
                this.gameOver();
                return;
            }
        }

        // Move the head of the snake
        this.snake.unshift(head);

        // Eating check
        if (head.x === this.food.x && head.y === this.food.y) {
            this.eatFood();
            this.generateFood();
        } else {
            // Keep length standard
            this.snake.pop();
        }
    }

    eatFood() {
        this.applesEaten++;
        let scoreIncrement = 10;
        let pColor = '#39ff14'; // Green particle default

        switch (this.food.type) {
            case 'apple':
                audio.playEat();
                break;
            case 'golden':
                scoreIncrement = 30;
                audio.playGold();
                pColor = '#ffd700';
                break;
            case 'shield':
                this.activateBuff('shield');
                pColor = '#00f0ff';
                break;
            case 'haste':
                this.activateBuff('speed');
                pColor = '#bd00ff';
                break;
            case 'slow':
                this.activateBuff('slow');
                pColor = '#39ff14';
                break;
        }

        // Score modifiers
        if (this.buffs.speed.active) {
            scoreIncrement *= 2; // Double points during speed haste
        }

        this.score += scoreIncrement;
        this.updateStatsUI();

        // Spawn explosion particles
        const pixelX = this.food.x * this.cellSize + this.cellSize / 2;
        const pixelY = this.food.y * this.cellSize + this.cellSize / 2;
        for (let i = 0; i < 20; i++) {
            this.particles.push(new Particle(pixelX, pixelY, pColor));
        }

        // Speed Run mode acceleration logic
        if (this.gameMode === 'speed' && this.applesEaten % this.applesUntilSpeedup === 0) {
            this.baseSpeed = Math.max(70, this.baseSpeed - 10);
        }
    }

    activateBuff(type) {
        audio.playBuff();
        // Deactivate conflicting speed buffs
        if (type === 'speed') {
            this.buffs.slow.active = false;
            this.buffs.slow.duration = 0;
        } else if (type === 'slow') {
            this.buffs.speed.active = false;
            this.buffs.speed.duration = 0;
        }

        this.buffs[type].active = true;
        this.buffs[type].duration = this.buffs[type].maxDuration;
        
        const item = document.getElementById(`buff-${type}`);
        item.classList.remove('inactive');
    }

    updateBuffTimers(delta) {
        Object.entries(this.buffs).forEach(([key, buff]) => {
            if (buff.active) {
                buff.duration -= delta;
                const ratio = Math.max(0, (buff.duration / buff.maxDuration) * 100);
                
                // Update UI bar width
                const bar = document.querySelector(`#buff-${key} .buff-timer-bar`);
                if (bar) bar.style.width = `${ratio}%`;

                if (buff.duration <= 0) {
                    buff.active = false;
                    audio.playDebuff();
                    document.getElementById(`buff-${key}`).classList.add('inactive');
                }
            }
        });
    }

    spawnShieldFlash() {
        this.ctx.fillStyle = 'rgba(0, 240, 255, 0.4)';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        
        // Spawn ring particles
        for (let i = 0; i < 30; i++) {
            const angle = (i / 30) * Math.PI * 2;
            const px = (this.snake[0].x * this.cellSize) + this.cellSize / 2;
            const py = (this.snake[0].y * this.cellSize) + this.cellSize / 2;
            const p = new Particle(px, py, '#00f0ff');
            p.vx = Math.cos(angle) * 5;
            p.vy = Math.sin(angle) * 5;
            this.particles.push(p);
        }
    }

    // --- RENDER METHODS ---

    draw() {
        // Clear canvas
        this.ctx.fillStyle = '#050308';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

        // Draw background grid lines (Premium dark grid)
        this.ctx.strokeStyle = 'rgba(255, 255, 255, 0.015)';
        this.ctx.lineWidth = 1;
        for (let i = 0; i < this.gridSize; i++) {
            this.ctx.beginPath();
            this.ctx.moveTo(i * this.cellSize, 0);
            this.ctx.lineTo(i * this.cellSize, this.canvas.height);
            this.ctx.stroke();

            this.ctx.beginPath();
            this.ctx.moveTo(0, i * this.cellSize);
            this.ctx.lineTo(this.canvas.width, i * this.cellSize);
            this.ctx.stroke();
        }

        // Draw Obstacles
        this.obstacles.forEach(obs => {
            this.drawObstacle(obs.x, obs.y);
        });

        // Draw Food
        if (this.food) {
            this.drawFood();
        }

        // Draw Snake
        this.drawSnake();

        // Draw Particles
        this.particles.forEach(p => p.draw(this.ctx));
    }

    drawSnake() {
        const sColorMap = {
            neon: { fill: '#39ff14', stroke: '#2ce210', glow: 'rgba(57, 255, 20, 0.6)' },
            cyber: { fill: 'purple', stroke: '#bd00ff', glow: 'rgba(189, 0, 255, 0.6)' },
            gold: { fill: '#ffd700', stroke: '#cca300', glow: 'rgba(255, 215, 0, 0.6)' }
        };

        const segmentCount = this.snake.length;
        
        this.snake.forEach((seg, index) => {
            this.ctx.save();
            const px = seg.x * this.cellSize;
            const py = seg.y * this.cellSize;
            const pad = 2; // cell padding

            let colorSettings;
            if (this.skin === 'rainbow') {
                const hue = (index * 25 + Date.now() / 40) % 360;
                colorSettings = {
                    fill: `hsl(${hue}, 100%, 50%)`,
                    stroke: `hsl(${hue}, 100%, 40%)`,
                    glow: `hsl(${hue}, 100%, 50%, 0.6)`
                };
            } else if (this.skin === 'cyber') {
                // Linear fade gradient cyan to purple
                const ratio = index / segmentCount;
                const headGlow = 'rgba(0, 240, 255, 0.6)';
                const tailGlow = 'rgba(189, 0, 255, 0.6)';
                
                colorSettings = {
                    fill: this.interpolateColor('#00f0ff', '#bd00ff', ratio),
                    stroke: this.interpolateColor('#00c8d6', '#9c00d4', ratio),
                    glow: ratio < 0.5 ? headGlow : tailGlow
                };
            } else {
                colorSettings = sColorMap[this.skin];
            }

            // Outer Glow Effect
            this.ctx.shadowBlur = 12;
            this.ctx.shadowColor = colorSettings.glow;
            this.ctx.fillStyle = colorSettings.fill;

            // Draw Head vs Body
            if (index === 0) {
                // Head (Draw rounded corners or circle based on heading direction)
                this.ctx.beginPath();
                this.ctx.roundRect(px + 1, py + 1, this.cellSize - 2, this.cellSize - 2, 8);
                this.ctx.fill();

                // Eyes on head
                this.ctx.shadowBlur = 0;
                this.ctx.fillStyle = '#050308';
                
                let eye1 = { x: 0, y: 0 }, eye2 = { x: 0, y: 0 };
                const size = this.cellSize;
                
                if (this.direction === 'RIGHT') {
                    eye1 = { x: px + size - 8, y: py + 6 };
                    eye2 = { x: px + size - 8, y: py + size - 10 };
                } else if (this.direction === 'LEFT') {
                    eye1 = { x: px + 6, y: py + 6 };
                    eye2 = { x: px + 6, y: py + size - 10 };
                } else if (this.direction === 'UP') {
                    eye1 = { x: px + 6, y: py + 6 };
                    eye2 = { x: px + size - 10, y: py + 6 };
                } else if (this.direction === 'DOWN') {
                    eye1 = { x: px + 6, y: py + size - 8 };
                    eye2 = { x: px + size - 10, y: py + size - 8 };
                }

                this.ctx.beginPath();
                this.ctx.arc(eye1.x, eye1.y, 2.5, 0, Math.PI * 2);
                this.ctx.arc(eye2.x, eye2.y, 2.5, 0, Math.PI * 2);
                this.ctx.fill();
            } else {
                // Body Segment (slighter border/gradient glow)
                const shrink = Math.min(4, index * 0.15); // Taper tail size slightly for premium feel
                this.ctx.beginPath();
                this.ctx.roundRect(
                    px + pad + shrink / 2, 
                    py + pad + shrink / 2, 
                    this.cellSize - pad * 2 - shrink, 
                    this.cellSize - pad * 2 - shrink, 
                    6
                );
                this.ctx.fill();
            }

            this.ctx.restore();
        });
    }

    drawFood() {
        const px = this.food.x * this.cellSize;
        const py = this.food.y * this.cellSize;
        
        let color = '#39ff14';
        let glow = 'rgba(57, 255, 20, 0.6)';
        let label = '🟢';

        if (this.food.type === 'golden') {
            color = '#ffd700';
            glow = 'rgba(255, 215, 0, 0.7)';
            label = '👑';
        } else if (this.food.type === 'shield') {
            color = '#00f0ff';
            glow = 'rgba(0, 240, 255, 0.7)';
            label = '🛡️';
        } else if (this.food.type === 'haste') {
            color = '#bd00ff';
            glow = 'rgba(189, 0, 255, 0.7)';
            label = '⚡';
        } else if (this.food.type === 'slow') {
            color = '#39ff14';
            glow = 'rgba(57, 255, 20, 0.7)';
            label = '🌀';
        }

        this.ctx.save();
        this.ctx.shadowBlur = 18 + Math.sin(Date.now() / 150) * 4; // Pulsing glow
        this.ctx.shadowColor = glow;
        this.ctx.fillStyle = color;

        // Draw beautiful pulsing circular food
        const sizeOffset = Math.sin(Date.now() / 200) * 1.5;
        this.ctx.beginPath();
        this.ctx.arc(
            px + this.cellSize / 2, 
            py + this.cellSize / 2, 
            (this.cellSize / 2.5) + sizeOffset, 
            0, 
            Math.PI * 2
        );
        this.ctx.fill();

        // Draw inner gloss highlight
        this.ctx.shadowBlur = 0;
        this.ctx.fillStyle = 'rgba(255,255,255,0.7)';
        this.ctx.beginPath();
        this.ctx.arc(
            px + this.cellSize / 3, 
            py + this.cellSize / 3, 
            2, 
            0, 
            Math.PI * 2
        );
        this.ctx.fill();

        // For Speed Run mode, render a circular progress dial around decaying food
        if (this.gameMode === 'speed') {
            const timeLeft = Math.max(0, this.foodLifetime - this.foodSpawnTimer);
            const ratio = timeLeft / this.foodLifetime;

            this.ctx.strokeStyle = color;
            this.ctx.lineWidth = 2;
            this.ctx.beginPath();
            this.ctx.arc(
                px + this.cellSize / 2, 
                py + this.cellSize / 2, 
                this.cellSize / 2 + 1, 
                -Math.PI / 2, 
                (-Math.PI / 2) + (Math.PI * 2 * ratio)
            );
            this.ctx.stroke();
        }

        this.ctx.restore();
    }

    drawObstacle(x, y) {
        const px = x * this.cellSize;
        const py = y * this.cellSize;

        this.ctx.save();
        this.ctx.shadowBlur = 10;
        this.ctx.shadowColor = 'var(--neon-red-glow)';
        this.ctx.fillStyle = '#ff3366';
        this.ctx.strokeStyle = '#d61b4d';
        this.ctx.lineWidth = 2;

        this.ctx.beginPath();
        this.ctx.roundRect(px + 3, py + 3, this.cellSize - 6, this.cellSize - 6, 6);
        this.ctx.fill();
        this.ctx.stroke();

        // Cross pattern inside obstacle
        this.ctx.shadowBlur = 0;
        this.ctx.strokeStyle = 'rgba(255, 255, 255, 0.4)';
        this.ctx.lineWidth = 1.5;
        this.ctx.beginPath();
        this.ctx.moveTo(px + 7, py + 7);
        this.ctx.lineTo(px + this.cellSize - 7, py + this.cellSize - 7);
        this.ctx.moveTo(px + this.cellSize - 7, py + 7);
        this.ctx.lineTo(px + 7, py + this.cellSize - 7);
        this.ctx.stroke();

        this.ctx.restore();
    }

    drawGridOverlay() {
        this.draw();
    }

    // --- UI UPDATERS ---

    updateStatsUI() {
        document.getElementById('stat-score').textContent = String(this.score).padStart(4, '0');
    }

    updateLeaderboardUI() {
        document.getElementById('stat-highscore').textContent = String(this.highScore).padStart(4, '0');
    }

    updateTimeUI() {
        const totalSecs = Math.floor(this.elapsedTime / 1000);
        const mins = String(Math.floor(totalSecs / 60)).padStart(2, '0');
        const secs = String(totalSecs % 60).padStart(2, '0');
        document.getElementById('stat-time').textContent = `${mins}:${secs}`;
    }

    // --- HELPER METHODS ---

    interpolateColor(color1, color2, factor) {
        // Simple hex colors parsing
        const r1 = parseInt(color1.substring(1, 3), 16);
        const g1 = parseInt(color1.substring(3, 5), 16);
        const b1 = parseInt(color1.substring(5, 7), 16);

        const r2 = parseInt(color2.substring(1, 3), 16);
        const g2 = parseInt(color2.substring(3, 5), 16);
        const b2 = parseInt(color2.substring(5, 7), 16);

        const r = Math.round(r1 + factor * (r2 - r1));
        const g = Math.round(g1 + factor * (g2 - g1));
        const b = Math.round(b1 + factor * (b2 - b1));

        return `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${b.toString(16).padStart(2, '0')}`;
    }
}

// Initial draw grid on page load
window.addEventListener('DOMContentLoaded', () => {
    const game = new Game();
    game.drawGridOverlay();
});
