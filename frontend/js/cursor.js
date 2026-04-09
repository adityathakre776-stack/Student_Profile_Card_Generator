/* ============================================
   PREMIUM CUSTOM CURSOR SYSTEM
   Dot + Ring + Glow + Trail + Magnetic Effect
   + Click Burst Particles + Hover Morphing
   ============================================ */

(function () {
    'use strict';

    // Skip on touch devices
    if ('ontouchstart' in window || navigator.maxTouchPoints > 0) {
        document.body.style.cursor = 'auto';
        return;
    }

    // ─── DOM REFS ────────────────────────────────────
    const dot = document.getElementById('cursorDot');
    const ring = document.getElementById('cursorRing');
    const glow = document.getElementById('cursorGlow');
    const trail = document.getElementById('cursorTrail');

    if (!dot || !ring || !glow) return;

    // ─── STATE ──────────────────────────────────────
    const cursor = {
        x: window.innerWidth / 2,
        y: window.innerHeight / 2,
        dotX: window.innerWidth / 2,
        dotY: window.innerHeight / 2,
        ringX: window.innerWidth / 2,
        ringY: window.innerHeight / 2,
        glowX: window.innerWidth / 2,
        glowY: window.innerHeight / 2,
        isHovering: false,
        isClicking: false,
        isHidden: false,
        hoverScale: 1,
        targetHoverScale: 1,
    };

    // Trail history
    const TRAIL_LENGTH = 8;
    const trailDots = [];

    // ─── CREATE TRAIL DOTS ──────────────────────────
    for (let i = 0; i < TRAIL_LENGTH; i++) {
        const el = document.createElement('div');
        el.className = 'trail-dot';
        el.style.cssText = `
            position: fixed;
            width: ${6 - i * 0.5}px;
            height: ${6 - i * 0.5}px;
            border-radius: 50%;
            background: linear-gradient(135deg, rgba(139, 92, 246, ${0.4 - i * 0.04}), rgba(59, 130, 246, ${0.3 - i * 0.03}));
            pointer-events: none;
            z-index: 99997;
            transform: translate(-50%, -50%);
            transition: opacity 0.3s ease;
            will-change: left, top;
            box-shadow: 0 0 ${8 - i}px rgba(139, 92, 246, ${0.2 - i * 0.02});
        `;
        document.body.appendChild(el);
        trailDots.push({
            el,
            x: cursor.x,
            y: cursor.y,
        });
    }

    // ─── MOUSE MOVE ─────────────────────────────────
    document.addEventListener('mousemove', (e) => {
        cursor.x = e.clientX;
        cursor.y = e.clientY;

        if (cursor.isHidden) {
            cursor.isHidden = false;
            dot.style.opacity = '1';
            ring.style.opacity = '1';
            glow.style.opacity = '1';
            trailDots.forEach(t => t.el.style.opacity = '1');
        }
    });

    // ─── MOUSE LEAVE / ENTER ─────────────────────────
    document.addEventListener('mouseleave', () => {
        cursor.isHidden = true;
        dot.style.opacity = '0';
        ring.style.opacity = '0';
        glow.style.opacity = '0';
        trailDots.forEach(t => t.el.style.opacity = '0');
    });

    document.addEventListener('mouseenter', () => {
        cursor.isHidden = false;
        dot.style.opacity = '1';
        ring.style.opacity = '1';
        glow.style.opacity = '1';
        trailDots.forEach(t => t.el.style.opacity = '1');
    });

    // ─── MOUSE DOWN / UP (Click Effect) ─────────────
    document.addEventListener('mousedown', () => {
        cursor.isClicking = true;
        dot.classList.add('clicking');
        ring.classList.add('clicking');
        spawnClickBurst(cursor.x, cursor.y);
    });

    document.addEventListener('mouseup', () => {
        cursor.isClicking = false;
        dot.classList.remove('clicking');
        ring.classList.remove('clicking');
    });

    // ─── CLICK BURST PARTICLES ──────────────────────
    function spawnClickBurst(x, y) {
        const count = 8;
        for (let i = 0; i < count; i++) {
            const particle = document.createElement('div');
            particle.className = 'click-particle';
            const angle = (Math.PI * 2 / count) * i + (Math.random() - 0.5) * 0.5;
            const distance = 30 + Math.random() * 40;
            const size = 3 + Math.random() * 4;
            const hue = 250 + Math.random() * 60; // purple-blue range

            particle.style.cssText = `
                position: fixed;
                left: ${x}px;
                top: ${y}px;
                width: ${size}px;
                height: ${size}px;
                border-radius: 50%;
                background: hsl(${hue}, 80%, 65%);
                pointer-events: none;
                z-index: 100001;
                transform: translate(-50%, -50%);
                box-shadow: 0 0 8px hsl(${hue}, 80%, 65%);
                animation: clickBurst 0.6s cubic-bezier(0.4, 0, 0.2, 1) forwards;
                --burst-x: ${Math.cos(angle) * distance}px;
                --burst-y: ${Math.sin(angle) * distance}px;
            `;
            document.body.appendChild(particle);
            setTimeout(() => particle.remove(), 650);
        }
    }

    // ─── HOVER DETECTION (Interactive Elements) ─────
    const HOVER_SELECTORS = [
        'a', 'button', '.btn', '.btn-icon', '.theme-option',
        '.theme-toggle', '.photo-upload', '.nav-link',
        '.modal-close', '.saved-card-wrapper',
        '.skill-chip', '.profile-card'
    ].join(', ');

    const TEXT_SELECTORS = 'input, textarea, [contenteditable]';

    document.addEventListener('mouseover', (e) => {
        const interactive = e.target.closest(HOVER_SELECTORS);
        const textField = e.target.closest(TEXT_SELECTORS);

        if (textField) {
            cursor.isHovering = true;
            cursor.targetHoverScale = 0.5;
            dot.classList.add('text-mode');
            ring.classList.add('text-mode');
        } else if (interactive) {
            cursor.isHovering = true;
            cursor.targetHoverScale = 2.2;
            dot.classList.add('hovering');
            ring.classList.add('hovering');
            dot.classList.remove('text-mode');
            ring.classList.remove('text-mode');
        }
    });

    document.addEventListener('mouseout', (e) => {
        const interactive = e.target.closest(HOVER_SELECTORS);
        const textField = e.target.closest(TEXT_SELECTORS);

        if (interactive || textField) {
            cursor.isHovering = false;
            cursor.targetHoverScale = 1;
            dot.classList.remove('hovering', 'text-mode');
            ring.classList.remove('hovering', 'text-mode');
        }
    });

    // ─── MAGNETIC EFFECT (Buttons pull cursor) ──────
    const MAGNETIC_SELECTORS = '.btn, .theme-toggle, .theme-option, .nav-link, .btn-icon';
    const MAGNETIC_STRENGTH = 0.35;
    const MAGNETIC_RADIUS = 80;

    function applyMagnetic() {
        const magneticEls = document.querySelectorAll(MAGNETIC_SELECTORS);
        let pulled = false;

        magneticEls.forEach(el => {
            const rect = el.getBoundingClientRect();
            const cx = rect.left + rect.width / 2;
            const cy = rect.top + rect.height / 2;
            const dx = cursor.x - cx;
            const dy = cursor.y - cy;
            const dist = Math.sqrt(dx * dx + dy * dy);

            if (dist < MAGNETIC_RADIUS) {
                const pull = (1 - dist / MAGNETIC_RADIUS) * MAGNETIC_STRENGTH;
                el.style.transform = `translate(${dx * pull}px, ${dy * pull}px)`;
                pulled = true;
            } else {
                el.style.transform = '';
            }
        });
    }

    // ─── ANIMATION LOOP ─────────────────────────────
    function animate() {
        // Smooth easing for dot (fast follow)
        const dotEase = 0.25;
        cursor.dotX += (cursor.x - cursor.dotX) * dotEase;
        cursor.dotY += (cursor.y - cursor.dotY) * dotEase;

        // Smooth easing for ring (slower, elastic follow)
        const ringEase = 0.12;
        cursor.ringX += (cursor.x - cursor.ringX) * ringEase;
        cursor.ringY += (cursor.y - cursor.ringY) * ringEase;

        // Smooth easing for glow (very slow, ambient follow)
        const glowEase = 0.06;
        cursor.glowX += (cursor.x - cursor.glowX) * glowEase;
        cursor.glowY += (cursor.y - cursor.glowY) * glowEase;

        // Smooth scale interpolation
        cursor.hoverScale += (cursor.targetHoverScale - cursor.hoverScale) * 0.15;

        // Apply positions
        dot.style.left = cursor.dotX + 'px';
        dot.style.top = cursor.dotY + 'px';

        ring.style.left = cursor.ringX + 'px';
        ring.style.top = cursor.ringY + 'px';
        ring.style.width = (36 * cursor.hoverScale) + 'px';
        ring.style.height = (36 * cursor.hoverScale) + 'px';

        glow.style.left = cursor.glowX + 'px';
        glow.style.top = cursor.glowY + 'px';

        // Trail dots
        for (let i = 0; i < TRAIL_LENGTH; i++) {
            const prev = i === 0
                ? { x: cursor.dotX, y: cursor.dotY }
                : trailDots[i - 1];
            const ease = 0.3 - i * 0.02;
            trailDots[i].x += (prev.x - trailDots[i].x) * ease;
            trailDots[i].y += (prev.y - trailDots[i].y) * ease;
            trailDots[i].el.style.left = trailDots[i].x + 'px';
            trailDots[i].el.style.top = trailDots[i].y + 'px';
        }

        // Magnetic pull
        applyMagnetic();

        requestAnimationFrame(animate);
    }

    animate();

    // ─── DYNAMIC STYLE INJECTION ────────────────────
    const style = document.createElement('style');
    style.textContent = `
        /* Click burst particle animation */
        @keyframes clickBurst {
            0% {
                transform: translate(-50%, -50%) scale(1);
                opacity: 1;
            }
            100% {
                transform: translate(
                    calc(-50% + var(--burst-x)),
                    calc(-50% + var(--burst-y))
                ) scale(0);
                opacity: 0;
            }
        }
    `;
    document.head.appendChild(style);

})();
