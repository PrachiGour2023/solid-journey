
const cursor = document.getElementById('cursor');
const trail = document.getElementById('cursorTrail');
let mx = 0, my = 0, tx = 0, ty = 0;
document.addEventListener('mousemove', e => {
    mx = e.clientX; my = e.clientY;
    cursor.style.left = mx + 'px';
    cursor.style.top = my + 'px';
});
function animTrail() {
    tx += (mx - tx) * 0.18;
    ty += (my - ty) * 0.18;
    trail.style.left = tx + 'px';
    trail.style.top = ty + 'px';
    requestAnimationFrame(animTrail);
}
animTrail();

// === CANVAS FLOWER ANIMATION ===
const canvas = document.getElementById('flower-canvas');
const ctx = canvas.getContext('2d');
let W, H;
function resize() { W = canvas.width = window.innerWidth; H = canvas.height = window.innerHeight; }
window.addEventListener('resize', resize); resize();

const COLORS = ['#e8a4b0', '#f2cfd8', '#b8a9d4', '#89b99a', '#d4a857', '#f5ead8', '#c47fa0', '#a8d8b9'];

class Petal {
    constructor() { this.reset(true); }
    reset(init) {
        this.x = Math.random() * W;
        this.y = init ? Math.random() * H : -30;
        this.r = 4 + Math.random() * 10;
        this.color = COLORS[Math.floor(Math.random() * COLORS.length)];
        this.opacity = 0.25 + Math.random() * 0.45;
        this.speed = 0.4 + Math.random() * 1.0;
        this.drift = (Math.random() - 0.5) * 0.8;
        this.rot = Math.random() * Math.PI * 2;
        this.rotSpeed = (Math.random() - 0.5) * 0.04;
        this.wobble = Math.random() * Math.PI * 2;
        this.wobbleSpeed = 0.02 + Math.random() * 0.02;
        this.type = Math.floor(Math.random() * 3); // 0=sakura, 1=round, 2=star
    }

    update() {
        this.y += this.speed;
        this.wobble += this.wobbleSpeed;
        this.x += this.drift + Math.sin(this.wobble) * 0.6;
        this.rot += this.rotSpeed;
        if (this.y > H + 30 || this.x < -40 || this.x > W + 40) this.reset(false);
    }

    draw() {
        ctx.save();
        ctx.translate(this.x, this.y);
        ctx.rotate(this.rot);
        ctx.globalAlpha = this.opacity;

        if (this.type === 0) {
            // Sakura petal
            ctx.fillStyle = this.color;
            ctx.beginPath();
            ctx.ellipse(0, -this.r * 0.3, this.r * 0.55, this.r, 0.3, 0, Math.PI * 2);
            ctx.fill();
            ctx.beginPath();
            ctx.ellipse(0, -this.r * 0.3, this.r * 0.55, this.r, -0.3, 0, Math.PI * 2);
            ctx.fill();
        } else if (this.type === 1) {
            // Soft round petal
            ctx.fillStyle = this.color;
            for (let i = 0; i < 5; i++) {
                ctx.save();
                ctx.rotate((i / 5) * Math.PI * 2);
                ctx.beginPath();
                ctx.ellipse(0, -this.r * 0.7, this.r * 0.38, this.r * 0.75, 0, 0, Math.PI * 2);
                ctx.fill();
                ctx.restore();
            }
        } else {
            // Star petal
            ctx.fillStyle = this.color;
            ctx.beginPath();
            for (let i = 0; i < 6; i++) {
                const a = (i / 6) * Math.PI * 2;
                const bx = Math.cos(a) * this.r;
                const by = Math.sin(a) * this.r;
                i === 0 ? ctx.moveTo(bx, by) : ctx.lineTo(bx, by);
            }
            ctx.closePath(); ctx.fill();
        }

        ctx.restore();
    }
}

// Floating flower blooms
class Bloom {
    constructor() { this.reset(true); }
    reset(init) {
        this.x = Math.random() * W;
        this.y = init ? Math.random() * H : H + 60;
        this.size = 10 + Math.random() * 22;
        this.color = COLORS[Math.floor(Math.random() * COLORS.length)];
        this.centerColor = COLORS[Math.floor(Math.random() * COLORS.length)];
        this.opacity = 0.06 + Math.random() * 0.12;
        this.dy = -(0.15 + Math.random() * 0.35);
        this.dx = (Math.random() - 0.5) * 0.2;
        this.rot = Math.random() * Math.PI * 2;
        this.rotSpeed = (Math.random() - 0.5) * 0.008;
        this.petals = 5 + Math.floor(Math.random() * 3);
        this.pulse = Math.random() * Math.PI * 2;
    }
    update() {
        this.y += this.dy; this.x += this.dx;
        this.rot += this.rotSpeed;
        this.pulse += 0.015;
        if (this.y < -80) this.reset(false);
    }
    draw() {
        const s = this.size * (1 + Math.sin(this.pulse) * 0.05);
        ctx.save();
        ctx.translate(this.x, this.y);
        ctx.rotate(this.rot);
        ctx.globalAlpha = this.opacity;
        for (let i = 0; i < this.petals; i++) {
            ctx.save();
            ctx.rotate((i / this.petals) * Math.PI * 2);
            ctx.fillStyle = this.color;
            ctx.beginPath();
            ctx.ellipse(0, -s * 0.65, s * 0.35, s * 0.7, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
        }
        ctx.fillStyle = this.centerColor;
        ctx.beginPath();
        ctx.arc(0, 0, s * 0.28, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    }
}

const petals = Array.from({ length: 55 }, () => new Petal());
const blooms = Array.from({ length: 18 }, () => new Bloom());

function loop() {
    ctx.clearRect(0, 0, W, H);
    blooms.forEach(b => { b.update(); b.draw(); });
    petals.forEach(p => { p.update(); p.draw(); });
    requestAnimationFrame(loop);
}
loop();

// === SCROLL REVEAL ===
const revealEls = document.querySelectorAll('.timeline-item, .skill-category, .project-card, .extra-card');
const io = new IntersectionObserver((entries) => {
    entries.forEach((entry, i) => {
        if (entry.isIntersecting) {
            setTimeout(() => entry.target.classList.add('visible'), i * 80);
        }
    });
}, { threshold: 0.12 });
revealEls.forEach(el => io.observe(el));

// Stagger siblings
document.querySelectorAll('.skill-category').forEach((el, i) => {
    el.style.transitionDelay = (i * 0.08) + 's';
});
document.querySelectorAll('.project-card').forEach((el, i) => {
    el.style.transitionDelay = (i * 0.1) + 's';
});