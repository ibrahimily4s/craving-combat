// Focus Orb Game - Meditation Focus Exercise

class FocusOrbGame {
    constructor(canvas, onComplete) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');
        this.onComplete = onComplete;

        this.canvas.width = 600;
        this.canvas.height = 400;

        this.centerX = this.canvas.width / 2;
        this.centerY = this.canvas.height / 2;

        this.orbX = this.centerX;
        this.orbY = this.centerY;
        this.targetX = this.centerX;
        this.targetY = this.centerY;

        this.orbRadius = 20;
        this.targetRadius = 80;
        this.maxDistance = 50;

        this.focusScore = 0;
        this.maxFocusScore = 1000;

        this.backgroundParticles = [];
        this.initBackgroundParticles();

        this.isRunning = true;
        this.startTime = Date.now();
        this.duration = 4 * 60 * 1000; // 4 minutes

        this.setupMouseHandler();
        this.animate();
    }

    initBackgroundParticles() {
        for (let i = 0; i < 30; i++) {
            this.backgroundParticles.push({
                x: Math.random() * this.canvas.width,
                y: Math.random() * this.canvas.height,
                size: Math.random() * 2 + 1,
                speedX: (Math.random() - 0.5) * 0.5,
                speedY: (Math.random() - 0.5) * 0.5,
                opacity: Math.random() * 0.3 + 0.1
            });
        }
    }

    setupMouseHandler() {
        this.moveHandler = (e) => {
            const rect = this.canvas.getBoundingClientRect();
            this.targetX = e.clientX - rect.left;
            this.targetY = e.clientY - rect.top;
        };

        this.canvas.addEventListener('mousemove', this.moveHandler);

        // Touch support
        this.touchHandler = (e) => {
            e.preventDefault();
            const rect = this.canvas.getBoundingClientRect();
            const touch = e.touches[0];
            this.targetX = touch.clientX - rect.left;
            this.targetY = touch.clientY - rect.top;
        };

        this.canvas.addEventListener('touchmove', this.touchHandler);
    }

    update() {
        // Smooth orb movement
        this.orbX += (this.targetX - this.orbX) * 0.1;
        this.orbY += (this.targetY - this.orbY) * 0.1;

        // Calculate distance from center
        const dx = this.orbX - this.centerX;
        const dy = this.orbY - this.centerY;
        const distance = Math.sqrt(dx * dx + dy * dy);

        // Award points for staying centered
        if (distance < this.targetRadius) {
            const focusQuality = 1 - (distance / this.targetRadius);
            this.focusScore += focusQuality * 0.5;

            if (this.focusScore >= this.maxFocusScore) {
                this.isRunning = false;
                this.canvas.removeEventListener('mousemove', this.moveHandler);
                this.canvas.removeEventListener('touchmove', this.touchHandler);
                this.onComplete(45); // 45 XP reward
            }
        }

        // Update background particles
        this.backgroundParticles.forEach(p => {
            p.x += p.speedX;
            p.y += p.speedY;

            if (p.x < 0 || p.x > this.canvas.width) p.speedX *= -1;
            if (p.y < 0 || p.y > this.canvas.height) p.speedY *= -1;
        });
    }

    draw() {
        // Clear canvas
        this.ctx.fillStyle = 'rgba(10, 14, 39, 0.9)';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

        // Draw background particles
        this.backgroundParticles.forEach(p => {
            this.ctx.fillStyle = `rgba(167, 139, 250, ${p.opacity})`;
            this.ctx.beginPath();
            this.ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
            this.ctx.fill();
        });

        // Draw target zone
        const gradient = this.ctx.createRadialGradient(
            this.centerX, this.centerY, 0,
            this.centerX, this.centerY, this.targetRadius
        );
        gradient.addColorStop(0, 'rgba(79, 172, 254, 0.2)');
        gradient.addColorStop(1, 'rgba(79, 172, 254, 0)');

        this.ctx.fillStyle = gradient;
        this.ctx.beginPath();
        this.ctx.arc(this.centerX, this.centerY, this.targetRadius, 0, Math.PI * 2);
        this.ctx.fill();

        // Draw target ring
        this.ctx.strokeStyle = 'rgba(79, 172, 254, 0.5)';
        this.ctx.lineWidth = 2;
        this.ctx.beginPath();
        this.ctx.arc(this.centerX, this.centerY, this.targetRadius, 0, Math.PI * 2);
        this.ctx.stroke();

        // Calculate distance for color
        const dx = this.orbX - this.centerX;
        const dy = this.orbY - this.centerY;
        const distance = Math.sqrt(dx * dx + dy * dy);
        const inZone = distance < this.targetRadius;

        // Draw orb glow
        const orbGradient = this.ctx.createRadialGradient(
            this.orbX, this.orbY, 0,
            this.orbX, this.orbY, this.orbRadius * 3
        );

        const glowColor = inZone ? '67, 233, 123' : '244, 114, 182';
        orbGradient.addColorStop(0, `rgba(${glowColor}, 0.6)`);
        orbGradient.addColorStop(1, `rgba(${glowColor}, 0)`);

        this.ctx.fillStyle = orbGradient;
        this.ctx.beginPath();
        this.ctx.arc(this.orbX, this.orbY, this.orbRadius * 3, 0, Math.PI * 2);
        this.ctx.fill();

        // Draw orb
        this.ctx.fillStyle = inZone ? '#43e97b' : '#f472b6';
        this.ctx.beginPath();
        this.ctx.arc(this.orbX, this.orbY, this.orbRadius, 0, Math.PI * 2);
        this.ctx.fill();

        // Draw inner orb
        this.ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
        this.ctx.beginPath();
        this.ctx.arc(this.orbX, this.orbY, this.orbRadius * 0.5, 0, Math.PI * 2);
        this.ctx.fill();

        // Draw progress
        this.ctx.fillStyle = 'white';
        this.ctx.font = 'bold 20px Inter';
        this.ctx.textAlign = 'left';
        const progress = Math.min(100, Math.floor((this.focusScore / this.maxFocusScore) * 100));
        this.ctx.fillText(`Focus: ${progress}%`, 20, 30);

        // Draw instruction
        this.ctx.font = '16px Inter';
        this.ctx.fillStyle = 'rgba(255, 255, 255, 0.6)';
        this.ctx.textAlign = 'center';
        this.ctx.fillText('Keep the orb centered in the target zone', this.centerX, this.canvas.height - 20);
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
        return 'Move your mouse or finger to keep the glowing orb centered in the target zone.';
    }
}
