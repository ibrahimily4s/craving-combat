// Zen Patterns Game - Calming Pattern Matching

class ZenPatternsGame {
    constructor(canvas, onComplete) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');
        this.onComplete = onComplete;

        this.canvas.width = 600;
        this.canvas.height = 400;

        this.gridSize = 6;
        this.cellSize = 60;
        this.padding = (this.canvas.width - (this.gridSize * this.cellSize)) / 2;

        this.colors = [
            { h: 200, s: 70, l: 60, name: 'blue' },
            { h: 280, s: 70, l: 60, name: 'purple' },
            { h: 180, s: 70, l: 60, name: 'teal' },
            { h: 320, s: 70, l: 60, name: 'pink' }
        ];

        this.grid = [];
        this.selected = [];
        this.score = 0;
        this.targetScore = 500;
        this.combo = 0;

        this.isRunning = true;
        this.startTime = Date.now();
        this.duration = 5 * 60 * 1000; // 5 minutes max

        this.initGrid();
        this.setupClickHandler();
        this.animate();
    }

    initGrid() {
        this.grid = [];
        for (let y = 0; y < this.gridSize; y++) {
            this.grid[y] = [];
            for (let x = 0; x < this.gridSize; x++) {
                this.grid[y][x] = {
                    color: this.colors[Math.floor(Math.random() * this.colors.length)],
                    x: x,
                    y: y,
                    scale: 1,
                    matched: false
                };
            }
        }
    }

    setupClickHandler() {
        this.clickHandler = (e) => {
            const rect = this.canvas.getBoundingClientRect();
            const clickX = e.clientX - rect.left;
            const clickY = e.clientY - rect.top;

            const gridX = Math.floor((clickX - this.padding) / this.cellSize);
            const gridY = Math.floor((clickY - this.padding) / this.cellSize);

            if (gridX >= 0 && gridX < this.gridSize && gridY >= 0 && gridY < this.gridSize) {
                this.selectCell(gridX, gridY);
            }
        };

        this.canvas.addEventListener('click', this.clickHandler);
    }

    selectCell(x, y) {
        const cell = this.grid[y][x];
        if (cell.matched) return;

        // Check if already selected
        const alreadySelected = this.selected.find(s => s.x === x && s.y === y);
        if (alreadySelected) {
            this.selected = this.selected.filter(s => !(s.x === x && s.y === y));
            return;
        }

        this.selected.push(cell);

        // Check for matches when 3+ selected
        if (this.selected.length >= 3) {
            this.checkMatch();
        }
    }

    checkMatch() {
        // Check if all selected cells are the same color
        const firstColor = this.selected[0].color.name;
        const allSame = this.selected.every(cell => cell.color.name === firstColor);

        if (allSame && this.selected.length >= 3) {
            // Match found!
            this.selected.forEach(cell => {
                cell.matched = true;
                cell.scale = 0;
            });

            const points = this.selected.length * 10 * (this.combo + 1);
            this.score += points;
            this.combo++;

            this.selected = [];

            // Refill grid after delay
            setTimeout(() => this.refillGrid(), 300);

            // Check win condition
            if (this.score >= this.targetScore) {
                this.isRunning = false;
                this.canvas.removeEventListener('click', this.clickHandler);
                this.onComplete(40); // 40 XP reward
            }
        } else if (this.selected.length >= 3) {
            // No match, reset
            this.selected = [];
            this.combo = 0;
        }
    }

    refillGrid() {
        // Move cells down
        for (let x = 0; x < this.gridSize; x++) {
            let emptySpaces = 0;
            for (let y = this.gridSize - 1; y >= 0; y--) {
                if (this.grid[y][x].matched) {
                    emptySpaces++;
                } else if (emptySpaces > 0) {
                    this.grid[y + emptySpaces][x] = this.grid[y][x];
                    this.grid[y][x] = {
                        color: this.colors[Math.floor(Math.random() * this.colors.length)],
                        x: x,
                        y: y,
                        scale: 1,
                        matched: true
                    };
                }
            }

            // Fill top with new cells
            for (let y = 0; y < emptySpaces; y++) {
                this.grid[y][x] = {
                    color: this.colors[Math.floor(Math.random() * this.colors.length)],
                    x: x,
                    y: y,
                    scale: 1,
                    matched: false
                };
            }
        }
    }

    draw() {
        // Clear canvas
        this.ctx.fillStyle = 'rgba(10, 14, 39, 0.9)';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

        // Draw grid
        for (let y = 0; y < this.gridSize; y++) {
            for (let x = 0; x < this.gridSize; x++) {
                const cell = this.grid[y][x];
                const centerX = this.padding + x * this.cellSize + this.cellSize / 2;
                const centerY = this.padding + y * this.cellSize + this.cellSize / 2;

                // Animate scale
                if (cell.scale < 1) {
                    cell.scale += 0.05;
                }

                const size = (this.cellSize - 10) * cell.scale / 2;

                // Check if selected
                const isSelected = this.selected.find(s => s.x === x && s.y === y);

                // Draw cell
                const color = cell.color;
                this.ctx.fillStyle = `hsla(${color.h}, ${color.s}%, ${color.l}%, ${isSelected ? 1 : 0.7})`;
                this.ctx.beginPath();
                this.ctx.arc(centerX, centerY, size, 0, Math.PI * 2);
                this.ctx.fill();

                // Draw selection ring
                if (isSelected) {
                    this.ctx.strokeStyle = 'white';
                    this.ctx.lineWidth = 3;
                    this.ctx.beginPath();
                    this.ctx.arc(centerX, centerY, size + 5, 0, Math.PI * 2);
                    this.ctx.stroke();
                }
            }
        }

        // Draw score
        this.ctx.fillStyle = 'white';
        this.ctx.font = 'bold 20px Inter';
        this.ctx.textAlign = 'left';
        this.ctx.fillText(`Score: ${this.score} / ${this.targetScore}`, 20, 30);

        // Draw combo
        if (this.combo > 0) {
            this.ctx.fillStyle = '#43e97b';
            this.ctx.fillText(`Combo x${this.combo + 1}`, 20, 60);
        }
    }

    animate() {
        if (!this.isRunning) return;

        this.draw();
        requestAnimationFrame(() => this.animate());
    }

    getTimeRemaining() {
        const elapsed = Date.now() - this.startTime;
        const remaining = Math.max(0, this.duration - elapsed);
        const minutes = Math.floor(remaining / 60000);
        const seconds = Math.floor((remaining % 60000) / 1000);
        return `${minutes}:${seconds.toString().padStart(2, '0')}`;
    }

    getInstructions() {
        return 'Click to select 3 or more circles of the same color. Match patterns to reach the target score.';
    }
}
