/* ==========================================================================
   G0039: PHASE PLATFORM - Complete 2D HTML5 Canvas Platformer
   Vanilla JavaScript Engine, Physics, Procedural Audio, Levels & UI State
   ========================================================================== */

(() => {
  'use strict';

  // --------------------------------------------------------------------------
  // Constants & Configuration
  // --------------------------------------------------------------------------
  const PHASE = Object.freeze({   
    SOLID: 'solid',  
    GHOST: 'ghost',
  });

  const GAME_STATE = Object.freeze({ 
    MENU: 'menu',
    LEVEL_SELECT: 'level_select',
    PLAYING: 'playing',
    PAUSED: 'paused',
    LEVEL_COMPLETE: 'level_complete',
    GAME_OVER: 'game_over',
    VICTORY: 'victory',
  });

  const PHYSICS = Object.freeze({
    GRAVITY: 1580,
    MAX_FALL_SPEED: 920,
    MOVE_SPEED: 325,
    GROUND_ACCEL: 2600,
    AIR_ACCEL: 1900,
    GROUND_FRICTION: 2400,
    AIR_FRICTION: 650,
    JUMP_VELOCITY: -635,
    JUMP_CUT_MULTIPLIER: 0.52,
    COYOTE_TIME: 0.11,
    JUMP_BUFFER_TIME: 0.12,
  });

  const STORAGE_KEY = 'g0039_phase_platform_save_v1';

  // --------------------------------------------------------------------------
  // Level Definitions
  // --------------------------------------------------------------------------
  const LEVELS = [
    {
      id: 1,
      name: 'PHASE TRAINING',
      subtitle: 'Learn Solid & Ghost Switching',
      timeLimit: 180,
      worldWidth: 3600,
      worldHeight: 760,
      deathY: 740,
      spawn: { x: 85, y: 470 },
      initialPhase: PHASE.SOLID,
      portal: { x: 3430, y: 392, r: 34 },
      prompts: [
        { x: 180, y: 415, text: 'MOVE: A / D  •  JUMP: SPACE' },
        { x: 560, y: 395, text: 'BLUE PLATFORMS HOLD YOU IN SOLID STATE' },
        { x: 870, y: 300, text: 'SOLID BARRIER! PRESS [E] TO SWITCH TO GHOST' },
        { x: 1165, y: 370, text: 'PURPLE PLATFORMS ONLY WORK IN GHOST STATE' },
        { x: 1895, y: 370, text: 'CHECKPOINT! SWITCH BETWEEN STATES AS YOU LEAP' },
        { x: 3290, y: 265, text: 'PHASE THROUGH THE FINAL BARRIER TO THE PORTAL' },
      ],
      checkpoints: [
        { x: 1885, y: 470 },
      ],
      platforms: [
        // Section 1: Movement & Solid intro
        { x: 0, y: 540, w: 460, h: 90, type: 'neutral' },
        { x: 520, y: 480, w: 180, h: 28, type: 'solid' },
        { x: 760, y: 500, w: 260, h: 46, type: 'neutral' },

        // Section 2: Ghost stepping stones
        { x: 1090, y: 470, w: 155, h: 26, type: 'ghost' },
        { x: 1320, y: 420, w: 155, h: 26, type: 'ghost' },
        { x: 1560, y: 450, w: 165, h: 26, type: 'ghost' },
        { x: 1790, y: 470, w: 220, h: 46, type: 'neutral' },

        // Section 3: Alternating Solid & Ghost
        { x: 2080, y: 440, w: 155, h: 26, type: 'solid' },
        { x: 2310, y: 400, w: 155, h: 26, type: 'ghost' },
        { x: 2540, y: 440, w: 210, h: 28, type: 'solid' },
        { x: 2810, y: 480, w: 300, h: 46, type: 'neutral' },

        // Section 4: Final barrier & portal
        { x: 3170, y: 460, w: 370, h: 70, type: 'neutral' },
      ],
      barriers: [
        { x: 925, y: 345, w: 26, h: 155, type: 'solid' },
        { x: 3255, y: 305, w: 26, h: 155, type: 'solid' },
      ],
      spikes: [
        { x: 2930, y: 462, w: 54, h: 18 },
      ],
      hazards: [],
      crystals: [
        { x: 315, y: 488 },
        { x: 985, y: 450 },
        { x: 1397, y: 368 },
        { x: 2158, y: 388 },
        { x: 2957, y: 392 },
        { x: 3330, y: 408 },
      ],
    },
    {
      id: 2,
      name: 'PHASE CHALLENGE',
      subtitle: 'Moving Platforms, Dual Barriers & Countdown',
      timeLimit: 120,
      worldWidth: 4320,
      worldHeight: 800,
      deathY: 780,
      spawn: { x: 65, y: 460 },
      initialPhase: PHASE.SOLID,
      portal: { x: 4185, y: 262, r: 34 },
      prompts: [
        { x: 160, y: 350, text: 'PURPLE BARRIERS BLOCK GHOST STATE' },
        { x: 480, y: 375, text: 'RIDE MOVING SOLID PLATFORMS' },
        { x: 2230, y: 260, text: 'RAPID SWITCH: GHOST -> JUMP -> SOLID!' },
        { x: 2610, y: 245, text: 'PHASE THROUGH THE BARRIER WHILE RIDING' },
      ],
      checkpoints: [
        { x: 1885, y: 380 },
        { x: 3130, y: 410 },
      ],
      platforms: [
        // Section 1: Ghost barrier + Moving solid platform
        { x: 0, y: 530, w: 280, h: 90, type: 'neutral' },
        { x: 350, y: 500, w: 145, h: 24, type: 'solid', moveX: 155, moveY: 0, speed: 1.5 },
        { x: 710, y: 480, w: 240, h: 44, type: 'neutral' },

        // Section 2: Ghost elevator & laser drone
        { x: 1020, y: 450, w: 130, h: 24, type: 'ghost' },
        { x: 1215, y: 430, w: 130, h: 24, type: 'ghost', moveX: 0, moveY: -105, speed: 1.65 },
        { x: 1420, y: 330, w: 190, h: 26, type: 'solid' },
        { x: 1655, y: 365, w: 95, h: 24, type: 'ghost' },
        { x: 1795, y: 380, w: 215, h: 44, type: 'neutral' },

        // Section 3: Dual-barrier bridge + moving carrier under hanging solid barrier
        { x: 2075, y: 440, w: 325, h: 40, type: 'neutral' },
        { x: 2460, y: 440, w: 135, h: 24, type: 'neutral', moveX: 165, moveY: 0, speed: 1.75 },
        { x: 2820, y: 410, w: 170, h: 26, type: 'solid' },
        { x: 3050, y: 410, w: 200, h: 44, type: 'neutral' },

        // Section 4: Final ascent
        { x: 3320, y: 365, w: 120, h: 24, type: 'ghost' },
        { x: 3500, y: 345, w: 130, h: 24, type: 'solid', moveX: 120, moveY: -55, speed: 1.55 },
        { x: 3810, y: 305, w: 165, h: 24, type: 'ghost' },
        { x: 4035, y: 330, w: 245, h: 65, type: 'neutral' },
      ],
      barriers: [
        { x: 205, y: 375, w: 24, h: 155, type: 'ghost' },
        { x: 895, y: 325, w: 24, h: 155, type: 'solid' },
        { x: 2165, y: 295, w: 24, h: 145, type: 'solid' },
        { x: 2330, y: 295, w: 24, h: 145, type: 'ghost' },
        { x: 2610, y: 285, w: 24, h: 155, type: 'solid' },
        { x: 4080, y: 175, w: 24, h: 155, type: 'ghost' },
      ],
      spikes: [
        { x: 785, y: 462, w: 54, h: 18 },
        { x: 2235, y: 422, w: 48, h: 18 },
        { x: 2885, y: 392, w: 45, h: 18 },
      ],
      hazards: [
        { x: 1702, y: 265, r: 14, moveX: 0, moveY: 62, speed: 2.3 },
        { x: 3892, y: 215, r: 14, moveX: 0, moveY: 56, speed: 2.4 },
      ],
      crystals: [
        { x: 255, y: 478 },
        { x: 495, y: 425 },
        { x: 1085, y: 398 },
        { x: 1280, y: 262 },
        { x: 1702, y: 315 },
        { x: 2259, y: 365 },
        { x: 2665, y: 385 },
        { x: 3380, y: 312 },
        { x: 3625, y: 235 },
        { x: 3892, y: 262 },
      ],
    },
  ];

  // --------------------------------------------------------------------------
  // Persistence (localStorage)
  // --------------------------------------------------------------------------
  function loadSaveData() {
    const fallback = {
      unlockedLevel: 1,
      highScore: 0,
      muted: false,
      levels: {
        1: { bestScore: 0, bestCrystals: 0, completed: false },
        2: { bestScore: 0, bestCrystals: 0, completed: false },
      },
    };
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return fallback;
      const parsed = JSON.parse(raw);
      return {
        unlockedLevel: Math.max(1, Math.min(LEVELS.length, Number(parsed.unlockedLevel) || 1)),
        highScore: Number(parsed.highScore) || 0,
        muted: Boolean(parsed.muted),
        levels: {
          1: {
            bestScore: Number(parsed.levels?.[1]?.bestScore) || 0,
            bestCrystals: Number(parsed.levels?.[1]?.bestCrystals) || 0,
            completed: Boolean(parsed.levels?.[1]?.completed),
          },
          2: {
            bestScore: Number(parsed.levels?.[2]?.bestScore) || 0,
            bestCrystals: Number(parsed.levels?.[2]?.bestCrystals) || 0,
            completed: Boolean(parsed.levels?.[2]?.completed),
          },
        },
      };
    } catch {
      return fallback;
    }
  }

  function persistSaveData(data) {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch {
      // Ignore storage quota / privacy-mode errors gracefully
    }
  }

  // --------------------------------------------------------------------------
  // Web Audio API Synthesizer + Background Music
  // --------------------------------------------------------------------------
  class AudioManager {
    constructor(initialMuted = false) {
      this.ctx = null;
      this.masterGain = null;
      this.muted = initialMuted;
      this.musicTimer = null;
      this.stepIndex = 0;
      this.currentPhase = PHASE.SOLID;
      this.isPlayingMusic = false;
    }

    ensureContext() {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return false;
        this.ctx = new AudioCtx();
        this.masterGain = this.ctx.createGain();
        this.masterGain.gain.value = this.muted ? 0 : 0.42;
        this.masterGain.connect(this.ctx.destination);
      }
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      return true;
    }

    setMuted(muted) {
      this.muted = muted;
      if (this.masterGain && this.ctx) {
        this.masterGain.gain.setTargetAtTime(muted ? 0 : 0.42, this.ctx.currentTime, 0.02);
      }
    }

    setPhase(phase) {
      this.currentPhase = phase;
    }

    playTone({ freqStart, freqEnd, duration, type = 'sine', volume = 0.25, delay = 0 }) {
      if (this.muted || !this.ensureContext()) return;
      const now = this.ctx.currentTime + delay;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = type;
      osc.frequency.setValueAtTime(freqStart, now);
      if (freqEnd && freqEnd !== freqStart) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), now + duration);
      }

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(volume, now + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(now);
      osc.stop(now + duration + 0.02);
    }

    playJump() {
      this.playTone({ freqStart: 240, freqEnd: 590, duration: 0.14, type: 'triangle', volume: 0.28 });
    }

    playPhaseSwitch(targetPhase) {
      if (targetPhase === PHASE.GHOST) {
        this.playTone({ freqStart: 360, freqEnd: 880, duration: 0.18, type: 'sine', volume: 0.28 });
        this.playTone({ freqStart: 540, freqEnd: 1120, duration: 0.22, type: 'triangle', volume: 0.16, delay: 0.03 });
      } else {
        this.playTone({ freqStart: 780, freqEnd: 320, duration: 0.16, type: 'triangle', volume: 0.28 });
        this.playTone({ freqStart: 420, freqEnd: 620, duration: 0.14, type: 'sine', volume: 0.2, delay: 0.02 });
      }
    }

    playPhaseBlocked() {
      this.playTone({ freqStart: 145, freqEnd: 110, duration: 0.09, type: 'sawtooth', volume: 0.18 });
      this.playTone({ freqStart: 125, freqEnd: 95, duration: 0.11, type: 'sawtooth', volume: 0.18, delay: 0.08 });
    }

    playCrystal() {
      this.playTone({ freqStart: 784, freqEnd: 988, duration: 0.11, type: 'sine', volume: 0.25 });
      this.playTone({ freqStart: 1175, freqEnd: 1568, duration: 0.18, type: 'triangle', volume: 0.22, delay: 0.06 });
    }

    playCheckpoint() {
      const notes = [523.25, 659.25, 783.99];
      notes.forEach((n, idx) => {
        this.playTone({ freqStart: n, freqEnd: n, duration: 0.16, type: 'triangle', volume: 0.22, delay: idx * 0.06 });
      });
    }

    playDeath() {
      this.playTone({ freqStart: 320, freqEnd: 75, duration: 0.34, type: 'sawtooth', volume: 0.28 });
      this.playTone({ freqStart: 180, freqEnd: 55, duration: 0.38, type: 'square', volume: 0.15, delay: 0.05 });
    }

    playLevelComplete() {
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((n, idx) => {
        this.playTone({ freqStart: n, freqEnd: n * 1.01, duration: 0.24, type: 'triangle', volume: 0.26, delay: idx * 0.09 });
      });
    }

    playVictory() {
      const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5, 1567.98];
      notes.forEach((n, idx) => {
        this.playTone({ freqStart: n, freqEnd: n, duration: 0.3, type: 'sine', volume: 0.26, delay: idx * 0.085 });
      });
    }

    playClick() {
      this.playTone({ freqStart: 620, freqEnd: 480, duration: 0.05, type: 'sine', volume: 0.14 });
    }

    startMusic() {
      if (this.isPlayingMusic) return;
      this.isPlayingMusic = true;
      const bassPattern = [110, 110, 130.81, 146.83, 98, 98, 123.47, 130.81];
      const arpPattern = [440, 523.25, 659.25, 523.25, 392, 493.88, 587.33, 493.88];

      this.musicTimer = window.setInterval(() => {
        if (this.muted || !this.isPlayingMusic || !this.ctx || this.ctx.state !== 'running') return;
        const step = this.stepIndex % 16;
        const idx = Math.floor(step / 2) % bassPattern.length;

        // Subtle pulse bass on even steps
        if (step % 2 === 0) {
          this.playTone({
            freqStart: bassPattern[idx],
            freqEnd: bassPattern[idx] * 0.99,
            duration: 0.22,
            type: this.currentPhase === PHASE.SOLID ? 'triangle' : 'sine',
            volume: 0.09,
          });
        }

        // Atmospheric arpeggio
        const arpBase = arpPattern[step % arpPattern.length];
        const arpFreq = this.currentPhase === PHASE.GHOST ? arpBase * 1.25 : arpBase;
        this.playTone({
          freqStart: arpFreq,
          freqEnd: arpFreq,
          duration: 0.14,
          type: this.currentPhase === PHASE.GHOST ? 'sine' : 'triangle',
          volume: 0.045,
        });

        this.stepIndex++;
      }, 210);
    }

    stopMusic() {
      this.isPlayingMusic = false;
      if (this.musicTimer !== null) {
        clearInterval(this.musicTimer);
        this.musicTimer = null;
      }
    }
  }

  // --------------------------------------------------------------------------
  // Helper Math & Geometry
  // --------------------------------------------------------------------------
  function clamp(val, min, max) {
    return Math.max(min, Math.min(max, val));
  }

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  function rectsOverlap(a, b, inset = 0) {
    return (
      a.x + inset < b.x + b.w &&
      a.x + a.w - inset > b.x &&
      a.y + inset < b.y + b.h &&
      a.y + a.h - inset > b.y
    );
  }

  function rectCircleOverlap(rect, cx, cy, r) {
    const closestX = clamp(cx, rect.x, rect.x + rect.w);
    const closestY = clamp(cy, rect.y, rect.y + rect.h);
    const dx = cx - closestX;
    const dy = cy - closestY;
    return dx * dx + dy * dy <= r * r;
  }

  function formatTime(seconds) {
    const safe = Math.max(0, Math.ceil(seconds));
    const mins = Math.floor(safe / 60);
    const secs = safe % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }

  // --------------------------------------------------------------------------
  // Main Game Controller
  // --------------------------------------------------------------------------
  class PhasePlatformGame {
    constructor() {
      this.canvas = document.getElementById('game-canvas');
      this.ctx = this.canvas.getContext('2d');

      this.saveData = loadSaveData();
      this.audio = new AudioManager(this.saveData.muted);

      this.state = GAME_STATE.MENU;
      this.currentLevelIndex = 0;
      this.campaignScore = 0;

      // Viewport & Camera
      this.viewW = 1280;
      this.viewH = 720;
      this.dpr = 1;
      this.scale = 1;
      this.worldViewW = 1280;
      this.worldViewH = 720;
      this.camera = { x: 0, y: 0, shake: 0 };

      // Visual & Background state
      this.globalTime = 0;
      this.phaseMix = 0; // 0 = solid, 1 = ghost (smoothly interpolated)
      this.phaseFlash = 0;
      this.blockedFlash = 0;

      // Active Level State
      this.level = null;
      this.levelTime = 0;
      this.timeRemaining = 0;
      this.lives = 3;
      this.score = 0;
      this.crystalsCollected = 0;
      this.totalCrystals = 0;
      this.respawnPoint = { x: 80, y: 460 };

      // Entities
      this.platforms = [];
      this.barriers = [];
      this.spikes = [];
      this.hazards = [];
      this.crystals = [];
      this.checkpoints = [];
      this.prompts = [];
      this.particles = [];
      this.floatingTexts = [];
      this.afterimages = [];

      // Player
      this.player = this.createDefaultPlayer();

      // Input state
      this.keys = { left: false, right: false, jump: false };
      this.touch = { left: false, right: false, jump: false };
      this.isTouchDevice =
        'ontouchstart' in window ||
        navigator.maxTouchPoints > 0 ||
        window.matchMedia('(pointer: coarse)').matches;

      // Background parallax stars
      this.stars = Array.from({ length: 90 }, (_, i) => ({
        x: (i * 197) % 2400,
        y: (i * 113) % 620,
        size: (i % 3) + 1,
        alpha: 0.25 + ((i % 5) * 0.14),
        twinkleOffset: i * 0.7,
      }));

      this.cacheDOM();
      this.bindEvents();
      this.handleResize();
      this.syncSaveToUI();
      this.showScreen(GAME_STATE.MENU);

      this.lastFrameTime = performance.now();
      requestAnimationFrame((ts) => this.loop(ts));
    }

    createDefaultPlayer() {
      return {
        x: 80,
        y: 460,
        w: 28,
        h: 42,
        vx: 0,
        vy: 0,
        facing: 1,
        phase: PHASE.SOLID,
        onGround: false,
        standingOn: null,
        coyoteTimer: 0,
        jumpBufferTimer: 0,
        invulnTimer: 0,
        runCycle: 0,
        squashX: 1,
        squashY: 1,
        afterimageTimer: 0,
      };
    }

    cacheDOM() {
      this.dom = {
        hud: document.getElementById('hud'),
        hudLevel: document.getElementById('hud-level'),
        hudLives: document.getElementById('hud-lives'),
        hudPhaseBadge: document.getElementById('hud-phase-badge'),
        hudPhaseText: document.getElementById('hud-phase-text'),
        hudTimer: document.getElementById('hud-timer'),
        hudScore: document.getElementById('hud-score'),
        hudCrystals: document.getElementById('hud-crystals'),
        btnHudMute: document.getElementById('btn-hud-mute'),
        btnHudRestart: document.getElementById('btn-hud-restart'),
        btnHudPause: document.getElementById('btn-hud-pause'),

        mobileControls: document.getElementById('mobile-controls'),
        touchLeft: document.getElementById('touch-left'),
        touchRight: document.getElementById('touch-right'),
        touchJump: document.getElementById('touch-jump'),
        touchPhase: document.getElementById('touch-phase'),
        touchPhaseState: document.getElementById('touch-phase-state'),

        screenMenu: document.getElementById('screen-menu'),
        screenLevels: document.getElementById('screen-levels'),
        screenPause: document.getElementById('screen-pause'),
        screenComplete: document.getElementById('screen-complete'),
        screenGameover: document.getElementById('screen-gameover'),
        screenVictory: document.getElementById('screen-victory'),

        menuHighScore: document.getElementById('menu-high-score'),
        menuUnlocked: document.getElementById('menu-unlocked'),
        btnMenuSound: document.getElementById('btn-menu-sound'),
        btnPlay: document.getElementById('btn-play'),
        btnLevelSelect: document.getElementById('btn-level-select'),

        cardLevel2: document.getElementById('card-level-2'),
        lvl1BestScore: document.getElementById('lvl1-best-score'),
        lvl1BestCrystals: document.getElementById('lvl1-best-crystals'),
        lvl2BestScore: document.getElementById('lvl2-best-score'),
        lvl2BestCrystals: document.getElementById('lvl2-best-crystals'),
        btnPlayLvl1: document.getElementById('btn-play-lvl1'),
        btnPlayLvl2: document.getElementById('btn-play-lvl2'),
        lvl2LockNote: document.getElementById('lvl2-lock-note'),
        btnLevelsBack: document.getElementById('btn-levels-back'),

        pauseSubtitle: document.getElementById('pause-subtitle'),
        btnResume: document.getElementById('btn-resume'),
        btnPauseRestart: document.getElementById('btn-pause-restart'),
        btnPauseSound: document.getElementById('btn-pause-sound'),
        btnPauseLevels: document.getElementById('btn-pause-levels'),
        btnPauseMenu: document.getElementById('btn-pause-menu'),

        completeSubtitle: document.getElementById('complete-subtitle'),
        completeCrystals: document.getElementById('complete-crystals'),
        completeTime: document.getElementById('complete-time'),
        completeBonus: document.getElementById('complete-bonus'),
        completeScore: document.getElementById('complete-score'),
        completeNewBest: document.getElementById('complete-new-best'),
        btnNextLevel: document.getElementById('btn-next-level'),
        btnCompleteRestart: document.getElementById('btn-complete-restart'),
        btnCompleteMenu: document.getElementById('btn-complete-menu'),

        gameoverReason: document.getElementById('gameover-reason'),
        gameoverScore: document.getElementById('gameover-score'),
        gameoverCrystals: document.getElementById('gameover-crystals'),
        btnGameoverRestart: document.getElementById('btn-gameover-restart'),
        btnGameoverLevels: document.getElementById('btn-gameover-levels'),
        btnGameoverMenu: document.getElementById('btn-gameover-menu'),

        victoryLevelScore: document.getElementById('victory-level-score'),
        victoryCrystals: document.getElementById('victory-crystals'),
        victoryTotalBest: document.getElementById('victory-total-best'),
        victoryTotalScore: document.getElementById('victory-total-score'),
        victoryNewBest: document.getElementById('victory-new-best'),
        btnVictoryReplay: document.getElementById('btn-victory-replay'),
        btnVictoryLevels: document.getElementById('btn-victory-levels'),
        btnVictoryMenu: document.getElementById('btn-victory-menu'),
      };
    }

    bindEvents() {
      window.addEventListener('resize', () => this.handleResize());

      // Keyboard Controls
      window.addEventListener('keydown', (e) => {
        const code = e.code;
        if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(code)) {
          e.preventDefault();
        }
        this.audio.ensureContext();

        if (code === 'Escape') {
          if (this.state === GAME_STATE.PLAYING) {
            this.pauseGame();
          } else if (this.state === GAME_STATE.PAUSED) {
            this.resumeGame();
          }
          return;
        }

        if (this.state !== GAME_STATE.PLAYING) return;

        if (code === 'KeyA' || code === 'ArrowLeft') {
          this.keys.left = true;
        } else if (code === 'KeyD' || code === 'ArrowRight') {
          this.keys.right = true;
        } else if (code === 'Space' || code === 'KeyW' || code === 'ArrowUp') {
          if (!this.keys.jump) {
            this.player.jumpBufferTimer = PHYSICS.JUMP_BUFFER_TIME;
          }
          this.keys.jump = true;
        } else if (code === 'KeyE' && !e.repeat) {
          this.attemptPhaseSwitch();
        } else if (code === 'KeyR' && !e.repeat) {
          this.startLevel(this.currentLevelIndex, this.currentLevelIndex === 0 ? 0 : this.campaignScore);
        }
      });

      window.addEventListener('keyup', (e) => {
        const code = e.code;
        if (code === 'KeyA' || code === 'ArrowLeft') {
          this.keys.left = false;
        } else if (code === 'KeyD' || code === 'ArrowRight') {
          this.keys.right = false;
        } else if (code === 'Space' || code === 'KeyW' || code === 'ArrowUp') {
          this.keys.jump = false;
          this.cutJump();
        }
      });

      window.addEventListener('blur', () => {
        this.keys.left = false;
        this.keys.right = false;
        this.keys.jump = false;
        this.touch.left = false;
        this.touch.right = false;
        this.touch.jump = false;
      });

      // Mobile Pointer Controls
      const bindHoldButton = (el, onDown, onUp) => {
        const downHandler = (e) => {
          e.preventDefault();
          this.audio.ensureContext();
          el.classList.add('pressed');
          onDown();
        };
        const upHandler = (e) => {
          e.preventDefault();
          el.classList.remove('pressed');
          onUp();
        };
        el.addEventListener('pointerdown', downHandler);
        el.addEventListener('pointerup', upHandler);
        el.addEventListener('pointercancel', upHandler);
        el.addEventListener('pointerleave', upHandler);
      };

      bindHoldButton(
        this.dom.touchLeft,
        () => { this.touch.left = true; },
        () => { this.touch.left = false; }
      );
      bindHoldButton(
        this.dom.touchRight,
        () => { this.touch.right = true; },
        () => { this.touch.right = false; }
      );
      bindHoldButton(
        this.dom.touchJump,
        () => {
          if (!this.touch.jump) {
            this.player.jumpBufferTimer = PHYSICS.JUMP_BUFFER_TIME;
          }
          this.touch.jump = true;
        },
        () => {
          this.touch.jump = false;
          this.cutJump();
        }
      );

      this.dom.touchPhase.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        this.audio.ensureContext();
        this.dom.touchPhase.classList.add('pressed');
        if (this.state === GAME_STATE.PLAYING) {
          this.attemptPhaseSwitch();
        }
      });
      this.dom.touchPhase.addEventListener('pointerup', () => {
        this.dom.touchPhase.classList.remove('pressed');
      });

      // UI Buttons
      this.dom.btnPlay.addEventListener('click', () => {
        this.audio.ensureContext();
        this.audio.playClick();
        this.campaignScore = 0;
        this.startLevel(0, 0);
      });

      this.dom.btnLevelSelect.addEventListener('click', () => {
        this.audio.ensureContext();
        this.audio.playClick();
        this.syncSaveToUI();
        this.showScreen(GAME_STATE.LEVEL_SELECT);
      });

      this.dom.btnLevelsBack.addEventListener('click', () => {
        this.audio.playClick();
        this.syncSaveToUI();
        this.showScreen(GAME_STATE.MENU);
      });

      this.dom.btnPlayLvl1.addEventListener('click', () => {
        this.audio.ensureContext();
        this.audio.playClick();
        this.campaignScore = 0;
        this.startLevel(0, 0);
      });

      this.dom.btnPlayLvl2.addEventListener('click', () => {
        if (this.saveData.unlockedLevel < 2) return;
        this.audio.ensureContext();
        this.audio.playClick();
        this.campaignScore = 0;
        this.startLevel(1, 0);
      });

      this.dom.btnMenuSound.addEventListener('click', () => this.toggleSound());
      this.dom.btnHudMute.addEventListener('click', () => this.toggleSound());
      this.dom.btnPauseSound.addEventListener('click', () => this.toggleSound());

      this.dom.btnHudRestart.addEventListener('click', () => {
        this.audio.playClick();
        this.startLevel(this.currentLevelIndex, this.currentLevelIndex === 0 ? 0 : this.campaignScore);
      });

      this.dom.btnHudPause.addEventListener('click', () => {
        this.audio.playClick();
        this.pauseGame();
      });

      this.dom.btnResume.addEventListener('click', () => {
        this.audio.playClick();
        this.resumeGame();
      });

      this.dom.btnPauseRestart.addEventListener('click', () => {
        this.audio.playClick();
        this.startLevel(this.currentLevelIndex, this.currentLevelIndex === 0 ? 0 : this.campaignScore);
      });

      this.dom.btnPauseLevels.addEventListener('click', () => {
        this.audio.playClick();
        this.audio.stopMusic();
        this.syncSaveToUI();
        this.showScreen(GAME_STATE.LEVEL_SELECT);
      });

      this.dom.btnPauseMenu.addEventListener('click', () => {
        this.audio.playClick();
        this.audio.stopMusic();
        this.syncSaveToUI();
        this.showScreen(GAME_STATE.MENU);
      });

      this.dom.btnNextLevel.addEventListener('click', () => {
        this.audio.playClick();
        const nextIdx = this.currentLevelIndex + 1;
        if (nextIdx < LEVELS.length) {
          this.startLevel(nextIdx, this.campaignScore);
        }
      });

      this.dom.btnCompleteRestart.addEventListener('click', () => {
        this.audio.playClick();
        this.startLevel(this.currentLevelIndex, 0);
      });

      this.dom.btnCompleteMenu.addEventListener('click', () => {
        this.audio.playClick();
        this.syncSaveToUI();
        this.showScreen(GAME_STATE.MENU);
      });

      this.dom.btnGameoverRestart.addEventListener('click', () => {
        this.audio.playClick();
        this.startLevel(this.currentLevelIndex, this.currentLevelIndex === 0 ? 0 : this.campaignScore);
      });

      this.dom.btnGameoverLevels.addEventListener('click', () => {
        this.audio.playClick();
        this.syncSaveToUI();
        this.showScreen(GAME_STATE.LEVEL_SELECT);
      });

      this.dom.btnGameoverMenu.addEventListener('click', () => {
        this.audio.playClick();
        this.syncSaveToUI();
        this.showScreen(GAME_STATE.MENU);
      });

      this.dom.btnVictoryReplay.addEventListener('click', () => {
        this.audio.playClick();
        this.campaignScore = 0;
        this.startLevel(0, 0);
      });

      this.dom.btnVictoryLevels.addEventListener('click', () => {
        this.audio.playClick();
        this.syncSaveToUI();
        this.showScreen(GAME_STATE.LEVEL_SELECT);
      });

      this.dom.btnVictoryMenu.addEventListener('click', () => {
        this.audio.playClick();
        this.syncSaveToUI();
        this.showScreen(GAME_STATE.MENU);
      });
    }

    handleResize() {
      this.viewW = window.innerWidth;
      this.viewH = window.innerHeight;
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);

      this.canvas.width = Math.floor(this.viewW * this.dpr);
      this.canvas.height = Math.floor(this.viewH * this.dpr);

      this.scale = clamp(Math.min(this.viewW / 880, this.viewH / 590), 0.48, 1.55);
      this.worldViewW = this.viewW / this.scale;
      this.worldViewH = this.viewH / this.scale;

      this.isTouchDevice =
        'ontouchstart' in window ||
        navigator.maxTouchPoints > 0 ||
        window.matchMedia('(pointer: coarse)').matches ||
        this.viewW <= 820;

      if (this.state === GAME_STATE.PLAYING) {
        this.dom.mobileControls.classList.toggle('hidden', !this.isTouchDevice);
      }
    }

    toggleSound() {
      this.audio.ensureContext();
      const nextMuted = !this.saveData.muted;
      this.saveData.muted = nextMuted;
      this.audio.setMuted(nextMuted);
      persistSaveData(this.saveData);
      this.syncSaveToUI();
      if (!nextMuted) this.audio.playClick();
    }

    syncSaveToUI() {
      const soundText = this.saveData.muted ? 'OFF' : 'ON';
      this.dom.btnMenuSound.textContent = soundText;
      this.dom.btnPauseSound.textContent = `SOUND: ${soundText}`;
      this.dom.btnHudMute.textContent = this.saveData.muted ? '🔇' : '🔊';

      this.dom.menuHighScore.textContent = String(this.saveData.highScore);
      this.dom.menuUnlocked.textContent = `${this.saveData.unlockedLevel} / ${LEVELS.length}`;

      const lvl1 = this.saveData.levels[1];
      const lvl2 = this.saveData.levels[2];
      this.dom.lvl1BestScore.textContent = String(lvl1.bestScore);
      this.dom.lvl1BestCrystals.textContent = `${lvl1.bestCrystals} / ${LEVELS[0].crystals.length}`;
      this.dom.lvl2BestScore.textContent = String(lvl2.bestScore);
      this.dom.lvl2BestCrystals.textContent = `${lvl2.bestCrystals} / ${LEVELS[1].crystals.length}`;

      const lvl2Unlocked = this.saveData.unlockedLevel >= 2;
      this.dom.btnPlayLvl2.disabled = !lvl2Unlocked;
      this.dom.cardLevel2.classList.toggle('locked', !lvl2Unlocked);
      this.dom.lvl2LockNote.classList.toggle('hidden', lvl2Unlocked);
    }

    showScreen(newState) {
      this.state = newState;

      const screens = [
        this.dom.screenMenu,
        this.dom.screenLevels,
        this.dom.screenPause,
        this.dom.screenComplete,
        this.dom.screenGameover,
        this.dom.screenVictory,
      ];
      screens.forEach((s) => s.classList.add('hidden'));

      const inGameplay = newState === GAME_STATE.PLAYING || newState === GAME_STATE.PAUSED;
      this.dom.hud.classList.toggle('hidden', !inGameplay);
      this.dom.mobileControls.classList.toggle(
        'hidden',
        !(newState === GAME_STATE.PLAYING && this.isTouchDevice)
      );

      switch (newState) {
        case GAME_STATE.MENU:
          this.dom.screenMenu.classList.remove('hidden');
          break;
        case GAME_STATE.LEVEL_SELECT:
          this.dom.screenLevels.classList.remove('hidden');
          break;
        case GAME_STATE.PAUSED:
          this.dom.screenPause.classList.remove('hidden');
          break;
        case GAME_STATE.LEVEL_COMPLETE:
          this.dom.screenComplete.classList.remove('hidden');
          break;
        case GAME_STATE.GAME_OVER:
          this.dom.screenGameover.classList.remove('hidden');
          break;
        case GAME_STATE.VICTORY:
          this.dom.screenVictory.classList.remove('hidden');
          break;
        default:
          break;
      }
    }

    // ------------------------------------------------------------------------
    // Level Loading & Lifecycle
    // ------------------------------------------------------------------------
    startLevel(levelIndex, carriedCampaignScore = 0) {
      this.currentLevelIndex = levelIndex;
      const tpl = LEVELS[levelIndex];
      this.level = tpl;
      this.levelTime = 0;
      this.timeRemaining = tpl.timeLimit;
      this.lives = 3;
      this.score = 0;
      this.campaignScore = carriedCampaignScore;
      this.crystalsCollected = 0;
      this.totalCrystals = tpl.crystals.length;
      this.respawnPoint = { x: tpl.spawn.x, y: tpl.spawn.y };

      this.platforms = tpl.platforms.map((p) => ({
        ...p,
        baseX: p.x,
        baseY: p.y,
        moveX: p.moveX || 0,
        moveY: p.moveY || 0,
        speed: p.speed || 0,
        dx: 0,
        dy: 0,
      }));
      this.barriers = tpl.barriers.map((b) => ({ ...b }));
      this.spikes = tpl.spikes.map((s) => ({ ...s }));
      this.hazards = tpl.hazards.map((h) => ({
        ...h,
        baseX: h.x,
        baseY: h.y,
        moveX: h.moveX || 0,
        moveY: h.moveY || 0,
        speed: h.speed || 0,
      }));
      this.crystals = tpl.crystals.map((c, idx) => ({
        ...c,
        id: idx,
        collected: false,
        bobOffset: idx * 0.9,
      }));
      this.checkpoints = tpl.checkpoints.map((cp) => ({
        ...cp,
        activated: false,
      }));
      this.prompts = tpl.prompts.map((pr) => ({ ...pr }));
      this.particles = [];
      this.floatingTexts = [];
      this.afterimages = [];

      this.keys.left = false;
      this.keys.right = false;
      this.keys.jump = false;
      this.touch.left = false;
      this.touch.right = false;
      this.touch.jump = false;

      this.player = this.createDefaultPlayer();
      this.player.x = tpl.spawn.x;
      this.player.y = tpl.spawn.y;
      this.player.phase = tpl.initialPhase;
      this.phaseMix = tpl.initialPhase === PHASE.GHOST ? 1 : 0;

      this.camera.x = clamp(this.player.x - this.worldViewW * 0.35, 0, Math.max(0, tpl.worldWidth - this.worldViewW));
      this.camera.y = clamp(this.player.y - this.worldViewH * 0.55, 0, Math.max(0, tpl.worldHeight - this.worldViewH));
      this.camera.shake = 0;

      this.audio.setPhase(this.player.phase);
      this.audio.startMusic();
      this.updatePhaseTheme();
      this.updateHUD();
      this.showScreen(GAME_STATE.PLAYING);
    }

    pauseGame() {
      if (this.state !== GAME_STATE.PLAYING) return;
      this.dom.pauseSubtitle.textContent = `Level ${this.level.id} — ${this.level.name}`;
      this.audio.stopMusic();
      this.showScreen(GAME_STATE.PAUSED);
    }

    resumeGame() {
      if (this.state !== GAME_STATE.PAUSED) return;
      this.audio.startMusic();
      this.showScreen(GAME_STATE.PLAYING);
    }

    // ------------------------------------------------------------------------
    // Phase Switching & Trap Prevention
    // ------------------------------------------------------------------------
    isPlatformCollidableInPhase(plat, phase) {
      return plat.type === 'neutral' || plat.type === phase;
    }

    isBarrierCollidableInPhase(barrier, phase) {
      return barrier.type === phase;
    }

    canSwitchToPhase(targetPhase) {
      const box = { x: this.player.x, y: this.player.y, w: this.player.w, h: this.player.h };
      for (const plat of this.platforms) {
        if (this.isPlatformCollidableInPhase(plat, targetPhase)) {
          if (rectsOverlap(box, plat, 2)) {
            return false;
          }
        }
      }
      for (const barrier of this.barriers) {
        if (this.isBarrierCollidableInPhase(barrier, targetPhase)) {
          if (rectsOverlap(box, barrier, 2)) {
            return false;
          }
        }
      }
      return true;
    }

    attemptPhaseSwitch() {
      const targetPhase = this.player.phase === PHASE.SOLID ? PHASE.GHOST : PHASE.SOLID;
      if (!this.canSwitchToPhase(targetPhase)) {
        this.blockedFlash = 0.35;
        this.camera.shake = Math.max(this.camera.shake, 5);
        this.audio.playPhaseBlocked();
        this.spawnFloatingText(
          this.player.x + this.player.w / 2,
          this.player.y - 12,
          'PHASE BLOCKED!',
          '#fb7185'
        );
        this.dom.hudPhaseBadge.classList.remove('blocked');
        void this.dom.hudPhaseBadge.offsetWidth;
        this.dom.hudPhaseBadge.classList.add('blocked');
        return false;
      }

      this.player.phase = targetPhase;
      this.player.standingOn = null;
      this.phaseFlash = 0.25;
      this.audio.setPhase(targetPhase);
      this.audio.playPhaseSwitch(targetPhase);

      const cx = this.player.x + this.player.w / 2;
      const cy = this.player.y + this.player.h / 2;
      const color = targetPhase === PHASE.SOLID ? '#00e5ff' : '#e879f9';

      this.spawnBurst(cx, cy, color, 24, 260);
      this.particles.push({
        kind: 'ring',
        x: cx,
        y: cy,
        radius: 10,
        maxRadius: 72,
        life: 0.32,
        maxLife: 0.32,
        color,
      });

      this.updatePhaseTheme();
      this.updateHUD();
      return true;
    }

    updatePhaseTheme() {
      const isGhost = this.player.phase === PHASE.GHOST;
      document.body.classList.toggle('phase-ghost', isGhost);
      document.body.classList.toggle('phase-solid', !isGhost);

      this.dom.hudPhaseBadge.classList.toggle('ghost', isGhost);
      this.dom.hudPhaseBadge.classList.toggle('solid', !isGhost);
      this.dom.hudPhaseText.textContent = isGhost ? 'GHOST' : 'SOLID';

      this.dom.touchPhase.classList.toggle('ghost', isGhost);
      this.dom.touchPhase.classList.toggle('solid', !isGhost);
      this.dom.touchPhaseState.textContent = isGhost ? 'GHOST' : 'SOLID';
    }

    // ------------------------------------------------------------------------
    // Player Actions, Hazards, Death & Level Completion
    // ------------------------------------------------------------------------
    cutJump() {
      if (this.player.vy < 0 && this.state === GAME_STATE.PLAYING) {
        this.player.vy *= PHYSICS.JUMP_CUT_MULTIPLIER;
      }
    }

    handlePlayerDeath(reason = 'hazard') {
      if (this.player.invulnTimer > 0 && reason !== 'pit' && reason !== 'timeout') return;

      this.audio.playDeath();
      this.camera.shake = 12;
      this.spawnBurst(
        this.player.x + this.player.w / 2,
        this.player.y + this.player.h / 2,
        '#fb7185',
        30,
        300
      );

      if (reason === 'timeout') {
        this.lives = 0;
        this.triggerGameOver('Time expired! The dimensional portal collapsed.');
        return;
      }

      this.lives -= 1;
      this.updateHUD();

      if (this.lives <= 0) {
        this.triggerGameOver('You ran out of lives.');
        return;
      }

      // Respawn at latest checkpoint or level start
      this.player.x = this.respawnPoint.x;
      this.player.y = this.respawnPoint.y;
      this.player.vx = 0;
      this.player.vy = 0;
      this.player.standingOn = null;
      this.player.onGround = false;
      this.player.invulnTimer = 1.4;

      // Ensure respawn never traps player inside a barrier/platform
      if (!this.canSwitchToPhase(this.player.phase)) {
        const alt = this.player.phase === PHASE.SOLID ? PHASE.GHOST : PHASE.SOLID;
        if (this.canSwitchToPhase(alt)) {
          this.player.phase = alt;
          this.audio.setPhase(alt);
          this.updatePhaseTheme();
        }
      }

      this.spawnFloatingText(
        this.player.x + this.player.w / 2,
        this.player.y - 16,
        `RESPAWN (${this.lives} ${this.lives === 1 ? 'LIFE' : 'LIVES'} LEFT)`,
        '#fbbf24'
      );
      this.updateHUD();
    }

    triggerGameOver(reasonText) {
      this.audio.stopMusic();
      this.dom.gameoverReason.textContent = reasonText;
      this.dom.gameoverScore.textContent = String(this.score);
      this.dom.gameoverCrystals.textContent = `${this.crystalsCollected} / ${this.totalCrystals}`;
      this.showScreen(GAME_STATE.GAME_OVER);
    }

    completeLevel() {
      this.audio.stopMusic();

      const clearBonus = 500;
      const timeBonus = Math.floor(this.timeRemaining) * 10;
      const lifeBonus = this.lives * 150;
      const bonusTotal = clearBonus + timeBonus + lifeBonus;
      const levelTotalScore = this.score + bonusTotal;
      this.score = levelTotalScore;
      const totalCampaign = this.campaignScore + levelTotalScore;
      this.campaignScore = totalCampaign;

      const lvlId = this.level.id;
      const prevLvl = this.saveData.levels[lvlId];
      const isNewLevelBest = levelTotalScore > prevLvl.bestScore;
      const isNewHigh = totalCampaign > this.saveData.highScore;

      prevLvl.completed = true;
      prevLvl.bestScore = Math.max(prevLvl.bestScore, levelTotalScore);
      prevLvl.bestCrystals = Math.max(prevLvl.bestCrystals, this.crystalsCollected);
      if (lvlId === 1) {
        this.saveData.unlockedLevel = Math.max(this.saveData.unlockedLevel, 2);
      }
      this.saveData.highScore = Math.max(this.saveData.highScore, totalCampaign);
      persistSaveData(this.saveData);
      this.syncSaveToUI();

      if (this.currentLevelIndex < LEVELS.length - 1) {
        this.audio.playLevelComplete();
        this.dom.completeSubtitle.textContent = `${this.level.name} Cleared!`;
        this.dom.completeCrystals.textContent = `${this.crystalsCollected} / ${this.totalCrystals}`;
        this.dom.completeTime.textContent = formatTime(this.timeRemaining);
        this.dom.completeBonus.textContent = `+${bonusTotal}`;
        this.dom.completeScore.textContent = String(levelTotalScore);
        this.dom.completeNewBest.classList.toggle('hidden', !isNewLevelBest);
        this.showScreen(GAME_STATE.LEVEL_COMPLETE);
      } else {
        this.audio.playVictory();
        this.dom.victoryLevelScore.textContent = String(levelTotalScore);
        this.dom.victoryCrystals.textContent = `${this.crystalsCollected} / ${this.totalCrystals}`;
        this.dom.victoryTotalBest.textContent = String(this.saveData.highScore);
        this.dom.victoryTotalScore.textContent = String(totalCampaign);
        this.dom.victoryNewBest.classList.toggle('hidden', !isNewHigh);
        this.showScreen(GAME_STATE.VICTORY);
      }
    }

    // ------------------------------------------------------------------------
    // Particles & Floating Text
    // ------------------------------------------------------------------------
    spawnBurst(x, y, color, count = 16, speed = 200) {
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.4;
        const mag = speed * (0.4 + Math.random() * 0.75);
        this.particles.push({
          kind: 'spark',
          x,
          y,
          vx: Math.cos(angle) * mag,
          vy: Math.sin(angle) * mag,
          size: 2.2 + Math.random() * 3.2,
          life: 0.35 + Math.random() * 0.3,
          maxLife: 0.65,
          color,
        });
      }
    }

    spawnFloatingText(x, y, text, color = '#ffffff') {
      this.floatingTexts.push({
        x,
        y,
        text,
        color,
        life: 1.05,
        maxLife: 1.05,
      });
    }

    // ------------------------------------------------------------------------
    // Update Loop
    // ------------------------------------------------------------------------
    loop(timestamp) {
      const rawDt = (timestamp - this.lastFrameTime) / 1000;
      this.lastFrameTime = timestamp;
      const dt = Math.min(rawDt, 0.04); // Cap delta for tab-switch safety

      this.globalTime += dt;

      if (this.state === GAME_STATE.PLAYING) {
        this.updatePlaying(dt);
      } else {
        // Gentle background animation in menus
        this.phaseMix = lerp(this.phaseMix, 0.25 + Math.sin(this.globalTime * 0.5) * 0.25, dt * 2);
      }

      this.render();
      requestAnimationFrame((ts) => this.loop(ts));
    }

    updatePlaying(dt) {
      this.levelTime += dt;
      this.timeRemaining = Math.max(0, this.timeRemaining - dt);
      if (this.timeRemaining <= 0) {
        this.handlePlayerDeath('timeout');
        return;
      }

      // Smooth visual phase crossfade
      const targetMix = this.player.phase === PHASE.GHOST ? 1 : 0;
      this.phaseMix = lerp(this.phaseMix, targetMix, Math.min(1, dt * 12));
      if (this.phaseFlash > 0) this.phaseFlash = Math.max(0, this.phaseFlash - dt);
      if (this.blockedFlash > 0) this.blockedFlash = Math.max(0, this.blockedFlash - dt);
      if (this.camera.shake > 0) this.camera.shake = Math.max(0, this.camera.shake - dt * 32);

      // Update Moving Platforms
      for (const p of this.platforms) {
        if (p.moveX || p.moveY) {
          const prevX = p.x;
          const prevY = p.y;
          const t = Math.sin(this.levelTime * p.speed) * 0.5 + 0.5;
          p.x = p.baseX + p.moveX * t;
          p.y = p.baseY + p.moveY * t;
          p.dx = p.x - prevX;
          p.dy = p.y - prevY;
        } else {
          p.dx = 0;
          p.dy = 0;
        }
      }

      // Update Moving Hazards (Laser Drones)
      for (const h of this.hazards) {
        const t = Math.sin(this.levelTime * h.speed) * 0.5 + 0.5;
        h.x = h.baseX + h.moveX * t;
        h.y = h.baseY + h.moveY * t;
      }

      this.updatePlayer(dt);
      if (this.state !== GAME_STATE.PLAYING) return;

      this.updateInteractions(dt);
      this.updateParticles(dt);
      this.updateCamera(dt);
      this.updateHUD();
    }

    updatePlayer(dt) {
      const p = this.player;

      if (p.invulnTimer > 0) p.invulnTimer = Math.max(0, p.invulnTimer - dt);

      // Carry player with moving platform
      if (p.onGround && p.standingOn && this.isPlatformCollidableInPhase(p.standingOn, p.phase)) {
        p.x += p.standingOn.dx;
        p.y += p.standingOn.dy;
      }

      // Horizontal Input
      const moveDir =
        (this.keys.right || this.touch.right ? 1 : 0) -
        (this.keys.left || this.touch.left ? 1 : 0);

      if (moveDir !== 0) {
        p.facing = moveDir;
        const accel = p.onGround ? PHYSICS.GROUND_ACCEL : PHYSICS.AIR_ACCEL;
        p.vx += moveDir * accel * dt;
        p.vx = clamp(p.vx, -PHYSICS.MOVE_SPEED, PHYSICS.MOVE_SPEED);
      } else {
        const decel = (p.onGround ? PHYSICS.GROUND_FRICTION : PHYSICS.AIR_FRICTION) * dt;
        if (Math.abs(p.vx) <= decel) {
          p.vx = 0;
        } else {
          p.vx -= Math.sign(p.vx) * decel;
        }
      }

      // Coyote & Jump Buffering
      if (p.onGround) {
        p.coyoteTimer = PHYSICS.COYOTE_TIME;
      } else {
        p.coyoteTimer = Math.max(0, p.coyoteTimer - dt);
      }
      p.jumpBufferTimer = Math.max(0, p.jumpBufferTimer - dt);

      if (p.jumpBufferTimer > 0 && p.coyoteTimer > 0) {
        p.vy = PHYSICS.JUMP_VELOCITY;
        p.onGround = false;
        p.standingOn = null;
        p.coyoteTimer = 0;
        p.jumpBufferTimer = 0;
        p.squashX = 0.78;
        p.squashY = 1.24;
        this.audio.playJump();
        this.spawnBurst(p.x + p.w / 2, p.y + p.h, '#94a3b8', 7, 110);
      }

      // Gravity
      p.vy = Math.min(PHYSICS.MAX_FALL_SPEED, p.vy + PHYSICS.GRAVITY * dt);

      // Gather active colliders for player's current phase
      const colliders = [];
      for (const plat of this.platforms) {
        if (this.isPlatformCollidableInPhase(plat, p.phase)) colliders.push(plat);
      }
      for (const barrier of this.barriers) {
        if (this.isBarrierCollidableInPhase(barrier, p.phase)) colliders.push(barrier);
      }

      // Move X & Resolve
      p.x += p.vx * dt;
      p.x = clamp(p.x, 0, this.level.worldWidth - p.w);
      for (const col of colliders) {
        if (rectsOverlap(p, col, 0.01)) {
          if (p.vx > 0) {
            p.x = col.x - p.w;
            p.vx = 0;
          } else if (p.vx < 0) {
            p.x = col.x + col.w;
            p.vx = 0;
          }
        }
      }

      // Move Y & Resolve
      const wasOnGround = p.onGround;
      p.y += p.vy * dt;
      p.onGround = false;
      p.standingOn = null;

      for (const col of colliders) {
        if (rectsOverlap(p, col, 0.01)) {
          if (p.vy >= 0) {
            p.y = col.y - p.h;
            if (!wasOnGround && p.vy > 220) {
              p.squashX = 1.24;
              p.squashY = 0.78;
            }
            p.vy = 0;
            p.onGround = true;
            p.standingOn = col;
          } else if (p.vy < 0) {
            p.y = col.y + col.h;
            p.vy = 0;
          }
        }
      }

      // Squash/Stretch & Run animation recovery
      p.squashX = lerp(p.squashX, 1, Math.min(1, dt * 14));
      p.squashY = lerp(p.squashY, 1, Math.min(1, dt * 14));
      if (p.onGround && Math.abs(p.vx) > 25) {
        p.runCycle += dt * (Math.abs(p.vx) * 0.045);
      } else {
        p.runCycle = 0;
      }

      // Ghost afterimages
      if (p.phase === PHASE.GHOST && (Math.abs(p.vx) > 40 || Math.abs(p.vy) > 40)) {
        p.afterimageTimer -= dt;
        if (p.afterimageTimer <= 0) {
          p.afterimageTimer = 0.045;
          this.afterimages.push({
            x: p.x,
            y: p.y,
            w: p.w,
            h: p.h,
            facing: p.facing,
            life: 0.22,
            maxLife: 0.22,
          });
        }
      }

      // Pit fall check
      if (p.y > this.level.deathY) {
        this.handlePlayerDeath('pit');
      }
    }

    updateInteractions(dt) {
      const p = this.player;
      const playerBox = { x: p.x + 3, y: p.y + 3, w: p.w - 6, h: p.h - 4 };

      // Checkpoints
      for (const cp of this.checkpoints) {
        if (!cp.activated && Math.abs((p.x + p.w / 2) - cp.x) < 38 && Math.abs((p.y + p.h) - cp.y) < 55) {
          cp.activated = true;
          this.respawnPoint = { x: cp.x - p.w / 2, y: cp.y - p.h - 4 };
          this.audio.playCheckpoint();
          this.spawnBurst(cp.x, cp.y - 26, '#34d399', 18, 190);
          this.spawnFloatingText(cp.x, cp.y - 52, 'CHECKPOINT!', '#34d399');
        }
      }

      // Crystals
      for (const c of this.crystals) {
        if (c.collected) continue;
        if (rectCircleOverlap(p, c.x, c.y, 17)) {
          c.collected = true;
          this.crystalsCollected += 1;
          this.score += 100;
          this.audio.playCrystal();
          this.spawnBurst(c.x, c.y, '#fbbf24', 16, 200);
          this.spawnFloatingText(c.x, c.y - 16, '+100', '#fbbf24');
        }
      }

      // Spikes
      for (const s of this.spikes) {
        const spikeHitbox = { x: s.x + 4, y: s.y + 4, w: s.w - 8, h: s.h - 4 };
        if (rectsOverlap(playerBox, spikeHitbox)) {
          this.handlePlayerDeath('spike');
          return;
        }
      }

      // Moving Laser Drones
      for (const h of this.hazards) {
        if (rectCircleOverlap(playerBox, h.x, h.y, h.r - 2)) {
          this.handlePlayerDeath('drone');
          return;
        }
      }

      // Exit Portal
      const portal = this.level.portal;
      if (rectCircleOverlap(p, portal.x, portal.y, portal.r + 4)) {
        this.completeLevel();
      }
    }

    updateParticles(dt) {
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const pt = this.particles[i];
        pt.life -= dt;
        if (pt.life <= 0) {
          this.particles.splice(i, 1);
          continue;
        }
        if (pt.kind === 'ring') {
          const progress = 1 - pt.life / pt.maxLife;
          pt.radius = lerp(10, pt.maxRadius, progress);
        } else {
          pt.x += pt.vx * dt;
          pt.y += pt.vy * dt;
          pt.vx *= 0.94;
          pt.vy *= 0.94;
        }
      }

      for (let i = this.floatingTexts.length - 1; i >= 0; i--) {
        const ft = this.floatingTexts[i];
        ft.life -= dt;
        ft.y -= 36 * dt;
        if (ft.life <= 0) this.floatingTexts.splice(i, 1);
      }

      for (let i = this.afterimages.length - 1; i >= 0; i--) {
        const ai = this.afterimages[i];
        ai.life -= dt;
        if (ai.life <= 0) this.afterimages.splice(i, 1);
      }
    }

    updateCamera(dt) {
      const lookAhead = this.player.facing * 75;
      const targetX = clamp(
        this.player.x + this.player.w / 2 + lookAhead - this.worldViewW * 0.44,
        0,
        Math.max(0, this.level.worldWidth - this.worldViewW)
      );
      const targetY = clamp(
        this.player.y + this.player.h / 2 - this.worldViewH * 0.56,
        0,
        Math.max(0, this.level.worldHeight - this.worldViewH)
      );

      this.camera.x = lerp(this.camera.x, targetX, Math.min(1, dt * 7.5));
      this.camera.y = lerp(this.camera.y, targetY, Math.min(1, dt * 6));
    }

    updateHUD() {
      if (!this.level) return;
      this.dom.hudLevel.textContent = `LVL ${this.level.id}: ${this.level.name}`;
      this.dom.hudScore.textContent = String(this.score);
      this.dom.hudCrystals.textContent = `${this.crystalsCollected} / ${this.totalCrystals}`;
      this.dom.hudTimer.textContent = formatTime(this.timeRemaining);
      this.dom.hudTimer.classList.toggle('warning', this.timeRemaining <= 20);

      const pips = this.dom.hudLives.querySelectorAll('.life-pip');
      pips.forEach((pip, idx) => {
        pip.classList.toggle('active', idx < this.lives);
      });
    }

    // ------------------------------------------------------------------------
    // Rendering
    // ------------------------------------------------------------------------
    render() {
      const ctx = this.ctx;
      ctx.save();
      ctx.scale(this.dpr, this.dpr);

      this.drawParallaxBackground(ctx);

      if (this.level && this.state !== GAME_STATE.MENU && this.state !== GAME_STATE.LEVEL_SELECT) {
        ctx.save();
        ctx.scale(this.scale, this.scale);

        const shakeX = this.camera.shake > 0 ? (Math.random() - 0.5) * this.camera.shake : 0;
        const shakeY = this.camera.shake > 0 ? (Math.random() - 0.5) * this.camera.shake : 0;
        ctx.translate(-this.camera.x + shakeX, -this.camera.y + shakeY);

        this.drawPrompts(ctx);
        this.drawPlatforms(ctx);
        this.drawBarriers(ctx);
        this.drawSpikes(ctx);
        this.drawCheckpoints(ctx);
        this.drawPortal(ctx);
        this.drawCrystals(ctx);
        this.drawHazards(ctx);
        this.drawAfterimages(ctx);
        this.drawPlayer(ctx);
        this.drawParticles(ctx);
        this.drawFloatingTexts(ctx);

        ctx.restore();
      }

      // Dimension switch / blocked screen flash
      if (this.phaseFlash > 0) {
        const flashColor = this.player.phase === PHASE.SOLID ? '0, 229, 255' : '232, 121, 249';
        ctx.fillStyle = `rgba(${flashColor}, ${this.phaseFlash * 0.45})`;
        ctx.fillRect(0, 0, this.viewW, this.viewH);
      }
      if (this.blockedFlash > 0) {
        ctx.fillStyle = `rgba(251, 113, 133, ${this.blockedFlash * 0.42})`;
        ctx.fillRect(0, 0, this.viewW, this.viewH);
      }

      ctx.restore();
    }

    drawParallaxBackground(ctx) {
      const w = this.viewW;
      const h = this.viewH;
      const m = this.phaseMix;

      // Sky Gradient smoothly transitions between deep Solid navy & Ghost violet
      const topR = Math.round(lerp(5, 22, m));
      const topG = Math.round(lerp(11, 6, m));
      const topB = Math.round(lerp(28, 38, m));
      const botR = Math.round(lerp(11, 34, m));
      const botG = Math.round(lerp(23, 10, m));
      const botB = Math.round(lerp(52, 62, m));

      const grad = ctx.createLinearGradient(0, 0, 0, h);
      grad.addColorStop(0, `rgb(${topR}, ${topG}, ${topB})`);
      grad.addColorStop(1, `rgb(${botR}, ${botG}, ${botB})`);
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      const camX = this.level ? this.camera.x : this.globalTime * 28;

      // Layer 1: Stars (0.08x parallax)
      for (const s of this.stars) {
        const sx = ((s.x - camX * 0.08) % (w + 100) + (w + 100)) % (w + 100) - 50;
        const sy = (s.y / 620) * (h * 0.78);
        const pulse = 0.55 + 0.45 * Math.sin(this.globalTime * 2.2 + s.twinkleOffset);
        ctx.fillStyle = m > 0.5
          ? `rgba(240, 171, 252, ${s.alpha * pulse})`
          : `rgba(125, 211, 252, ${s.alpha * pulse})`;
        ctx.fillRect(sx, sy, s.size, s.size);
      }

      // Layer 2: Distant Megastructure Skyline (0.22x parallax)
      const segW = 140;
      const countFar = Math.ceil(w / segW) + 3;
      const offsetFar = (camX * 0.22) % segW;
      ctx.fillStyle = m > 0.5 ? 'rgba(46, 16, 72, 0.55)' : 'rgba(13, 28, 60, 0.6)';
      for (let i = -1; i < countFar; i++) {
        const worldIdx = Math.floor((camX * 0.22) / segW) + i;
        const bh = 130 + Math.abs(Math.sin(worldIdx * 1.7)) * 180;
        const bx = i * segW - offsetFar;
        ctx.fillRect(bx, h - bh, segW - 14, bh);
        // Glowing roof strip
        ctx.fillStyle = m > 0.5 ? 'rgba(232, 121, 249, 0.22)' : 'rgba(0, 229, 255, 0.2)';
        ctx.fillRect(bx + 8, h - bh + 6, segW - 30, 3);
        ctx.fillStyle = m > 0.5 ? 'rgba(46, 16, 72, 0.55)' : 'rgba(13, 28, 60, 0.6)';
      }

      // Layer 3: Midground Cyber Pillars (0.45x parallax)
      const pillarSpacing = 260;
      const countMid = Math.ceil(w / pillarSpacing) + 2;
      const offsetMid = (camX * 0.45) % pillarSpacing;
      for (let i = -1; i < countMid; i++) {
        const px = i * pillarSpacing - offsetMid;
        ctx.fillStyle = m > 0.5 ? 'rgba(74, 20, 108, 0.28)' : 'rgba(12, 42, 78, 0.3)';
        ctx.fillRect(px, 0, 34, h);
        ctx.fillStyle = m > 0.5 ? 'rgba(232, 121, 249, 0.14)' : 'rgba(56, 189, 248, 0.14)';
        ctx.fillRect(px + 15, 0, 3, h);
      }

      // Subtle horizon grid lines
      ctx.strokeStyle = m > 0.5 ? 'rgba(232, 121, 249, 0.06)' : 'rgba(0, 229, 255, 0.06)';
      ctx.lineWidth = 1;
      for (let y = Math.floor(h * 0.68); y < h; y += 28) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
        ctx.stroke();
      }
    }

    drawPrompts(ctx) {
      ctx.save();
      ctx.font = '700 13px "Segoe UI", system-ui, sans-serif';
      ctx.textAlign = 'center';
      for (const pr of this.prompts) {
        const metrics = ctx.measureText(pr.text);
        const bw = metrics.width + 24;
        const bh = 28;
        ctx.fillStyle = 'rgba(8, 14, 32, 0.78)';
        ctx.strokeStyle = 'rgba(148, 163, 184, 0.35)';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.roundRect(pr.x - bw / 2, pr.y - bh / 2, bw, bh, 8);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#e2e8f0';
        ctx.fillText(pr.text, pr.x, pr.y + 4.5);
      }
      ctx.restore();
    }

    drawPlatforms(ctx) {
      const activePhase = this.player.phase;
      for (const p of this.platforms) {
        const tangible = this.isPlatformCollidableInPhase(p, activePhase);
        ctx.save();

        if (p.type === 'neutral') {
          ctx.fillStyle = '#141e33';
          ctx.strokeStyle = '#64748b';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.roundRect(p.x, p.y, p.w, p.h, 6);
          ctx.fill();
          ctx.stroke();
          // Metallic top highlight
          ctx.fillStyle = '#94a3b8';
          ctx.fillRect(p.x + 4, p.y + 2, p.w - 8, 3);
        } else if (p.type === 'solid') {
          if (tangible) {
            ctx.shadowColor = '#00e5ff';
            ctx.shadowBlur = 14;
            ctx.fillStyle = '#092e52';
            ctx.strokeStyle = '#00e5ff';
            ctx.lineWidth = 2.2;
            ctx.beginPath();
            ctx.roundRect(p.x, p.y, p.w, p.h, 6);
            ctx.fill();
            ctx.stroke();
            ctx.shadowBlur = 0;
            ctx.fillStyle = '#7dd3fc';
            ctx.fillRect(p.x + 4, p.y + 2, p.w - 8, 3);
          } else {
            ctx.globalAlpha = 0.25;
            ctx.setLineDash([7, 5]);
            ctx.strokeStyle = '#00e5ff';
            ctx.lineWidth = 2;
            ctx.strokeRect(p.x + 1, p.y + 1, p.w - 2, p.h - 2);
          }
        } else if (p.type === 'ghost') {
          if (tangible) {
            ctx.shadowColor = '#e879f9';
            ctx.shadowBlur = 16;
            ctx.fillStyle = '#361052';
            ctx.strokeStyle = '#e879f9';
            ctx.lineWidth = 2.2;
            ctx.beginPath();
            ctx.roundRect(p.x, p.y, p.w, p.h, 6);
            ctx.fill();
            ctx.stroke();
            ctx.shadowBlur = 0;
            ctx.fillStyle = '#f5d0fe';
            ctx.fillRect(p.x + 4, p.y + 2, p.w - 8, 3);
          } else {
            ctx.globalAlpha = 0.25;
            ctx.setLineDash([7, 5]);
            ctx.strokeStyle = '#e879f9';
            ctx.lineWidth = 2;
            ctx.strokeRect(p.x + 1, p.y + 1, p.w - 2, p.h - 2);
          }
        }

        // Moving platform indicator chevrons
        if (p.moveX || p.moveY) {
          ctx.globalAlpha = tangible ? 0.9 : 0.35;
          ctx.fillStyle = p.type === 'ghost' ? '#f0abfc' : p.type === 'solid' ? '#38bdf8' : '#cbd5e1';
          ctx.beginPath();
          ctx.arc(p.x + p.w / 2, p.y + p.h / 2, 3.5, 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.restore();
      }
    }

    drawBarriers(ctx) {
      const activePhase = this.player.phase;
      for (const b of this.barriers) {
        const blocksNow = this.isBarrierCollidableInPhase(b, activePhase);
        const isSolidBarrier = b.type === 'solid';
        const mainColor = isSolidBarrier ? '#00e5ff' : '#e879f9';
        const fillTint = isSolidBarrier ? 'rgba(0, 229, 255, 0.26)' : 'rgba(232, 121, 249, 0.26)';

        ctx.save();
        if (blocksNow) {
          ctx.shadowColor = mainColor;
          ctx.shadowBlur = 16;
          ctx.fillStyle = fillTint;
          ctx.fillRect(b.x, b.y, b.w, b.h);
          ctx.strokeStyle = mainColor;
          ctx.lineWidth = 2.5;
          ctx.strokeRect(b.x, b.y, b.w, b.h);

          // Animated horizontal energy scanlines
          ctx.shadowBlur = 0;
          ctx.strokeStyle = '#ffffff';
          ctx.globalAlpha = 0.45;
          const offset = (this.globalTime * 48) % 16;
          for (let y = b.y + offset; y < b.y + b.h - 4; y += 16) {
            ctx.beginPath();
            ctx.moveTo(b.x + 3, y);
            ctx.lineTo(b.x + b.w - 3, y);
            ctx.stroke();
          }
        } else {
          // Permeable shimmer state
          ctx.globalAlpha = 0.28;
          ctx.setLineDash([6, 6]);
          ctx.strokeStyle = mainColor;
          ctx.lineWidth = 2;
          ctx.strokeRect(b.x, b.y, b.w, b.h);
        }

        // Top & Bottom emitter caps
        ctx.globalAlpha = 1;
        ctx.setLineDash([]);
        ctx.fillStyle = '#0f172a';
        ctx.strokeStyle = mainColor;
        ctx.lineWidth = 2;
        ctx.fillRect(b.x - 4, b.y - 6, b.w + 8, 8);
        ctx.strokeRect(b.x - 4, b.y - 6, b.w + 8, 8);
        ctx.fillRect(b.x - 4, b.y + b.h - 2, b.w + 8, 8);
        ctx.strokeRect(b.x - 4, b.y + b.h - 2, b.w + 8, 8);

        ctx.restore();
      }
    }

    drawSpikes(ctx) {
      ctx.save();
      ctx.shadowColor = '#fb7185';
      ctx.shadowBlur = 10;
      for (const s of this.spikes) {
        const count = Math.max(1, Math.floor(s.w / 18));
        const toothW = s.w / count;
        for (let i = 0; i < count; i++) {
          const sx = s.x + i * toothW;
          ctx.fillStyle = '#f43f5e';
          ctx.beginPath();
          ctx.moveTo(sx, s.y + s.h);
          ctx.lineTo(sx + toothW / 2, s.y);
          ctx.lineTo(sx + toothW, s.y + s.h);
          ctx.closePath();
          ctx.fill();

          ctx.fillStyle = '#fecdd3';
          ctx.beginPath();
          ctx.moveTo(sx + toothW * 0.3, s.y + s.h);
          ctx.lineTo(sx + toothW / 2, s.y + 4);
          ctx.lineTo(sx + toothW * 0.7, s.y + s.h);
          ctx.closePath();
          ctx.fill();
        }
      }
      ctx.restore();
    }

    drawHazards(ctx) {
      for (const h of this.hazards) {
        ctx.save();
        ctx.translate(h.x, h.y);
        ctx.rotate(this.globalTime * 4.5);

        ctx.shadowColor = '#fb7185';
        ctx.shadowBlur = 16;
        ctx.fillStyle = '#e11d48';
        ctx.strokeStyle = '#fda4af';
        ctx.lineWidth = 2;

        // 4-blade laser drone
        ctx.beginPath();
        for (let i = 0; i < 8; i++) {
          const ang = (Math.PI * 2 * i) / 8;
          const rad = i % 2 === 0 ? h.r + 3 : h.r * 0.55;
          const px = Math.cos(ang) * rad;
          const py = Math.sin(ang) * rad;
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(0, 0, 4.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }

    drawCheckpoints(ctx) {
      for (const cp of this.checkpoints) {
        ctx.save();
        const color = cp.activated ? '#34d399' : '#64748b';
        ctx.strokeStyle = color;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(cp.x, cp.y);
        ctx.lineTo(cp.x, cp.y - 48);
        ctx.stroke();

        if (cp.activated) {
          ctx.shadowColor = '#34d399';
          ctx.shadowBlur = 12;
        }
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.moveTo(cp.x, cp.y - 48);
        ctx.lineTo(cp.x + 22, cp.y - 38);
        ctx.lineTo(cp.x, cp.y - 28);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
    }

    drawPortal(ctx) {
      const portal = this.level.portal;
      ctx.save();
      ctx.translate(portal.x, portal.y);

      // Outer aura
      const grad = ctx.createRadialGradient(0, 0, 4, 0, 0, portal.r * 1.45);
      grad.addColorStop(0, 'rgba(255, 255, 255, 0.95)');
      grad.addColorStop(0.4, 'rgba(0, 229, 255, 0.7)');
      grad.addColorStop(0.75, 'rgba(232, 121, 249, 0.45)');
      grad.addColorStop(1, 'rgba(232, 121, 249, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(0, 0, portal.r * 1.45, 0, Math.PI * 2);
      ctx.fill();

      // Rotating rings
      ctx.rotate(this.globalTime * 2.2);
      ctx.strokeStyle = '#00e5ff';
      ctx.lineWidth = 3;
      ctx.setLineDash([12, 8]);
      ctx.beginPath();
      ctx.arc(0, 0, portal.r, 0, Math.PI * 2);
      ctx.stroke();

      ctx.rotate(-this.globalTime * 4.4);
      ctx.strokeStyle = '#e879f9';
      ctx.lineWidth = 2.5;
      ctx.setLineDash([8, 6]);
      ctx.beginPath();
      ctx.arc(0, 0, portal.r * 0.68, 0, Math.PI * 2);
      ctx.stroke();

      ctx.restore();
    }

    drawCrystals(ctx) {
      for (const c of this.crystals) {
        if (c.collected) continue;
        const bob = Math.sin(this.globalTime * 3.5 + c.bobOffset) * 5;
        ctx.save();
        ctx.translate(c.x, c.y + bob);
        ctx.shadowColor = '#fbbf24';
        ctx.shadowBlur = 14;

        ctx.fillStyle = '#fbbf24';
        ctx.strokeStyle = '#fef3c7';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(0, -13);
        ctx.lineTo(10, 0);
        ctx.lineTo(0, 13);
        ctx.lineTo(-10, 0);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.moveTo(0, -6);
        ctx.lineTo(4, 0);
        ctx.lineTo(0, 6);
        ctx.lineTo(-4, 0);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
    }

    drawAfterimages(ctx) {
      for (const ai of this.afterimages) {
        const alpha = (ai.life / ai.maxLife) * 0.38;
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.fillStyle = '#e879f9';
        ctx.beginPath();
        ctx.roundRect(ai.x + 2, ai.y + 4, ai.w - 4, ai.h - 6, 7);
        ctx.fill();
        ctx.restore();
      }
    }

    drawPlayer(ctx) {
      const p = this.player;
      if (p.invulnTimer > 0 && Math.floor(p.invulnTimer * 16) % 2 === 0) {
        return; // Invulnerability blink
      }

      const isGhost = p.phase === PHASE.GHOST;
      const primary = isGhost ? '#e879f9' : '#00e5ff';
      const bodyFill = isGhost ? 'rgba(59, 7, 100, 0.86)' : '#082f49';
      const visorColor = isGhost ? '#fdf4ff' : '#e0f2fe';

      ctx.save();
      const footX = p.x + p.w / 2;
      const footY = p.y + p.h;
      ctx.translate(footX, footY);
      ctx.scale(p.squashX, p.squashY);

      // Subtle lean with horizontal velocity
      ctx.rotate(clamp(p.vx / 2600, -0.1, 0.1));

      if (isGhost) {
        ctx.globalAlpha = 0.88;
      }

      ctx.shadowColor = primary;
      ctx.shadowBlur = 14;

      // Animated Legs
      const stride = p.onGround ? Math.sin(p.runCycle) * 5 : 4;
      ctx.strokeStyle = primary;
      ctx.lineWidth = 4;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-5, -12);
      ctx.lineTo(-5 - stride, -2);
      ctx.moveTo(5, -12);
      ctx.lineTo(5 + stride, -2);
      ctx.stroke();

      // Torso / Suit
      ctx.fillStyle = bodyFill;
      ctx.strokeStyle = primary;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.roundRect(-p.w / 2, -p.h + 12, p.w, p.h - 20, 7);
      ctx.fill();
      ctx.stroke();

      // Core Diamond
      ctx.fillStyle = primary;
      ctx.beginPath();
      ctx.moveTo(0, -23);
      ctx.lineTo(4, -18);
      ctx.lineTo(0, -13);
      ctx.lineTo(-4, -18);
      ctx.closePath();
      ctx.fill();

      // Helmet / Head
      ctx.fillStyle = bodyFill;
      ctx.beginPath();
      ctx.roundRect(-12, -p.h, 24, 17, 6);
      ctx.fill();
      ctx.stroke();

      // Glowing Visor facing direction
      ctx.shadowBlur = 8;
      ctx.fillStyle = visorColor;
      const visorX = p.facing >= 0 ? -1 : -9;
      ctx.beginPath();
      ctx.roundRect(visorX, -p.h + 5, 10, 6, 2.5);
      ctx.fill();

      ctx.restore();
    }

    drawParticles(ctx) {
      for (const pt of this.particles) {
        const alpha = clamp(pt.life / pt.maxLife, 0, 1);
        ctx.save();
        ctx.globalAlpha = alpha;
        if (pt.kind === 'ring') {
          ctx.strokeStyle = pt.color;
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, pt.radius, 0, Math.PI * 2);
          ctx.stroke();
        } else {
          ctx.fillStyle = pt.color;
          ctx.shadowColor = pt.color;
          ctx.shadowBlur = 8;
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, pt.size, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }
    }

    drawFloatingTexts(ctx) {
      ctx.save();
      ctx.font = '800 13px "Segoe UI", system-ui, sans-serif';
      ctx.textAlign = 'center';
      for (const ft of this.floatingTexts) {
        ctx.globalAlpha = clamp(ft.life / ft.maxLife, 0, 1);
        ctx.fillStyle = ft.color;
        ctx.fillText(ft.text, ft.x, ft.y);
      }
      ctx.restore();
    }
  }

  // Bootstrap on DOM Ready
  window.addEventListener('DOMContentLoaded', () => {
    window.phasePlatformGame = new PhasePlatformGame();
  });
})();
