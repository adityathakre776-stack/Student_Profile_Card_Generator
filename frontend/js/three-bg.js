/* ============================================
   THREE.JS ANIMATED PARTICLE BACKGROUND
   Immersive 3D star-field with interactive
   mouse tracking and dynamic connections
   ============================================ */

(function () {
    'use strict';

    // ─── SETUP ──────────────────────────────────────
    const canvas = document.getElementById('bgCanvas');
    if (!canvas || typeof THREE === 'undefined') return;

    const renderer = new THREE.WebGLRenderer({
        canvas,
        alpha: true,
        antialias: true,
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(window.innerWidth, window.innerHeight);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 1000);
    camera.position.z = 50;

    // ─── MOUSE TRACKING ────────────────────────────
    const mouse = { x: 0, y: 0, targetX: 0, targetY: 0 };

    document.addEventListener('mousemove', (e) => {
        mouse.targetX = (e.clientX / window.innerWidth) * 2 - 1;
        mouse.targetY = -(e.clientY / window.innerHeight) * 2 + 1;
    });

    // ─── PARTICLE SYSTEM (Star Field) ──────────────
    const PARTICLE_COUNT = 1200;
    const particleGeometry = new THREE.BufferGeometry();
    const positions = new Float32Array(PARTICLE_COUNT * 3);
    const colors = new Float32Array(PARTICLE_COUNT * 3);
    const sizes = new Float32Array(PARTICLE_COUNT);
    const velocities = new Float32Array(PARTICLE_COUNT * 3);

    const palette = [
        new THREE.Color('#8b5cf6'),  // purple
        new THREE.Color('#3b82f6'),  // blue
        new THREE.Color('#06b6d4'),  // cyan
        new THREE.Color('#ec4899'),  // pink
        new THREE.Color('#6366f1'),  // indigo
    ];

    for (let i = 0; i < PARTICLE_COUNT; i++) {
        const i3 = i * 3;
        positions[i3] = (Math.random() - 0.5) * 120;
        positions[i3 + 1] = (Math.random() - 0.5) * 120;
        positions[i3 + 2] = (Math.random() - 0.5) * 80;

        const color = palette[Math.floor(Math.random() * palette.length)];
        colors[i3] = color.r;
        colors[i3 + 1] = color.g;
        colors[i3 + 2] = color.b;

        sizes[i] = Math.random() * 2.5 + 0.5;

        velocities[i3] = (Math.random() - 0.5) * 0.015;
        velocities[i3 + 1] = (Math.random() - 0.5) * 0.015;
        velocities[i3 + 2] = (Math.random() - 0.5) * 0.008;
    }

    particleGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    particleGeometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    particleGeometry.setAttribute('size', new THREE.BufferAttribute(sizes, 1));

    // Custom shader for soft glowing particles
    const particleMaterial = new THREE.ShaderMaterial({
        uniforms: {
            uTime: { value: 0 },
            uMouse: { value: new THREE.Vector2(0, 0) },
            uPixelRatio: { value: renderer.getPixelRatio() },
        },
        vertexShader: `
            attribute float size;
            attribute vec3 color;
            varying vec3 vColor;
            varying float vAlpha;
            uniform float uTime;
            uniform vec2 uMouse;
            uniform float uPixelRatio;

            void main() {
                vColor = color;

                vec3 pos = position;

                // Gentle wave motion
                pos.x += sin(uTime * 0.3 + position.y * 0.05) * 0.8;
                pos.y += cos(uTime * 0.25 + position.x * 0.04) * 0.6;

                // Mouse influence
                float dist = length(pos.xy - uMouse * 30.0);
                float influence = smoothstep(25.0, 0.0, dist);
                pos.x += uMouse.x * influence * 5.0;
                pos.y += uMouse.y * influence * 5.0;

                vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
                float distToCamera = -mvPosition.z;

                gl_PointSize = size * uPixelRatio * (40.0 / distToCamera);
                gl_Position = projectionMatrix * mvPosition;

                // Depth-based alpha
                vAlpha = smoothstep(80.0, 10.0, distToCamera) * 0.8;
            }
        `,
        fragmentShader: `
            varying vec3 vColor;
            varying float vAlpha;

            void main() {
                float d = length(gl_PointCoord - vec2(0.5));
                if (d > 0.5) discard;

                // Soft glow falloff
                float alpha = smoothstep(0.5, 0.0, d) * vAlpha;

                // Core brightness
                float core = smoothstep(0.2, 0.0, d);
                vec3 col = mix(vColor, vec3(1.0), core * 0.4);

                gl_FragColor = vec4(col, alpha);
            }
        `,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
    });

    const particles = new THREE.Points(particleGeometry, particleMaterial);
    scene.add(particles);

    // ─── CONNECTING LINES (Constellation Effect) ───
    const MAX_CONNECTIONS = 150;
    const linePositions = new Float32Array(MAX_CONNECTIONS * 6);
    const lineColors = new Float32Array(MAX_CONNECTIONS * 6);
    const lineGeometry = new THREE.BufferGeometry();
    lineGeometry.setAttribute('position', new THREE.BufferAttribute(linePositions, 3));
    lineGeometry.setAttribute('color', new THREE.BufferAttribute(lineColors, 3));

    const lineMaterial = new THREE.LineBasicMaterial({
        vertexColors: true,
        transparent: true,
        opacity: 0.12,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
    });

    const lines = new THREE.LineSegments(lineGeometry, lineMaterial);
    scene.add(lines);

    // ─── FLOATING GEOMETRIC SHAPES ─────────────────
    const geometries = [];

    // Wireframe icosahedron
    const icoGeo = new THREE.IcosahedronGeometry(3, 1);
    const icoMat = new THREE.MeshBasicMaterial({
        color: '#8b5cf6',
        wireframe: true,
        transparent: true,
        opacity: 0.06,
    });
    const ico = new THREE.Mesh(icoGeo, icoMat);
    ico.position.set(-30, 15, -20);
    scene.add(ico);
    geometries.push({ mesh: ico, rotSpeed: 0.003, floatOffset: 0 });

    // Wireframe octahedron
    const octGeo = new THREE.OctahedronGeometry(2.5, 0);
    const octMat = new THREE.MeshBasicMaterial({
        color: '#3b82f6',
        wireframe: true,
        transparent: true,
        opacity: 0.05,
    });
    const oct = new THREE.Mesh(octGeo, octMat);
    oct.position.set(35, -10, -15);
    scene.add(oct);
    geometries.push({ mesh: oct, rotSpeed: 0.004, floatOffset: 2 });

    // Wireframe torus
    const torusGeo = new THREE.TorusGeometry(4, 0.6, 8, 24);
    const torusMat = new THREE.MeshBasicMaterial({
        color: '#06b6d4',
        wireframe: true,
        transparent: true,
        opacity: 0.04,
    });
    const torus = new THREE.Mesh(torusGeo, torusMat);
    torus.position.set(20, 20, -25);
    scene.add(torus);
    geometries.push({ mesh: torus, rotSpeed: 0.002, floatOffset: 4 });

    // ─── ANIMATION LOOP ────────────────────────────
    const clock = new THREE.Clock();

    function updateConnections() {
        const posAttr = particleGeometry.attributes.position;
        let lineIdx = 0;
        const threshold = 12;

        // Only check a subset for performance
        for (let i = 0; i < Math.min(PARTICLE_COUNT, 100); i++) {
            const x1 = posAttr.array[i * 3];
            const y1 = posAttr.array[i * 3 + 1];
            const z1 = posAttr.array[i * 3 + 2];

            for (let j = i + 1; j < Math.min(PARTICLE_COUNT, 100); j++) {
                if (lineIdx >= MAX_CONNECTIONS) break;

                const x2 = posAttr.array[j * 3];
                const y2 = posAttr.array[j * 3 + 1];
                const z2 = posAttr.array[j * 3 + 2];

                const dx = x1 - x2, dy = y1 - y2, dz = z1 - z2;
                const dist = Math.sqrt(dx * dx + dy * dy + dz * dz);

                if (dist < threshold) {
                    const alpha = 1 - dist / threshold;
                    const li = lineIdx * 6;
                    linePositions[li] = x1;
                    linePositions[li + 1] = y1;
                    linePositions[li + 2] = z1;
                    linePositions[li + 3] = x2;
                    linePositions[li + 4] = y2;
                    linePositions[li + 5] = z2;

                    lineColors[li] = 0.55 * alpha;
                    lineColors[li + 1] = 0.36 * alpha;
                    lineColors[li + 2] = 0.96 * alpha;
                    lineColors[li + 3] = 0.23 * alpha;
                    lineColors[li + 4] = 0.51 * alpha;
                    lineColors[li + 5] = 0.96 * alpha;
                    lineIdx++;
                }
            }
            if (lineIdx >= MAX_CONNECTIONS) break;
        }

        // Zero out unused
        for (let i = lineIdx * 6; i < MAX_CONNECTIONS * 6; i++) {
            linePositions[i] = 0;
            lineColors[i] = 0;
        }

        lineGeometry.attributes.position.needsUpdate = true;
        lineGeometry.attributes.color.needsUpdate = true;
        lineGeometry.setDrawRange(0, lineIdx * 2);
    }

    function animate() {
        requestAnimationFrame(animate);

        const elapsed = clock.getElapsedTime();

        // Smooth mouse interpolation
        mouse.x += (mouse.targetX - mouse.x) * 0.05;
        mouse.y += (mouse.targetY - mouse.y) * 0.05;

        // Update shader uniforms
        particleMaterial.uniforms.uTime.value = elapsed;
        particleMaterial.uniforms.uMouse.value.set(mouse.x, mouse.y);

        // Drift particles slowly
        const posAttr = particleGeometry.attributes.position;
        for (let i = 0; i < PARTICLE_COUNT; i++) {
            const i3 = i * 3;
            posAttr.array[i3] += velocities[i3];
            posAttr.array[i3 + 1] += velocities[i3 + 1];
            posAttr.array[i3 + 2] += velocities[i3 + 2];

            // Wrap around boundaries
            if (posAttr.array[i3] > 60) posAttr.array[i3] = -60;
            if (posAttr.array[i3] < -60) posAttr.array[i3] = 60;
            if (posAttr.array[i3 + 1] > 60) posAttr.array[i3 + 1] = -60;
            if (posAttr.array[i3 + 1] < -60) posAttr.array[i3 + 1] = 60;
            if (posAttr.array[i3 + 2] > 40) posAttr.array[i3 + 2] = -40;
            if (posAttr.array[i3 + 2] < -40) posAttr.array[i3 + 2] = 40;
        }
        posAttr.needsUpdate = true;

        // Update connections every few frames
        if (Math.floor(elapsed * 10) % 3 === 0) {
            updateConnections();
        }

        // Rotate / float geometric shapes
        geometries.forEach(({ mesh, rotSpeed, floatOffset }) => {
            mesh.rotation.x += rotSpeed;
            mesh.rotation.y += rotSpeed * 1.3;
            mesh.position.y += Math.sin(elapsed * 0.5 + floatOffset) * 0.01;
        });

        // Slight camera parallax from mouse
        camera.position.x += (mouse.x * 4 - camera.position.x) * 0.02;
        camera.position.y += (mouse.y * 3 - camera.position.y) * 0.02;
        camera.lookAt(0, 0, 0);

        renderer.render(scene, camera);
    }

    animate();

    // ─── RESIZE HANDLER ─────────────────────────────
    window.addEventListener('resize', () => {
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(window.innerWidth, window.innerHeight);
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        particleMaterial.uniforms.uPixelRatio.value = renderer.getPixelRatio();
    });

    // ─── THEME AWARE (lighter particles in light mode) ──
    const observer = new MutationObserver(() => {
        const isLight = document.documentElement.getAttribute('data-theme') === 'light';
        particleMaterial.uniforms.uTime.value = clock.getElapsedTime(); // trigger re-render
        lineMaterial.opacity = isLight ? 0.06 : 0.12;
        geometries.forEach(({ mesh }) => {
            mesh.material.opacity = isLight ? 0.03 : 0.06;
        });
    });
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

    // ─── CARD FLOATING PARTICLES (CSS, not Three.js) ─
    function spawnCardParticles() {
        const container = document.getElementById('cardParticles');
        if (!container) return;
        container.innerHTML = '';
        for (let i = 0; i < 12; i++) {
            const el = document.createElement('div');
            el.className = 'card-particle';
            el.style.left = Math.random() * 100 + '%';
            el.style.animationDelay = Math.random() * 6 + 's';
            el.style.animationDuration = (4 + Math.random() * 4) + 's';
            el.style.width = (2 + Math.random() * 3) + 'px';
            el.style.height = el.style.width;
            container.appendChild(el);
        }
    }
    spawnCardParticles();

    // ─── 3D CARD TILT EFFECT ────────────────────────
    const cardWrapper = document.getElementById('card3dWrapper');
    const cardContainer = document.getElementById('card3dContainer');
    const cardLight = document.getElementById('cardLightEffect');

    if (cardWrapper && cardContainer) {
        cardContainer.addEventListener('mousemove', (e) => {
            const rect = cardContainer.getBoundingClientRect();
            const x = (e.clientX - rect.left) / rect.width;
            const y = (e.clientY - rect.top) / rect.height;

            const rotateY = (x - 0.5) * 25;  // max ±12.5 deg
            const rotateX = (0.5 - y) * 20;  // max ±10 deg

            cardWrapper.style.transform =
                `rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1.04, 1.04, 1.04)`;

            // Move light effect
            if (cardLight) {
                cardLight.style.left = (x * 100) + '%';
                cardLight.style.top = (y * 100) + '%';
            }
        });

        cardContainer.addEventListener('mouseleave', () => {
            cardWrapper.style.transform = 'rotateX(0) rotateY(0) scale3d(1, 1, 1)';
            cardWrapper.style.transition = 'transform 0.6s cubic-bezier(0.34, 1.56, 0.64, 1)';
            setTimeout(() => { cardWrapper.style.transition = 'transform 0.15s ease-out'; }, 600);
        });

        cardContainer.addEventListener('mouseenter', () => {
            cardWrapper.style.transition = 'transform 0.15s ease-out';
        });
    }
})();
