class CoracaoDeEstrelas {
    constructor() {
        this.canvas = document.getElementById('canvas');
        this.ctx = this.canvas.getContext('2d');
        
        // Estados da animação
        this.STATES = {
            IDLE_STARS: 'IDLE_STARS',
            FORMING_HEART: 'FORMING_HEART',
            DRAWING_OUTLINE: 'DRAWING_OUTLINE',
            SHOW_TEXT: 'SHOW_TEXT'
        };
        
        this.currentState = this.STATES.IDLE_STARS;
        this.stars = [];
        this.heartPoints = [];
        this.outlineStars = [];
        this.textOpacity = 0;
        
        // Timing
        this.time = 0;
        this.heartFormationProgress = 0;
        this.outlineProgress = 0;
        
        this.init();
    }
    
    init() {
        this.setupCanvas();
        this.createStars();
        this.generateHeartPoints();
        this.animate();
        
        window.addEventListener('resize', () => this.setupCanvas());
    }
    
    setupCanvas() {
        const dpr = window.devicePixelRatio || 1;
        
        this.canvas.width = window.innerWidth * dpr;
        this.canvas.height = window.innerHeight * dpr;
        this.canvas.style.width = window.innerWidth + 'px';
        this.canvas.style.height = window.innerHeight + 'px';
        
        this.ctx.scale(dpr, dpr);
        
        // Centralização corrigida para mobile
        this.centerX = window.innerWidth / 2;
        this.centerY = window.innerHeight / 2;
        
        // Escala consistente para mobile e desktop
        this.heartScale = Math.min(window.innerWidth, window.innerHeight) * 0.3;
        
        // Recalcular pontos do coração após resize
        if (this.heartPoints.length > 0) {
            this.generateHeartPoints();
        }
    }
    
    createStars() {
        const starCount = window.innerWidth < 768 ? 80 : 150;
        
        for (let i = 0; i < starCount; i++) {
            this.stars.push({
                x: Math.random() * window.innerWidth,
                y: Math.random() * window.innerHeight,
                targetX: 0,
                targetY: 0,
                size: Math.random() * 2 + 0.5,
                alpha: Math.random() * 0.5 + 0.5,
                arrived: false,
                idleOffsetX: (Math.random() - 0.5) * 0.2,
                idleOffsetY: (Math.random() - 0.5) * 0.2,
                idleSpeed: Math.random() * 0.001 + 0.0005
            });
        }
    }
    
    generateHeartPoints() {
        this.heartPoints = [];
        const points = 50;
        
        for (let i = 0; i < points; i++) {
            const t = (i / points) * Math.PI * 2;
            const x = 16 * Math.pow(Math.sin(t), 3);
            const y = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
            
            this.heartPoints.push({
                x: this.centerX + x * this.heartScale / 16,
                y: this.centerY + y * this.heartScale / 16
            });
        }
        
        // Atribuir pontos alvo para as estrelas
        this.stars.forEach((star, index) => {
            if (index < this.heartPoints.length) {
                star.targetX = this.heartPoints[index].x;
                star.targetY = this.heartPoints[index].y;
            }
        });
    }
    
    updateIdleStars() {
        this.stars.forEach(star => {
            star.x += Math.sin(this.time * star.idleSpeed) * star.idleOffsetX;
            star.y += Math.cos(this.time * star.idleSpeed) * star.idleOffsetY;
            star.alpha = 0.5 + Math.sin(this.time * star.idleSpeed * 2) * 0.3;
        });
        
        // Iniciar formação do coração após 3 segundos
        if (this.time > 180) {
            this.currentState = this.STATES.FORMING_HEART;
            this.heartFormationProgress = 0;
        }
    }
    
    updateHeartFormation() {
        this.heartFormationProgress += 0.005;
        
        if (this.heartFormationProgress >= 1) {
            this.heartFormationProgress = 1;
            this.currentState = this.STATES.DRAWING_OUTLINE;
            this.outlineProgress = 0;
            this.createOutlineStars();
        }
        
        // Mover estrelas para formar o coração
        this.stars.forEach((star, index) => {
            if (index < this.heartPoints.length) {
                const progress = Math.min(1, this.heartFormationProgress * 2);
                star.x += (star.targetX - star.x) * progress * 0.05;
                star.y += (star.targetY - star.y) * progress * 0.05;
                
                if (Math.abs(star.x - star.targetX) < 1 && Math.abs(star.y - star.targetY) < 1) {
                    star.arrived = true;
                }
            }
        });
    }
    
    createOutlineStars() {
        const outlinePoints = 100;
        
        for (let i = 0; i < outlinePoints; i++) {
            const t = (i / outlinePoints) * Math.PI * 2;
            const x = 16 * Math.pow(Math.sin(t), 3);
            const y = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
            
            this.outlineStars.push({
                x: this.centerX + x * this.heartScale / 16,
                y: this.centerY + y * this.heartScale / 16,
                size: 1.5,
                alpha: 0,
                targetAlpha: 0.8
            });
        }
    }
    
    updateOutline() {
        this.outlineProgress += 0.01;
        
        if (this.outlineProgress >= 1) {
            this.outlineProgress = 1;
            this.currentState = this.STATES.SHOW_TEXT;
        }
        
        // Animar contorno estrela por estrela
        const starsToShow = Math.floor(this.outlineStars.length * this.outlineProgress);
        
        for (let i = 0; i < starsToShow; i++) {
            if (this.outlineStars[i].alpha < this.outlineStars[i].targetAlpha) {
                this.outlineStars[i].alpha += 0.05;
            }
        }
    }
    
    updateText() {
        if (this.textOpacity < 1) {
            this.textOpacity += 0.01;
        }
    }
    
    drawStar(x, y, size, alpha) {
        this.ctx.save();
        this.ctx.globalAlpha = alpha;
        this.ctx.fillStyle = '#ffffff';
        this.ctx.shadowBlur = 10;
        this.ctx.shadowColor = '#ffffff';
        
        this.ctx.beginPath();
        this.ctx.arc(x, y, size, 0, Math.PI * 2);
        this.ctx.fill();
        
        this.ctx.restore();
    }
    
    drawText() {
        if (this.textOpacity <= 0) return;
        
        this.ctx.save();
        this.ctx.globalAlpha = this.textOpacity;
        this.ctx.fillStyle = '#ffffff';
        this.ctx.font = window.innerWidth < 768 ? '16px Georgia' : '24px Georgia';
        this.ctx.textAlign = 'center';
        this.ctx.textBaseline = 'middle';
        this.ctx.shadowBlur = 20;
        this.ctx.shadowColor = '#ffffff';
        
        const lines = ['Você é o meu universo', 'Eu te amo'];
        const lineHeight = window.innerWidth < 768 ? 20 : 30;
        
        lines.forEach((line, index) => {
            const y = this.centerY + (index - (lines.length - 1) / 2) * lineHeight;
            this.ctx.fillText(line, this.centerX, y);
        });
        
        this.ctx.restore();
    }
    
    update() {
        this.time++;
        
        switch (this.currentState) {
            case this.STATES.IDLE_STARS:
                this.updateIdleStars();
                break;
            case this.STATES.FORMING_HEART:
                this.updateHeartFormation();
                break;
            case this.STATES.DRAWING_OUTLINE:
                this.updateOutline();
                break;
            case this.STATES.SHOW_TEXT:
                this.updateText();
                break;
        }
    }
    
    draw() {
        this.ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
        
        // Desenhar estrelas principais
        this.stars.forEach(star => {
            this.drawStar(star.x, star.y, star.size, star.alpha);
        });
        
        // Desenhar contorno se estiver nessa fase
        if (this.currentState === this.STATES.DRAWING_OUTLINE || this.currentState === this.STATES.SHOW_TEXT) {
            this.outlineStars.forEach(star => {
                if (star.alpha > 0) {
                    this.drawStar(star.x, star.y, star.size, star.alpha);
                }
            });
        }
        
        // Desenhar texto se estiver na fase final
        if (this.currentState === this.STATES.SHOW_TEXT) {
            this.drawText();
        }
    }
    
    animate() {
        this.update();
        this.draw();
        requestAnimationFrame(() => this.animate());
    }
}

// Iniciar a animação quando a página carregar
window.addEventListener('DOMContentLoaded', () => {
    new CoracaoDeEstrelas();
});
