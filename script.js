/* =========================================================================
   script.js — Orchestration, Confetti Engine, Parallax, Gift Interaction
   Project: A Little Digital Surprise for Ange
   ========================================================================= */

(() => {
  'use strict';

  const PALETTE = [
    '#FF786B', // Soft coral
    '#FFD66B', // Butter yellow
    '#8DCDF2', // Sky blue
    '#A9D9C5', // Mint green
    '#C8B8ED', // Soft lavender
    '#25334A', // Deep navy
  ];

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // DOM References
  const body = document.body;
  const introScreen = document.getElementById('screen-intro');
  const introCard = document.getElementById('intro-card');
  const introParticles = document.getElementById('intro-particles');
  const revealBtn = document.getElementById('reveal-btn');

  const curtain = document.getElementById('curtain-transition');
  const experience = document.getElementById('experience');
  const revealScreen = document.getElementById('screen-reveal');
  const headlineTop = document.getElementById('headline-top');
  const headlineName = document.getElementById('headline-name');
  const balloonsLayer = document.getElementById('balloons-layer');
  const confettiBurstBtn = document.getElementById('confetti-burst-btn');

  const siteChrome = document.getElementById('site-chrome');
  const musicToggle = document.getElementById('music-toggle');
  const musicToggleLabel = document.getElementById('music-toggle-label');
  const chapterDotsWrap = document.getElementById('chapter-dots');
  const chapterDots = Array.from(document.querySelectorAll('.chapter-dot'));

  const letterCard = document.getElementById('letter-card');
  const msgLines = Array.from(document.querySelectorAll('.msg-line'));
  const typeTarget = document.querySelector('.type-target');

  const cakeStage = document.getElementById('cake-stage');
  const candleBtn = document.getElementById('candle-btn');
  const blowBtn = document.getElementById('blow-btn');
  const micBtn = document.getElementById('mic-btn');
  const micBtnLabel = document.getElementById('mic-btn-label');
  const micStatus = document.getElementById('mic-status');
  const wishStars = document.getElementById('wish-stars');
  const wishCard = document.getElementById('wish-card');
  const relightBtn = document.getElementById('relight-btn');

  const giftStage = document.getElementById('gift-stage');
  const giftButton = document.getElementById('gift-button');
  const surpriseCard = document.getElementById('surprise-card');
  const giftReplayBtn = document.getElementById('gift-replay-btn');
  const giftConfettiBtn = document.getElementById('gift-confetti-btn');
  const restartExperienceBtn = document.getElementById('restart-experience-btn');

  const canvas = document.getElementById('confetti-canvas');
  const ctx = canvas.getContext('2d');

  let hasRevealed = false;
  let isTransitioning = false;
  let hasTypedGreeting = false;
  let isCandleBlown = false;
  let isGiftOpened = false;
  let micStream = null;
  let micRaf = null;
  let micAudioCtx = null;

  /* =======================================================================
     1. HIGH-DPI CONFETTI CANVAS ENGINE
     ======================================================================= */

  const confetti = {
    particles: [],
    rafId: null,
    dpr: 1,
    width: 0,
    height: 0,

    resize() {
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.width = window.innerWidth;
      this.height = window.innerHeight;
      canvas.width = Math.floor(this.width * this.dpr);
      canvas.height = Math.floor(this.height * this.dpr);
      ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    },

    spawnBurst({ x, y, count = 80, spread = Math.PI * 0.9, angle = -Math.PI / 2, speedMin = 6, speedMax = 15, gravity = 0.28 }) {
      const shapes = ['rect', 'circle', 'ribbon', 'star'];
      const actualCount = prefersReducedMotion ? Math.min(count, 24) : count;

      for (let i = 0; i < actualCount; i++) {
        const dir = angle + (Math.random() - 0.5) * spread;
        const spd = speedMin + Math.random() * (speedMax - speedMin);
        const shape = shapes[Math.floor(Math.random() * shapes.length)];
        this.particles.push({
          x,
          y,
          vx: Math.cos(dir) * spd,
          vy: Math.sin(dir) * spd,
          size: shape === 'ribbon' ? 12 + Math.random() * 8 : 6 + Math.random() * 6,
          width: 4 + Math.random() * 4,
          color: PALETTE[Math.floor(Math.random() * PALETTE.length)],
          shape,
          rotation: Math.random() * Math.PI * 2,
          vRot: (Math.random() - 0.5) * 0.26,
          wobble: Math.random() * Math.PI * 2,
          wobbleSpeed: 0.06 + Math.random() * 0.08,
          gravity: gravity + Math.random() * 0.08,
          drag: 0.985 - Math.random() * 0.01,
          life: 1,
          decay: 0.0045 + Math.random() * 0.0055,
        });
      }

      if (!this.rafId) {
        this.rafId = window.requestAnimationFrame(() => this.loop());
      }
    },

    spawnShower(count = 110) {
      const actualCount = prefersReducedMotion ? 28 : count;
      const shapes = ['rect', 'circle', 'ribbon', 'star'];
      for (let i = 0; i < actualCount; i++) {
        const shape = shapes[Math.floor(Math.random() * shapes.length)];
        this.particles.push({
          x: Math.random() * this.width,
          y: -20 - Math.random() * (this.height * 0.6),
          vx: (Math.random() - 0.5) * 3.2,
          vy: 2 + Math.random() * 4.5,
          size: shape === 'ribbon' ? 12 + Math.random() * 9 : 6 + Math.random() * 6,
          width: 4 + Math.random() * 4,
          color: PALETTE[Math.floor(Math.random() * PALETTE.length)],
          shape,
          rotation: Math.random() * Math.PI * 2,
          vRot: (Math.random() - 0.5) * 0.16,
          wobble: Math.random() * Math.PI * 2,
          wobbleSpeed: 0.05 + Math.random() * 0.06,
          gravity: 0.055 + Math.random() * 0.05,
          drag: 0.992,
          life: 1,
          decay: 0.0022 + Math.random() * 0.0025,
        });
      }

      if (!this.rafId) {
        this.rafId = window.requestAnimationFrame(() => this.loop());
      }
    },

    drawStar(c, r) {
      c.beginPath();
      for (let i = 0; i < 4; i++) {
        const a = (i * Math.PI) / 2;
        const innerA = a + Math.PI / 4;
        const ox = Math.cos(a) * r;
        const oy = Math.sin(a) * r;
        const ix = Math.cos(innerA) * (r * 0.34);
        const iy = Math.sin(innerA) * (r * 0.34);
        if (i === 0) c.moveTo(ox, oy);
        else c.lineTo(ox, oy);
        c.lineTo(ix, iy);
      }
      c.closePath();
      c.fill();
    },

    loop() {
      ctx.clearRect(0, 0, this.width, this.height);

      for (let i = this.particles.length - 1; i >= 0; i--) {
        const p = this.particles[i];
        p.vx *= p.drag;
        p.vy *= p.drag;
        p.vy += p.gravity;
        p.wobble += p.wobbleSpeed;
        p.x += p.vx + Math.sin(p.wobble) * 0.7;
        p.y += p.vy;
        p.rotation += p.vRot;
        p.life -= p.decay;

        if (p.life <= 0 || p.y > this.height + 60) {
          this.particles.splice(i, 1);
          continue;
        }

        ctx.save();
        ctx.globalAlpha = Math.max(0, Math.min(1, p.life * 1.4));
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        ctx.fillStyle = p.color;

        if (p.shape === 'circle') {
          ctx.beginPath();
          ctx.arc(0, 0, p.size * 0.48, 0, Math.PI * 2);
          ctx.fill();
        } else if (p.shape === 'ribbon') {
          ctx.scale(Math.cos(p.wobble * 1.4), 1);
          ctx.fillRect(-p.size * 0.5, -p.width * 0.4, p.size, p.width * 0.8);
        } else if (p.shape === 'star') {
          this.drawStar(ctx, p.size * 0.72);
        } else {
          ctx.fillRect(-p.size * 0.45, -p.size * 0.32, p.size * 0.9, p.size * 0.64);
        }

        ctx.restore();
      }

      if (this.particles.length > 0) {
        this.rafId = window.requestAnimationFrame(() => this.loop());
      } else {
        this.rafId = null;
        ctx.clearRect(0, 0, this.width, this.height);
      }
    },
  };

  confetti.resize();
  window.addEventListener('resize', () => confetti.resize());

  /* =======================================================================
     2. SCREEN 1 — DELICATE PARTICLES & SUBTLE 3D CARD TILT
     ======================================================================= */

  function seedIntroParticles() {
    if (!introParticles) return;
    const count = 20;
    const frag = document.createDocumentFragment();
    for (let i = 0; i < count; i++) {
      const dot = document.createElement('span');
      dot.className = 'p-dot';
      const size = 4 + Math.random() * 8;
      dot.style.width = `${size}px`;
      dot.style.height = `${size}px`;
      dot.style.left = `${4 + Math.random() * 92}%`;
      dot.style.top = `${5 + Math.random() * 90}%`;
      dot.style.background = PALETTE[i % (PALETTE.length - 1)]; // Keep pastel palette
      dot.style.setProperty('--dur', `${6 + Math.random() * 8}s`);
      dot.style.setProperty('--delay', `${Math.random() * 4}s`);
      dot.style.setProperty('--tx', `${(Math.random() - 0.5) * 40}px`);
      dot.style.setProperty('--ty', `${(Math.random() - 0.5) * 46}px`);
      frag.appendChild(dot);
    }
    introParticles.appendChild(frag);
  }

  function setupParallaxAndTilt() {
    if (prefersReducedMotion || window.matchMedia('(pointer: coarse)').matches) return;

    let mouseX = 0;
    let mouseY = 0;
    let curX = 0;
    let curY = 0;

    window.addEventListener('mousemove', (e) => {
      mouseX = (e.clientX / window.innerWidth - 0.5) * 2;
      mouseY = (e.clientY / window.innerHeight - 0.5) * 2;
    });

    function tick() {
      curX += (mouseX - curX) * 0.08;
      curY += (mouseY - curY) * 0.08;

      // Subtle 3D tilt on invitation card while on Screen 1
      if (!hasRevealed && introCard) {
        introCard.style.transform = `rotateY(${curX * 6}deg) rotateX(${-curY * 6}deg)`;
      }

      // Parallax floating objects
      const scope = hasRevealed ? '#reveal-parallax .parallax-item' : '#intro-parallax .parallax-item';
      document.querySelectorAll(scope).forEach((el) => {
        const depth = Number(el.dataset.depth || 20);
        const tx = curX * depth * 0.7;
        const ty = curY * depth * 0.7;
        el.style.translate = `${tx.toFixed(1)}px ${ty.toFixed(1)}px`;
      });

      window.requestAnimationFrame(tick);
    }
    window.requestAnimationFrame(tick);
  }

  /* =======================================================================
     3. KINETIC TYPOGRAPHY (HAPPY BIRTHDAY, ANGE!)
     ======================================================================= */

  function buildKineticHeadline() {
    const topText = headlineTop.dataset.text || 'HAPPY BIRTHDAY,';
    const nameText = headlineName.dataset.text || 'ANGE!';

    headlineTop.innerHTML = '';
    Array.from(topText).forEach((ch, idx) => {
      const span = document.createElement('span');
      span.className = ch === ' ' ? 'k-char k-char--space' : 'k-char';
      span.textContent = ch === ' ' ? '\u00A0' : ch;
      span.style.setProperty('--i', String(idx));
      headlineTop.appendChild(span);
    });

    headlineName.innerHTML = '';
    const tilts = [-4, 2, -2, 3, -3];
    const tiltAlts = [3, -3, 4, -2, 5];

    Array.from(nameText).forEach((ch, idx) => {
      const span = document.createElement('span');
      span.className = 'k-char k-name-char';
      span.dataset.idx = String(idx);
      span.textContent = ch;
      span.style.setProperty('--i', String(idx));
      span.style.setProperty('--tilt', `${tilts[idx % tilts.length]}deg`);
      span.style.setProperty('--tilt-alt', `${tiltAlts[idx % tiltAlts.length]}deg`);
      span.setAttribute('role', 'button');
      span.setAttribute('tabindex', '0');
      span.setAttribute('aria-label', `Lettre ${ch}`);

      const popLetter = () => {
        span.classList.remove('is-boing');
        void span.offsetWidth; // Reflow to restart bounce
        span.classList.add('is-boing');
        const rect = span.getBoundingClientRect();
        confetti.spawnBurst({
          x: rect.left + rect.width / 2,
          y: rect.top + rect.height / 2,
          count: 22,
          spread: Math.PI * 1.4,
          speedMin: 4,
          speedMax: 10,
          gravity: 0.22,
        });
        window.birthdayAudio?.playPop(0.95 + idx * 0.12);
      };

      span.addEventListener('click', popLetter);
      span.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          popLetter();
        }
      });

      headlineName.appendChild(span);
    });
  }

  /* =======================================================================
     4. FLOATING INTERACTIVE BALLOONS
     ======================================================================= */

  function spawnBalloons() {
    if (!balloonsLayer) return;
    balloonsLayer.innerHTML = '';

    const balloonConfigs = [
      { left: '5%',  size: 62, color: '#FF786B', dur: 15, delay: 0 },
      { left: '16%', size: 50, color: '#FFD66B', dur: 18, delay: 3.5 },
      { left: '28%', size: 56, color: '#8DCDF2', dur: 16, delay: 6.8 },
      { left: '72%', size: 58, color: '#A9D9C5', dur: 17, delay: 1.5 },
      { left: '84%', size: 64, color: '#C8B8ED', dur: 15.5, delay: 4.2 },
      { left: '92%', size: 48, color: '#FF786B', dur: 19, delay: 8.2 },
      { left: '42%', size: 46, color: '#FFD66B', dur: 20, delay: 9.5 },
      { left: '58%', size: 52, color: '#8DCDF2', dur: 17.5, delay: 2.8 },
    ];

    const frag = document.createDocumentFragment();
    balloonConfigs.forEach((cfg, idx) => {
      const b = document.createElement('div');
      b.className = 'balloon';
      b.style.left = cfg.left;
      b.style.setProperty('--b-size', `${cfg.size}px`);
      b.style.setProperty('--b-color', cfg.color);
      b.style.setProperty('--b-dur', `${cfg.dur}s`);
      b.style.setProperty('--b-delay', `${cfg.delay}s`);
      b.title = 'Pop me!';

      // Delicate wavy SVG string
      b.innerHTML = `
        <svg class="balloon-string" viewBox="0 0 24 64" fill="none">
          <path d="M12 0C6 16 18 28 12 44C8 54 12 60 12 64" stroke="rgba(37,51,74,0.28)" stroke-width="1.4" stroke-linecap="round"/>
        </svg>
      `;

      b.addEventListener('click', (e) => {
        if (b.classList.contains('is-popped')) return;
        const rect = b.getBoundingClientRect();
        b.classList.add('is-popped');
        confetti.spawnBurst({
          x: rect.left + rect.width / 2,
          y: rect.top + rect.height / 2,
          count: 26,
          spread: Math.PI * 2,
          speedMin: 4,
          speedMax: 11,
          gravity: 0.24,
        });
        window.birthdayAudio?.playPop(1.0 + (idx % 4) * 0.14);

        // Respawn balloon smoothly after a short beat
        window.setTimeout(() => {
          b.classList.remove('is-popped');
        }, 4200);
        e.stopPropagation();
      });

      frag.appendChild(b);
    });

    balloonsLayer.appendChild(frag);
  }

  /* =======================================================================
     5. MUSIC TOGGLE UI
     ======================================================================= */

  function syncMusicUI(isPlaying) {
    musicToggle.classList.toggle('is-playing', isPlaying);
    musicToggle.setAttribute('aria-pressed', String(isPlaying));
    musicToggle.setAttribute(
      'aria-label',
      isPlaying ? 'Mettre la musique en pause' : 'Reprendre la musique'
    );
    musicToggleLabel.textContent = isPlaying ? 'Music On' : 'Paused';
  }

  musicToggle.addEventListener('click', () => {
    const playing = window.birthdayAudio?.toggle() ?? false;
    syncMusicUI(playing);
  });

  /* =======================================================================
     6. CINEMATIC TRANSITION: SCREEN 1 -> SCREEN 2
     ======================================================================= */

  function fireCelebrationVolley() {
    confetti.spawnShower(120);
    confetti.spawnBurst({
      x: window.innerWidth * 0.18,
      y: window.innerHeight * 0.72,
      count: 60,
      angle: -Math.PI * 0.36,
      spread: Math.PI * 0.45,
      speedMin: 9,
      speedMax: 17,
    });
    confetti.spawnBurst({
      x: window.innerWidth * 0.82,
      y: window.innerHeight * 0.72,
      count: 60,
      angle: -Math.PI * 0.64,
      spread: Math.PI * 0.45,
      speedMin: 9,
      speedMax: 17,
    });
  }

  function triggerGrandReveal() {
    if (isTransitioning || hasRevealed) return;
    isTransitioning = true;

    // 1. Start gentle original soundtrack after user interaction
    const audioStarted = window.birthdayAudio?.start() ?? false;
    syncMusicUI(audioStarted);
    window.birthdayAudio?.playRevealShimmer();

    // 2. Update browser tab title (no more mystery!)
    document.title = 'Happy Birthday, Ange! — 03 January';

    if (prefersReducedMotion) {
      introScreen.classList.add('is-gone');
      body.classList.remove('is-intro-active');
      experience.classList.remove('is-hidden');
      experience.setAttribute('aria-hidden', 'false');
      revealScreen.classList.add('is-revealed');
      siteChrome.classList.add('is-visible');
      siteChrome.setAttribute('aria-hidden', 'false');
      chapterDotsWrap.classList.add('is-visible');
      chapterDotsWrap.setAttribute('aria-hidden', 'false');
      hasRevealed = true;
      isTransitioning = false;
      setupScrollObservers();
      confetti.spawnShower(32);
      return;
    }

    // 3. Soft zoom/blur exit on Screen 1 + pastel curtain sweep in
    introScreen.classList.add('is-exiting');
    curtain.classList.add('is-running');

    // Trigger curtain entering next frame so CSS transitions animate cleanly
    window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => {
        curtain.classList.add('is-entering');
      });
    });

    // 4. Mid-curtain: swap screens seamlessly behind the pastel bands
    window.setTimeout(() => {
      introScreen.classList.add('is-gone');
      body.classList.remove('is-intro-active');
      experience.classList.remove('is-hidden');
      experience.setAttribute('aria-hidden', 'false');
      window.scrollTo({ top: 0, behavior: 'auto' });

      // Start sweeping curtain out upward
      curtain.classList.remove('is-entering');
      curtain.classList.add('is-leaving');

      // Orchestrate Screen 2 hero arrival
      revealScreen.classList.add('is-revealed');
      siteChrome.classList.add('is-visible');
      siteChrome.setAttribute('aria-hidden', 'false');
      chapterDotsWrap.classList.add('is-visible');
      chapterDotsWrap.setAttribute('aria-hidden', 'false');

      hasRevealed = true;
      setupScrollObservers();

      // Launch celebratory confetti burst as bands lift away
      window.setTimeout(() => fireCelebrationVolley(), 180);
    }, 820);

    // 5. Clean up curtain layer after exit
    window.setTimeout(() => {
      curtain.classList.remove('is-running', 'is-leaving');
      isTransitioning = false;
    }, 1720);
  }

  revealBtn.addEventListener('click', triggerGrandReveal);

  confettiBurstBtn.addEventListener('click', () => {
    fireCelebrationVolley();
    window.birthdayAudio?.playPop(1.2);
  });

  /* =======================================================================
     7. SCROLL REVEALS, TYPEWRITER GREETING & CHAPTER DOTS
     ======================================================================= */

  function runGreetingTypewriter() {
    if (hasTypedGreeting || !typeTarget || prefersReducedMotion) return;
    hasTypedGreeting = true;

    const fullText = typeTarget.dataset.type || 'Hello Ange,';
    typeTarget.textContent = '';
    letterCard.classList.add('is-typing');

    let idx = 0;
    const step = () => {
      if (idx <= fullText.length) {
        typeTarget.textContent = fullText.slice(0, idx);
        idx++;
        window.setTimeout(step, idx === 1 ? 180 : 62);
      } else {
        letterCard.classList.remove('is-typing');
        letterCard.classList.add('is-typed');
      }
    };
    step();
  }

  function setupScrollObservers() {
    // 1. General section reveal elements
    const revealObs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            revealObs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.16 }
    );

    document.querySelectorAll('.reveal-on-scroll').forEach((el) => revealObs.observe(el));

    // 2. Progressive paragraph entrance in Screen 3
    let messageTriggered = false;
    const letterObs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && !messageTriggered) {
            messageTriggered = true;
            runGreetingTypewriter();
            msgLines.forEach((line, i) => {
              window.setTimeout(() => {
                line.classList.add('is-visible');
              }, prefersReducedMotion ? 0 : i * 240);
            });
            letterObs.disconnect();
          }
        });
      },
      { threshold: 0.1 }
    );

    if (letterCard) letterObs.observe(letterCard);

    // 3. Chapter dot scroll spy
    const sections = ['screen-reveal', 'screen-message', 'screen-cake', 'screen-gift']
      .map((id) => document.getElementById(id))
      .filter(Boolean);

    const spyObs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const id = entry.target.id;
            chapterDots.forEach((dot) => {
              dot.classList.toggle('is-active', dot.dataset.target === id);
            });
          }
        });
      },
      { threshold: 0.45 }
    );

    sections.forEach((sec) => spyObs.observe(sec));
  }

  // Smooth scrolling for chapter dots & scroll links
  chapterDots.forEach((dot) => {
    dot.addEventListener('click', () => {
      const target = document.getElementById(dot.dataset.target);
      target?.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth' });
    });
  });

  document.querySelectorAll('.scroll-link').forEach((link) => {
    link.addEventListener('click', (e) => {
      const href = link.getAttribute('href');
      if (href && href.startsWith('#')) {
        const target = document.querySelector(href);
        if (target) {
          e.preventDefault();
          target.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth' });
        }
      }
    });
  });

  /* =======================================================================
     8. SCREEN 3.5 — INTERACTIVE BIRTHDAY CAKE & CANDLE
     ======================================================================= */

  function stopMicListener() {
    if (micRaf) {
      window.cancelAnimationFrame(micRaf);
      micRaf = null;
    }
    if (micStream) {
      micStream.getTracks().forEach((t) => t.stop());
      micStream = null;
    }
    if (micAudioCtx) {
      micAudioCtx.close().catch(() => {});
      micAudioCtx = null;
    }
    if (micBtn) {
      micBtn.classList.remove('is-listening');
      micBtnLabel.textContent = 'Ou souffle dans ton micro';
    }
  }

  function spawnWishStars() {
    if (!wishStars) return;
    wishStars.innerHTML = '';
    const glyphs = ['✦', '✧', '★', '●', '◆'];
    const colors = ['#FFD66B', '#FF786B', '#8DCDF2', '#A9D9C5', '#C8B8ED'];
    const frag = document.createDocumentFragment();

    for (let i = 0; i < 20; i++) {
      const star = document.createElement('span');
      star.className = 'wish-star';
      star.textContent = glyphs[i % glyphs.length];
      star.style.left = `${44 + (Math.random() - 0.5) * 14}%`;
      star.style.top = `${16 + Math.random() * 14}%`;
      star.style.setProperty('--ws-color', colors[i % colors.length]);
      star.style.setProperty('--ws-size', `${0.85 + Math.random() * 0.9}rem`);
      star.style.setProperty('--ws-x', `${(Math.random() - 0.5) * 320}px`);
      star.style.setProperty('--ws-y', `${-100 - Math.random() * 190}px`);
      star.style.setProperty('--ws-rot', `${(Math.random() - 0.5) * 280}deg`);
      star.style.setProperty('--ws-dur', `${1.6 + Math.random() * 1.1}s`);
      star.style.setProperty('--ws-delay', `${Math.random() * 0.35}s`);
      frag.appendChild(star);
    }

    wishStars.appendChild(frag);
  }

  function blowOutCandle() {
    if (isCandleBlown) return;
    isCandleBlown = true;
    stopMicListener();

    cakeStage.classList.add('is-blown');
    wishCard.setAttribute('aria-hidden', 'false');
    if (micStatus) micStatus.textContent = '';

    window.birthdayAudio?.playBlowWhoosh();
    window.birthdayAudio?.playWishChime();
    spawnWishStars();

    const rect = candleBtn.getBoundingClientRect();
    confetti.spawnBurst({
      x: rect.left + rect.width / 2,
      y: rect.top + 18,
      count: 68,
      spread: Math.PI * 1.25,
      angle: -Math.PI / 2,
      speedMin: 5,
      speedMax: 13,
      gravity: 0.2,
    });
  }

  function relightCandle() {
    isCandleBlown = false;
    cakeStage.classList.remove('is-blown');
    wishCard.setAttribute('aria-hidden', 'true');
    if (wishStars) wishStars.innerHTML = '';
    if (micStatus) micStatus.textContent = '';
    window.birthdayAudio?.playPop(1.1);
  }

  async function toggleMicBlow() {
    if (isCandleBlown) return;
    if (micStream) {
      stopMicListener();
      micStatus.textContent = '';
      return;
    }

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      micStatus.textContent = 'Micro non disponible — clique simplement sur la bougie ✨';
      return;
    }

    try {
      micStatus.textContent = 'Autorise le micro puis souffle doucement…';
      micStream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      micAudioCtx = new AudioCtx();
      const source = micAudioCtx.createMediaStreamSource(micStream);
      const analyser = micAudioCtx.createAnalyser();
      analyser.fftSize = 256;
      source.connect(analyser);

      const data = new Uint8Array(analyser.frequencyBinCount);
      micBtn.classList.add('is-listening');
      micBtnLabel.textContent = 'Écoute active… souffle !';
      micStatus.textContent = 'Souffle doucement vers ton écran pour éteindre la flamme 💨';

      let loudFrames = 0;
      const detect = () => {
        if (isCandleBlown || !micStream) return;
        analyser.getByteFrequencyData(data);
        // Focus on low-mid breath turbulence bins
        let sum = 0;
        const binCount = Math.min(32, data.length);
        for (let i = 0; i < binCount; i++) sum += data[i];
        const avg = sum / binCount;

        if (avg > 62) {
          loudFrames++;
          if (loudFrames >= 5) {
            blowOutCandle();
            return;
          }
        } else {
          loudFrames = Math.max(0, loudFrames - 1);
        }

        micRaf = window.requestAnimationFrame(detect);
      };
      micRaf = window.requestAnimationFrame(detect);
    } catch {
      stopMicListener();
      micStatus.textContent = 'Accès micro refusé — clique sur la bougie pour souffler ✨';
    }
  }

  candleBtn?.addEventListener('click', blowOutCandle);
  blowBtn?.addEventListener('click', blowOutCandle);
  micBtn?.addEventListener('click', toggleMicBlow);
  relightBtn?.addEventListener('click', relightCandle);

  /* =======================================================================
     9. SCREEN 4 — INTERACTIVE 3D GIFT BOX
     ======================================================================= */

  function fireGiftConfetti() {
    const rect = giftButton.getBoundingClientRect();
    const originX = rect.left + rect.width / 2;
    const originY = rect.top + rect.height * 0.42;

    confetti.spawnBurst({
      x: originX,
      y: originY,
      count: 110,
      spread: Math.PI * 1.15,
      angle: -Math.PI / 2,
      speedMin: 8,
      speedMax: 18,
      gravity: 0.28,
    });

    window.setTimeout(() => {
      confetti.spawnShower(70);
    }, 260);
  }

  function openGift() {
    if (isGiftOpened) return;
    isGiftOpened = true;

    giftStage.classList.add('is-opened');
    giftButton.setAttribute('aria-expanded', 'true');
    surpriseCard.setAttribute('aria-hidden', 'false');

    fireGiftConfetti();
    window.birthdayAudio?.playGiftFanfare();
  }

  function resetGift() {
    isGiftOpened = false;
    giftStage.classList.remove('is-opened');
    giftButton.setAttribute('aria-expanded', 'false');
    surpriseCard.setAttribute('aria-hidden', 'true');
    window.birthdayAudio?.playPop(0.85);
  }

  giftButton.addEventListener('click', openGift);
  giftReplayBtn.addEventListener('click', resetGift);
  giftConfettiBtn.addEventListener('click', () => {
    fireGiftConfetti();
    window.birthdayAudio?.playGiftFanfare();
  });

  /* =======================================================================
     9. REPLAY FROM THE START
     ======================================================================= */

  restartExperienceBtn.addEventListener('click', () => {
    hasRevealed = false;
    isTransitioning = false;
    isCandleBlown = false;
    isGiftOpened = false;
    hasTypedGreeting = false;

    stopMicListener();
    cakeStage?.classList.remove('is-blown');
    wishCard?.setAttribute('aria-hidden', 'true');
    if (wishStars) wishStars.innerHTML = '';
    if (micStatus) micStatus.textContent = '';

    document.title = 'Psst... Ange 👀';
    giftStage.classList.remove('is-opened');
    giftButton.setAttribute('aria-expanded', 'false');
    surpriseCard.setAttribute('aria-hidden', 'true');

    msgLines.forEach((line) => line.classList.remove('is-visible'));
    if (typeTarget) typeTarget.textContent = typeTarget.dataset.type || 'Hello Ange,';
    letterCard.classList.remove('is-typing', 'is-typed');

    siteChrome.classList.remove('is-visible');
    siteChrome.setAttribute('aria-hidden', 'true');
    chapterDotsWrap.classList.remove('is-visible');
    chapterDotsWrap.setAttribute('aria-hidden', 'true');

    revealScreen.classList.remove('is-revealed');
    experience.classList.add('is-hidden');
    experience.setAttribute('aria-hidden', 'true');

    introScreen.classList.remove('is-gone', 'is-exiting');
    if (introCard) introCard.style.transform = '';
    body.classList.add('is-intro-active');
    window.scrollTo({ top: 0, behavior: 'auto' });

    if (window.birthdayAudio?.isPlaying) {
      window.birthdayAudio.pause();
      syncMusicUI(false);
    }
  });

  /* =======================================================================
     INIT
     ======================================================================= */

  seedIntroParticles();
  buildKineticHeadline();
  spawnBalloons();
  setupParallaxAndTilt();
})();
