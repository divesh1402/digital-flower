/* =========================================================================
   FOR MY LOVE — SCRIPT
   Handles: night-sky ambiance (stars, dust, fireflies, hearts, fog),
   cursor glow + particle trail, the full seed-to-rose GSAP timeline,
   idle "alive" loops (wind sway, glow pulses, sparkles), the typewriter
   love-letter reveal, and the music player.
========================================================================= */

'use strict';

/* -------------------------------------------------------------------------
   UTILITIES
------------------------------------------------------------------------- */
const rand = (min, max) => Math.random() * (max - min) + min;
const choice = (arr) => arr[Math.floor(Math.random() * arr.length)];
const isTouchDevice = window.matchMedia('(hover: none)').matches;
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* =========================================================================
   1. STARFIELD  (canvas, twinkling)
========================================================================= */
function initStarfield() {
  const canvas = document.getElementById('stars-canvas');
  const ctx = canvas.getContext('2d');
  let stars = [];
  let w, h;

  function resize() {
    w = canvas.width = window.innerWidth;
    h = canvas.height = window.innerHeight;
    const count = Math.floor((w * h) / 6000); // density scales with screen size
    stars = Array.from({ length: count }, () => ({
      x: rand(0, w),
      y: rand(0, h * 0.85), // keep stars mostly in the upper sky
      radius: rand(0.4, 1.6),
      baseAlpha: rand(0.3, 1),
      twinkleSpeed: rand(0.4, 1.6),
      phase: rand(0, Math.PI * 2),
    }));
  }

  function draw(time) {
    ctx.clearRect(0, 0, w, h);
    for (const star of stars) {
      const twinkle = Math.sin(time * 0.001 * star.twinkleSpeed + star.phase);
      const alpha = star.baseAlpha * (0.6 + 0.4 * twinkle);
      ctx.beginPath();
      ctx.arc(star.x, star.y, star.radius, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(255, 250, 235, ${Math.max(0, alpha)})`;
      ctx.fill();
      // occasional soft glow on brighter stars
      if (star.radius > 1.2) {
        ctx.beginPath();
        ctx.arc(star.x, star.y, star.radius * 3, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 250, 235, ${Math.max(0, alpha) * 0.08})`;
        ctx.fill();
      }
    }
    requestAnimationFrame(draw);
  }

  window.addEventListener('resize', resize);
  resize();
  requestAnimationFrame(draw);
}

/* =========================================================================
   2. AMBIENT DUST / GLOW PARTICLES  (canvas, slow upward drift)
========================================================================= */
function initDustParticles() {
  const canvas = document.getElementById('dust-canvas');
  const ctx = canvas.getContext('2d');
  let particles = [];
  let w, h;

  function resize() {
    w = canvas.width = window.innerWidth;
    h = canvas.height = window.innerHeight;
    const count = Math.floor((w * h) / 28000);
    particles = Array.from({ length: count }, () => spawnParticle());
  }

  function spawnParticle() {
    return {
      x: rand(0, w),
      y: rand(0, h),
      radius: rand(1, 3),
      speed: rand(0.1, 0.4),
      drift: rand(-0.15, 0.15),
      alpha: rand(0.08, 0.35),
    };
  }

  function draw() {
    ctx.clearRect(0, 0, w, h);
    for (const p of particles) {
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(232, 195, 122, ${p.alpha})`;
      ctx.fill();
      p.y -= p.speed;
      p.x += p.drift;
      if (p.y < -10) { p.y = h + 10; p.x = rand(0, w); }
    }
    requestAnimationFrame(draw);
  }

  window.addEventListener('resize', resize);
  resize();
  requestAnimationFrame(draw);
}

/* =========================================================================
   3. FIREFLIES  (DOM divs animated with GSAP random flight paths)
========================================================================= */
function initFireflies(count = 14) {
  const container = document.getElementById('fireflies');

  for (let i = 0; i < count; i++) {
    const fly = document.createElement('div');
    fly.className = 'firefly';
    const startX = rand(0, window.innerWidth);
    const startY = rand(window.innerHeight * 0.3, window.innerHeight * 0.95);
    fly.style.left = `${startX}px`;
    fly.style.top = `${startY}px`;
    container.appendChild(fly);
    flyRandomly(fly);
  }

  function flyRandomly(el) {
    const nextX = rand(0, window.innerWidth);
    const nextY = rand(window.innerHeight * 0.25, window.innerHeight * 0.95);
    const duration = rand(4, 9);

    gsap.to(el, {
      x: `+=${nextX - parseFloat(el.style.left)}`,
      y: `+=${nextY - parseFloat(el.style.top)}`,
      duration,
      ease: 'sine.inOut',
      onComplete: () => flyRandomly(el),
    });

    // independent flicker
    gsap.to(el, {
      opacity: rand(0.15, 1),
      duration: rand(0.6, 1.8),
      repeat: -1,
      yoyo: true,
      ease: 'sine.inOut',
    });
  }
}

/* =========================================================================
   4. FLOATING HEARTS  (small SVG hearts drifting upward + fading)
========================================================================= */
function spawnFloatingHeart() {
  const layer = document.getElementById('hearts-layer');
  const heart = document.createElement('div');
  heart.className = 'floating-heart';

  const size = rand(10, 22);
  const startX = rand(10, window.innerWidth - 10);
  const hue = choice(['#ff8fa3', '#ffb6c8', '#e8c37a']);

  heart.innerHTML = `<svg width="${size}" height="${size}" viewBox="0 0 32 29">
      <path d="M16 29 C 4 20 -2 12 2 6 C 6 0 14 1 16 8 C 18 1 26 0 30 6 C 34 12 28 20 16 29 Z" fill="${hue}"/>
    </svg>`;

  heart.style.left = `${startX}px`;
  heart.style.bottom = '-30px';
  layer.appendChild(heart);

  gsap.timeline({ onComplete: () => heart.remove() })
    .to(heart, { opacity: 0.85, duration: 0.6 }, 0)
    .to(heart, {
      y: -window.innerHeight * rand(0.6, 1.05),
      x: `+=${rand(-60, 60)}`,
      rotation: rand(-25, 25),
      duration: rand(6, 10),
      ease: 'sine.out',
    }, 0)
    .to(heart, { opacity: 0, duration: 1 }, '-=1.2');
}

function startHeartLoop() {
  spawnFloatingHeart();
  setInterval(spawnFloatingHeart, rand(2200, 3600));
}

/* =========================================================================
   5. CURSOR GLOW + PARTICLE TRAIL
========================================================================= */
function initCursorEffects() {
  if (isTouchDevice) return;

  const glow = document.getElementById('cursor-glow');
  const canvas = document.getElementById('trail-canvas');
  const ctx = canvas.getContext('2d');
  let w, h, trailParticles = [];
  let mouseX = window.innerWidth / 2, mouseY = window.innerHeight / 2;

  function resize() { w = canvas.width = window.innerWidth; h = canvas.height = window.innerHeight; }
  window.addEventListener('resize', resize);
  resize();

  window.addEventListener('mousemove', (e) => {
    mouseX = e.clientX; mouseY = e.clientY;
    gsap.to(glow, { x: mouseX, y: mouseY, duration: 0.5, ease: 'power2.out' });

    // spawn a couple of sparkling trail particles per move event
    for (let i = 0; i < 2; i++) {
      trailParticles.push({
        x: mouseX + rand(-4, 4),
        y: mouseY + rand(-4, 4),
        radius: rand(1, 3),
        life: 1,
        decay: rand(0.015, 0.03),
        color: choice(['255,182,200', '232,195,122', '255,255,255']),
      });
    }
    if (trailParticles.length > 180) trailParticles.splice(0, trailParticles.length - 180);
  });

  function draw() {
    ctx.clearRect(0, 0, w, h);
    trailParticles.forEach((p) => {
      p.life -= p.decay;
      p.y -= 0.3;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius * p.life, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${p.color}, ${Math.max(0, p.life)})`;
      ctx.fill();
    });
    trailParticles = trailParticles.filter((p) => p.life > 0);
    requestAnimationFrame(draw);
  }
  requestAnimationFrame(draw);
}

/* =========================================================================
   6. PETAL GENERATION
   A single reusable petal path (tip pointing "up" / -Y from its own base at
   the origin) is cloned & arranged radially to build a full, layered rose.
========================================================================= */
const PETAL_PATH_D = 'M0,0 C -24,-8 -30,-38 -11,-58 C -6,-67 6,-67 11,-58 C 30,-38 24,-8 0,0 Z';

function buildRosePetals() {
  const layers = [
    { group: 'petal-layer-back',   count: 6, radiusScale: 0.42, fill: 'url(#petalGradInner)', rotOffset: 0,  angleJitter: 4  },
    { group: 'petal-layer-mid',    count: 7, radiusScale: 0.68, fill: 'url(#petalGradMid)',   rotOffset: 22, angleJitter: 5  },
    { group: 'petal-layer-front',  count: 8, radiusScale: 0.95, fill: 'url(#petalGradOuter)', rotOffset: 10, angleJitter: 6  },
  ];

  const allPetals = [];

  layers.forEach((layer) => {
    const groupEl = document.getElementById(layer.group);
    const angleStep = 360 / layer.count;

    for (let i = 0; i < layer.count; i++) {
      const baseAngle = i * angleStep + layer.rotOffset + rand(-layer.angleJitter, layer.angleJitter);
      const petal = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      petal.setAttribute('d', PETAL_PATH_D);
      petal.setAttribute('fill', layer.fill);
      petal.setAttribute('filter', 'url(#petalShadow)');
      petal.classList.add('petal');

      // start fully closed at the flower's center (scale 0) — bloom animates this
      // NOTE: no transform-box override here — we deliberately keep the default
      // SVG coordinate space so transform-origin "0 0" lines up with the flower's
      // true center (where every petal path's own local origin already sits).
      const finalScale = layer.radiusScale;
      petal.style.transformOrigin = '0px 0px';
      petal.style.transform = `rotate(${baseAngle}deg) scale(0)`;

      petal.dataset.finalScale = finalScale;
      petal.dataset.angle = baseAngle;

      groupEl.appendChild(petal);
      allPetals.push(petal);
    }
  });

  // tiny center bud petals (the very core of the rose, curled tight)
  const centerGroup = document.getElementById('petal-layer-center');
  for (let i = 0; i < 4; i++) {
    const angle = i * 90 + rand(-8, 8);
    const petal = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    petal.setAttribute('d', PETAL_PATH_D);
    petal.setAttribute('fill', 'url(#petalGradInner)');
    petal.classList.add('petal', 'petal-center');
    petal.style.transformOrigin = '0px 0px';
    petal.style.transform = `rotate(${angle}deg) scale(0)`;
    petal.dataset.finalScale = 0.24;
    petal.dataset.angle = angle;
    centerGroup.appendChild(petal);
    allPetals.push(petal);
  }

  return allPetals;
}

/* =========================================================================
   7. SPARKLE SVG (small four-point star used around the bloomed flower)
========================================================================= */
function spawnSparkles(count = 10) {
  const layer = document.getElementById('sparkles-layer');
  const centerX = 50, centerY = 25; // approx % position of flower head within scene

  for (let i = 0; i < count; i++) {
    const sparkle = document.createElement('div');
    sparkle.className = 'sparkle';
    const angle = rand(0, Math.PI * 2);
    const dist = rand(8, 30);
    sparkle.style.left = `calc(${centerX}% + ${Math.cos(angle) * dist}%)`;
    sparkle.style.top = `calc(${centerY}% + ${Math.sin(angle) * dist * 0.6}%)`;
    sparkle.innerHTML = `<svg viewBox="0 0 20 20"><path d="M10 0 C 10 6 14 10 20 10 C 14 10 10 14 10 20 C 10 14 6 10 0 10 C 6 10 10 6 10 0 Z" fill="#fff3d6"/></svg>`;
    layer.appendChild(sparkle);

    gsap.timeline({ repeat: -1, delay: rand(0, 2) })
      .to(sparkle, { opacity: 1, scale: 1, duration: 0.5, ease: 'power2.out' }, 0)
      .fromTo(sparkle, { scale: 0.3 }, { scale: 1, duration: 0.5, ease: 'back.out(3)' }, 0)
      .to(sparkle, { opacity: 0, scale: 0.2, duration: 0.8, ease: 'power1.in' }, 1.4)
      .set(sparkle, { opacity: 0 }, 1.4)
      .to({}, { duration: rand(1, 2.5) }); // pause before next twinkle
  }
}

/* =========================================================================
   8. MAIN GROWTH TIMELINE — seed → root → stem → leaves → bud → bloom
========================================================================= */
function playGrowthTimeline(petals) {
  const tl = gsap.timeline({ defaults: { ease: 'power2.out' } });

  const stemPath = document.getElementById('stem-path');
  const rootPath = document.getElementById('root-path');
  const seed = document.getElementById('seed');
  const groundGroup = document.getElementById('ground-group');
  const budGroup = document.getElementById('bud-group');
  const sepals = document.querySelectorAll('.sepal');
  const bloomLight = document.getElementById('bloom-light');

  // Prep: measure stem & root path lengths for the "hand-drawn growth" effect
  const stemLength = stemPath.getTotalLength();
  const rootLength = rootPath.getTotalLength();
  gsap.set(stemPath, { strokeDasharray: stemLength, strokeDashoffset: stemLength });
  gsap.set(rootPath, { strokeDasharray: rootLength, strokeDashoffset: rootLength });

  // 1. GROUND APPEARS ------------------------------------------------------
  tl.to(groundGroup, { opacity: 1, duration: 1.1, ease: 'power1.out' });

  // 2. SEED FALLS FROM ABOVE ------------------------------------------------
  // The seed starts at cy=-40 (off-screen above). 'y' animates a CSS
  // translation on top of that, so the delta needed to land at the soil
  // surface (cy≈828) is 828 - (-40) = 868px.
  tl.to(seed, {
    y: 868,
    duration: 1.1,
    ease: 'bounce.out',
  }, '+=0.1');

  // 3. SEED SETTLES / SINKS INTO SOIL --------------------------------------
  tl.to(seed, { y: '+=14', scale: 0.4, opacity: 0, duration: 0.6, ease: 'power1.in', transformOrigin: '50% 50%' }, '+=0.15');

  // 4. ROOT GROWS DOWNWARD ---------------------------------------------------
  tl.to(rootPath, { opacity: 1, duration: 0.2 }, '<');
  tl.to(rootPath, { strokeDashoffset: 0, duration: 1.4, ease: 'power2.inOut' }, '<');

  // 5. STEM GROWS UPWARD (realistic organic ease) ----------------------------
  tl.to(stemPath, { strokeDashoffset: 0, duration: 2.6, ease: 'power2.inOut' }, '-=0.4');

  // 6. LEAVES APPEAR ONE BY ONE — each with a distinct personality -----------
  tl.fromTo('#leaf-1', { scale: 0, rotation: -25, opacity: 0 }, {
    scale: 1, rotation: 0, opacity: 1, duration: 1.1, ease: 'back.out(2.2)', transformOrigin: '305px 640px',
  }, '-=1.2');

  tl.fromTo('#leaf-2', { scale: 0, rotation: 30, opacity: 0 }, {
    scale: 1, rotation: 0, opacity: 1, duration: 1.3, ease: 'elastic.out(1, 0.55)', transformOrigin: '296px 520px',
  }, '-=0.6');

  tl.fromTo('#leaf-3', { scale: 0, rotation: -15, opacity: 0 }, {
    scale: 1, rotation: 0, opacity: 1, duration: 0.9, ease: 'back.out(3)', transformOrigin: '300px 720px',
  }, '-=0.5');

  // 7. BUD APPEARS -----------------------------------------------------------
  tl.fromTo(budGroup, { scale: 0, opacity: 0 }, {
    scale: 1, opacity: 1, duration: 1, ease: 'back.out(1.8)', transformOrigin: '300px 232px',
  }, '-=0.2');

  // gentle "breathing" of the bud before it opens
  tl.to(budGroup, { scale: 1.06, duration: 0.5, yoyo: true, repeat: 3, ease: 'sine.inOut', transformOrigin: '300px 232px' });

  // 8. BUD SLOWLY OPENS — sepals peel back to reveal the petals ---------------
  sepals.forEach((sepal, i) => {
    tl.to(sepal, {
      rotation: i === 1 ? 55 : (i === 0 ? -55 : 65),
      x: i === 0 ? -14 : (i === 1 ? 14 : 0),
      y: 6,
      opacity: 0.15,
      duration: 1,
      ease: 'power2.inOut',
      transformOrigin: '300px 240px',
    }, i === 0 ? '+=0.1' : '-=0.85');
  });

  // 9. EACH PETAL BLOOMS INDIVIDUALLY (not all at once) -----------------------
  // shuffle order slightly within each layer for organic, non-mechanical bloom
  const shuffled = [...petals].sort(() => Math.random() - 0.5);

  shuffled.forEach((petal, i) => {
    const angle = parseFloat(petal.dataset.angle);
    const finalScale = parseFloat(petal.dataset.finalScale);
    tl.to(petal, {
      duration: rand(0.7, 1.1),
      ease: 'back.out(1.6)',
      onUpdate: function () {
        const p = this.progress();
        const currentScale = finalScale * p;
        const wobble = Math.sin(p * Math.PI) * 6; // slight outward flourish while opening
        petal.style.transform = `rotate(${angle + wobble}deg) scale(${currentScale})`;
      },
    }, i === 0 ? '-=0.3' : `-=${rand(0.55, 0.75)}`); // heavy overlap = petals bloom in a flowing cascade, still individually
  });

  // 10. BLOOM LIGHT + GLOW PULSE ------------------------------------------------
  tl.to(bloomLight, { opacity: 1, width: '340px', height: '340px', duration: 1.4, ease: 'power2.out' }, '-=0.6');
  tl.to(bloomLight, { opacity: 0.55, duration: 1.8, yoyo: true, repeat: -1, ease: 'sine.inOut' });

  // sparkles + idle loops kick off once the rose is fully bloomed
  tl.call(() => {
    spawnSparkles(9);
    startIdleWindSway();
    startHeartLoop();
  });

  // 11. MESSAGE CARD REVEAL + TYPEWRITER -----------------------------------------
  tl.to('#message-card', { opacity: 1, y: 0, duration: 1.2, ease: 'power3.out' }, '-=0.3');
  tl.to('.card-underline', { opacity: 1, duration: 0.8 }, '-=0.6');
  tl.call(() => runTypewriterSequence());

  return tl;
}

/* =========================================================================
   9. IDLE "ALIVE" LOOPS — wind sway on stem, leaves & flower head (forever)
========================================================================= */
function startIdleWindSway() {
  if (prefersReducedMotion) return;

  // The outer <g id="flower-head-position"> holds the SVG translate(300,222)
  // that positions the head; we sway the INNER <g id="flower-head"> instead,
  // whose transform-origin is local "0 0" — exactly the flower's true center —
  // so GSAP's CSS transform never has to fight the positioning translate().
  gsap.to('#flower-head', {
    rotation: 4,
    transformOrigin: '0px 0px',
    duration: 3.2,
    yoyo: true,
    repeat: -1,
    ease: 'sine.inOut',
  });

  // gentle, dreamy breathing scale layered on the same element
  gsap.to('#flower-head', {
    scale: 1.015,
    duration: 4,
    yoyo: true,
    repeat: -1,
    ease: 'sine.inOut',
    transformOrigin: '0px 0px',
  });

  gsap.to('#stem-path', {
    attr: { d: 'M300,832 C 300,700 322,610 302,520 C 280,440 314,360 300,232' },
    duration: 3.2,
    yoyo: true,
    repeat: -1,
    ease: 'sine.inOut',
  });

  document.querySelectorAll('.leaf').forEach((leaf, i) => {
    gsap.to(leaf, {
      rotation: i % 2 === 0 ? 6 : -6,
      duration: 2.4 + i * 0.4,
      yoyo: true,
      repeat: -1,
      ease: 'sine.inOut',
      delay: i * 0.3,
    });
  });
}

/* =========================================================================
   10. TYPEWRITER LOVE-LETTER SEQUENCE
========================================================================= */
function typeLine(el, text, speed = 45) {
  return new Promise((resolve) => {
    el.classList.add('typing');
    let i = 0;
    const interval = setInterval(() => {
      el.textContent = text.slice(0, i + 1);
      i++;
      if (i >= text.length) {
        clearInterval(interval);
        setTimeout(() => { el.classList.remove('typing'); resolve(); }, 400);
      }
    }, speed);
  });
}

async function runTypewriterSequence() {
  const lines = [
    { el: document.getElementById('line-1'), text: 'For My Love ❤', speed: 65, pause: 500 },
    { el: document.getElementById('line-2'), text: 'You make my world bloom every single day.', speed: 38, pause: 500 },
    { el: document.getElementById('line-3'), text: 'I Love You Forever.', speed: 55, pause: 0 },
  ];

  for (const line of lines) {
    await typeLine(line.el, line.text, line.speed);
    if (line.pause) await new Promise((r) => setTimeout(r, line.pause));
  }
}

/* =========================================================================
   11. MUSIC PLAYER
========================================================================= */
function initMusicPlayer() {
  const btn = document.getElementById('music-toggle');
  const audio = document.getElementById('bg-music');
  const iconPlay = document.getElementById('icon-play');
  const iconPause = document.getElementById('icon-pause');
  let playing = false;

  btn.addEventListener('click', () => {
    playing = !playing;
    if (playing) {
      audio.play().catch(() => { /* autoplay restrictions — user gesture already satisfied via click */ });
      btn.classList.add('playing');
      iconPlay.style.display = 'none';
      iconPause.style.display = 'inline-block';
      btn.setAttribute('aria-label', 'Pause background music');
    } else {
      audio.pause();
      btn.classList.remove('playing');
      iconPlay.style.display = 'inline-block';
      iconPause.style.display = 'none';
      btn.setAttribute('aria-label', 'Play background music');
    }
  });
}

/* =========================================================================
   12. BOOTSTRAP — wait for load, hide veil, then run the whole experience
========================================================================= */
window.addEventListener('load', () => {
  initStarfield();
  initDustParticles();
  initFireflies();
  initCursorEffects();
  initMusicPlayer();

  const petals = buildRosePetals();

  // Hide the loading veil, then begin the growth story
  setTimeout(() => {
    document.getElementById('loading-veil').classList.add('hide');
    setTimeout(() => playGrowthTimeline(petals), 500);
  }, 1400);
});
