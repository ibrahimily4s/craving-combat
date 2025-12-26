// Breath Flow Game - Guided Breathing Exercise

class BreathFlowGame {
    constructor(canvas, onComplete) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');
        this.onComplete = onComplete;

        this.canvas.width = 600;
        this.canvas.height = 400;

        this.centerX = this.canvas.width / 2;
        this.centerY = this.canvas.height / 2;

        this.phase = 'inhale'; // inhale, hold, exhale
        this.phaseTime = 0;
        this.cycleCount = 0;
        this.totalCycles = 6; // 6 cycles = ~5 minutes

        this.radius = 50;
        this.targetRadius = 120;
        this.minRadius = 50;
        this.maxRadius = 120;

        this.particles = new BreathParticles(canvas, this.centerX, this.centerY);

        this.colors = {
            inhale: { h: 200, s: 70, l: 60 },
            hold: { h: 280, s: 70, l: 60 },
            exhale: { h: 180, s: 70, l: 60 }
        };

        this.isRunning = true;
        this.startTime = Date.now();
        this.duration = 5 * 60 * 1000; // 5 minutes

        this.animate();
    }

    update() {
        const deltaTime = 16; // ~60fps
        this.phaseTime += deltaTime;

        // Breathing pattern: 4s inhale, 7s hold, 8s exhale (4-7-8 technique)
        switch (this.phase) {
            case 'inhale':
                this.targetRadius = this.maxRadius;
                if (this.phaseTime >= 4000) {
                    this.phase = 'hold';
                    this.phaseTime = 0;
                }
                break;
            case 'hold':
                if (this.phaseTime >= 7000) {
                    this.phase = 'exhale';
                    this.phaseTime = 0;
                }
                break;
            case 'exhale':
                this.targetRadius = this.minRadius;
                if (this.phaseTime >= 8000) {
                    this.phase = 'inhale';
                    this.phaseTime = 0;
                    this.cycleCount++;

                    if (this.cycleCount >= this.totalCycles) {
                        this.isRunning = false;
                        this.onComplete(50); // 50 XP reward
                    }
                }
                break;
        }

        // Smooth radius transition
        this.radius += (this.targetRadius - this.radius) * 0.02;

        // Emit particles during inhale
        if (this.phase === 'inhale' && Math.random() > 0.7) {
            this.particles.emit(3, this.radius);
        }

        this.particles.update();
    }

    draw() {
        // Clear canvas
        this.ctx.fillStyle = 'rgba(10, 14, 39, 0.3)';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

        // Draw particles
        this.particles.draw();

        // Get current color
        const color = this.colors[this.phase];

        // Draw outer glow
        const gradient = this.ctx.createRadialGradient(
            this.centerX, this.centerY, this.radius * 0.5,
            this.centerX, this.centerY, this.radius * 1.5
        );
        gradient.addColorStop(0, `hsla(${color.h}, ${color.s}%, ${color.l}%, 0.3)`);
        gradient.addColorStop(1, `hsla(${color.h}, ${color.s}%, ${color.l}%, 0)`);

        this.ctx.fillStyle = gradient;
        this.ctx.beginPath();
        this.ctx.arc(this.centerX, this.centerY, this.radius * 1.5, 0, Math.PI * 2);
        this.ctx.fill();

        // Draw main circle
        this.ctx.fillStyle = `hsla(${color.h}, ${color.s}%, ${color.l}%, 0.6)`;
        this.ctx.beginPath();
        this.ctx.arc(this.centerX, this.centerY, this.radius, 0, Math.PI * 2);
        this.ctx.fill();

        // Draw inner circle
        this.ctx.fillStyle = `hsla(${color.h}, ${color.s}%, ${color.l + 10}%, 0.8)`;
        this.ctx.beginPath();
        this.ctx.arc(this.centerX, this.centerY, this.radius * 0.7, 0, Math.PI * 2);
        this.ctx.fill();

        // Draw text
        this.ctx.fillStyle = 'white';
        this.ctx.font = 'bold 24px Inter';
        this.ctx.textAlign = 'center';
        this.ctx.textBaseline = 'middle';

        const phaseText = this.phase.charAt(0).toUpperCase() + this.phase.slice(1);
        this.ctx.fillText(phaseText, this.centerX, this.centerY);

        // Draw cycle counter
        this.ctx.font = '16px Inter';
        this.ctx.fillStyle = 'rgba(255, 255, 255, 0.6)';
        this.ctx.fillText(
            `Cycle ${this.cycleCount + 1} / ${this.totalCycles}`,
            this.centerX,
            this.canvas.height - 30
        );
    }

    animate() {
        if (!this.isRunning) return;

        this.update();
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
        return 'Follow the breathing circle. Inhale as it expands, hold, then exhale as it contracts.';
    }
}
