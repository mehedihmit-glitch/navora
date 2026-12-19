/**
 * ============================================================================
 * NAVORA - Sovereign Habit & Ritual Architecture
 * Master Application Engine
 * ============================================================================
 */

(function () {
  'use strict';

  // --- STORAGE KEYS ---
  const STORAGE_KEYS = {
    HABITS: 'navora_habits_v2',
    HISTORY: 'navora_history_v2',
    SETTINGS: 'navora_settings_v2',
    BADGES: 'navora_badges_v2',
    FOCUS_SESSIONS: 'navora_focus_sessions_v2'
  };

  // Polyfill for CanvasRenderingContext2D.roundRect
  if (typeof CanvasRenderingContext2D !== 'undefined' && !CanvasRenderingContext2D.prototype.roundRect) {
    CanvasRenderingContext2D.prototype.roundRect = function (x, y, w, h, r) {
      if (typeof r === 'undefined') r = 0;
      const radius = Array.isArray(r) ? r[0] : r;
      this.beginPath();
      this.moveTo(x + radius, y);
      this.lineTo(x + w - radius, y);
      this.quadraticCurveTo(x + w, y, x + w, y + radius);
      this.lineTo(x + w, y + h - radius);
      this.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
      this.lineTo(x + radius, y + h);
      this.quadraticCurveTo(x, y + h, x, y + h - radius);
      this.lineTo(x, y + radius);
      this.quadraticCurveTo(x, y, x + radius, y);
      this.closePath();
      return this;
    };
  }

  // Fallback offline golden sparkle burst
  function triggerGoldenBurst() {
    if (typeof confetti === 'function') {
      confetti({
        particleCount: 45,
        spread: 60,
        origin: { y: 0.7 },
        colors: ['#D6B46A', '#F3E3B6', '#FFFFFF', '#A68337']
      });
      return;
    }
    const canvas = document.getElementById('stardust-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const cx = canvas.width / 2;
    const cy = canvas.height / 2;
    const burstParticles = [];
    for (let i = 0; i < 40; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = Math.random() * 6 + 2;
      burstParticles.push({
        x: cx,
        y: cy,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        alpha: 1,
        color: i % 2 === 0 ? '#D6B46A' : '#F3E3B6'
      });
    }
    function drawBurst() {
      let alive = false;
      burstParticles.forEach(p => {
        if (p.alpha > 0.02) {
          alive = true;
          p.x += p.vx;
          p.y += p.vy;
          p.alpha *= 0.94;
          ctx.globalAlpha = p.alpha;
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.arc(p.x, p.y, 3, 0, Math.PI * 2);
          ctx.fill();
        }
      });
      if (alive) requestAnimationFrame(drawBurst);
    }
    drawBurst();
  }

  // --- AUDIO SYNTHESIS ENGINE (Web Audio API) ---
  class SoundEngine {
    constructor() {
      this.ctx = null;
      this.enabled = true;
    }

    init() {
      if (!this.ctx && (window.AudioContext || window.webkitAudioContext)) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        this.ctx = new AudioCtx();
      }
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume();
      }
    }

    playChime() {
      if (!this.enabled) return;
      try {
        this.init();
        if (!this.ctx) return;

        const now = this.ctx.currentTime;
        // Pentatonic golden harmony: E5, G#5, B5, E6
        const freqs = [659.25, 830.61, 987.77, 1318.51];

        freqs.forEach((freq, idx) => {
          const osc = this.ctx.createOscillator();
          const gain = this.ctx.createGain();

          osc.type = 'sine';
          osc.frequency.setValueAtTime(freq, now + idx * 0.06);

          gain.gain.setValueAtTime(0, now + idx * 0.06);
          gain.gain.linearRampToValueAtTime(0.08, now + idx * 0.06 + 0.02);
          gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.06 + 0.7);

          osc.connect(gain);
          gain.connect(this.ctx.destination);

          osc.start(now + idx * 0.06);
          osc.stop(now + idx * 0.06 + 0.75);
        });
      } catch (err) {
        console.warn('Audio feedback error:', err);
      }
    }

    playAchievement() {
      if (!this.enabled) return;
      try {
        this.init();
        if (!this.ctx) return;
        const now = this.ctx.currentTime;
        const notes = [523.25, 659.25, 783.99, 1046.50, 1318.51];
        notes.forEach((freq, i) => {
          const osc = this.ctx.createOscillator();
          const gain = this.ctx.createGain();
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(freq, now + i * 0.08);
          gain.gain.setValueAtTime(0, now + i * 0.08);
          gain.gain.linearRampToValueAtTime(0.12, now + i * 0.08 + 0.03);
          gain.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.08 + 0.9);
          osc.connect(gain);
          gain.connect(this.ctx.destination);
          osc.start(now + i * 0.08);
          osc.stop(now + i * 0.08 + 0.95);
        });
      } catch (err) {
        console.warn('Achievement sound error:', err);
      }
    }
  }

  // --- AMBIENT STARDUST PARTICLES ---
  function initStardust() {
    const canvas = document.getElementById('stardust-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    window.addEventListener('resize', () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    });

    const particles = [];
    const count = 35;
    for (let i = 0; i < count; i++) {
      particles.push({
        x: Math.random() * width,
        y: Math.random() * height,
        radius: Math.random() * 1.5 + 0.5,
        speedX: (Math.random() - 0.5) * 0.3,
        speedY: (Math.random() - 0.5) * 0.3,
        alpha: Math.random() * 0.6 + 0.2
      });
    }

    function animate() {
      ctx.clearRect(0, 0, width, height);
      ctx.fillStyle = '#D6B46A';

      particles.forEach((p) => {
        p.x += p.speedX;
        p.y += p.speedY;

        if (p.x < 0) p.x = width;
        if (p.x > width) p.x = 0;
        if (p.y < 0) p.y = height;
        if (p.y > height) p.y = 0;

        ctx.globalAlpha = p.alpha;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fill();
      });

      requestAnimationFrame(animate);
    }
    animate();
  }

  // --- MOTIVATIONAL MANTRAS ---
  const MANTRAS = [
    { quote: "We are what we repeatedly do. Excellence, then, is not an act, but a habit.", author: "Aristotle" },
    { quote: "Discipline is choosing between what you want now and what you want most.", author: "Abraham Lincoln" },
    { quote: "First say to yourself what you would be; and then do what you have to do.", author: "Epictetus" },
    { quote: "Small disciplines repeated with consistency every day lead to great achievements.", author: "John C. Maxwell" },
    { quote: "The secret of your future is hidden in your daily routine.", author: "Mike Murdock" },
    { quote: "Sovereignty is not claimed by decree; it is built through unbroken daily rituals.", author: "Marcus Aurelius" }
  ];

  // --- DEFAULT SEED HABITS ---
  const DEFAULT_HABITS = [
    {
      id: 'h_1',
      name: 'Morning Meditation & Breathwork',
      category: 'Mindfulness',
      timeSlot: 'Morning',
      targetType: 'boolean',
      targetValue: 1,
      targetUnit: '',
      cue: 'Immediately upon waking, hydrate with cold water and sit for 15 minutes of stillness.',
      streak: 18,
      bestStreak: 34,
      createdAt: '2026-10-01'
    },
    {
      id: 'h_2',
      name: 'Deep Work Immersion Block',
      category: 'Career',
      timeSlot: 'Morning',
      targetType: 'numeric',
      targetValue: 90,
      targetUnit: 'minutes',
      cue: 'Noise-canceling headphones engaged, smartphone in vault, single priority task.',
      streak: 14,
      bestStreak: 28,
      createdAt: '2026-10-01'
    },
    {
      id: 'h_3',
      name: 'Hydration & Electrolyte Protocol',
      category: 'Fitness',
      timeSlot: 'AllDay',
      targetType: 'numeric',
      targetValue: 3000,
      targetUnit: 'ml',
      cue: 'Carry the sovereign brass flask; sip 500ml upon each ritual transition.',
      streak: 21,
      bestStreak: 45,
      createdAt: '2026-10-01'
    },
    {
      id: 'h_4',
      name: 'High-Intensity Athletic Conditioning',
      category: 'Fitness',
      timeSlot: 'Afternoon',
      targetType: 'numeric',
      targetValue: 45,
      targetUnit: 'minutes',
      cue: '14:30 energy zenith; kettlebell complexes and anaerobic sprint intervals.',
      streak: 12,
      bestStreak: 20,
      createdAt: '2026-10-01'
    },
    {
      id: 'h_5',
      name: 'Stoic Philosophy & Classical Reading',
      category: 'Intellect',
      timeSlot: 'Evening',
      targetType: 'numeric',
      targetValue: 25,
      targetUnit: 'pages',
      cue: 'With evening tea in library; read physical hardcover editions only.',
      streak: 19,
      bestStreak: 30,
      createdAt: '2026-10-01'
    },
    {
      id: 'h_6',
      name: 'Digital Sunset & Sovereign Reflection',
      category: 'Evening',
      timeSlot: 'Evening',
      targetType: 'boolean',
      targetValue: 1,
      targetUnit: '',
      cue: '21:30 screen shutdown; journal 3 daily victories and prepare tomorrow’s order.',
      streak: 16,
      bestStreak: 25,
      createdAt: '2026-10-01'
    }
  ];

  // --- DEFAULT BADGES LIST ---
  const DEFAULT_BADGES = [
    {
      id: 'b_dawn',
      name: 'The Golden Dawn',
      desc: 'Manifest all morning rituals for 7 consecutive days.',
      tier: 'gold',
      icon: 'fa-sun',
      unlocked: true,
      progress: 100,
      unlockedAt: '2026-11-05'
    },
    {
      id: 'b_will',
      name: 'Iron Sovereign',
      desc: 'Achieve an unbroken 30-day streak in any core discipline.',
      tier: 'gold',
      icon: 'fa-shield-halved',
      unlocked: true,
      progress: 100,
      unlockedAt: '2026-11-12'
    },
    {
      id: 'b_centurion',
      name: 'The Centurion',
      desc: 'Log 100 verified ritual manifestations across your lifetime ledger.',
      tier: 'gold',
      icon: 'fa-medal',
      unlocked: true,
      progress: 100,
      unlockedAt: '2026-10-25'
    },
    {
      id: 'b_polymath',
      name: 'Renaissance Polymath',
      desc: 'Simultaneously sustain active habits across all 4 life pillars.',
      tier: 'silver',
      icon: 'fa-brain',
      unlocked: true,
      progress: 100,
      unlockedAt: '2026-10-28'
    },
    {
      id: 'b_apex',
      name: 'Flawless Apex',
      desc: 'Achieve 100% adherence across all scheduled rituals in a single week.',
      tier: 'gold',
      icon: 'fa-crown',
      unlocked: true,
      progress: 100,
      unlockedAt: '2026-11-10'
    },
    {
      id: 'b_serenity',
      name: 'Nightfall Serenity',
      desc: 'Complete evening digital sunset and reflection for 14 consecutive days.',
      tier: 'silver',
      icon: 'fa-moon',
      unlocked: true,
      progress: 100,
      unlockedAt: '2026-11-14'
    },
    {
      id: 'b_spark',
      name: 'The First Spark',
      desc: 'Log your very first ritual in Navora Sovereign Architecture.',
      tier: 'silver',
      icon: 'fa-bolt',
      unlocked: true,
      progress: 100,
      unlockedAt: '2026-10-01'
    },
    {
      id: 'b_titan',
      name: 'Titan of Will',
      desc: 'Maintain a 60-day unbroken master streak across all disciplines.',
      tier: 'obsidian',
      icon: 'fa-fire',
      unlocked: false,
      progress: 60,
      unlockedAt: null
    },
    {
      id: 'b_architect',
      name: 'Ritual Architect',
      desc: 'Design and sustain 10 customized routines in your active matrix.',
      tier: 'silver',
      icon: 'fa-compass-drafting',
      unlocked: false,
      progress: 60,
      unlockedAt: null
    },
    {
      id: 'b_focus',
      name: 'Deep Work Virtuoso',
      desc: 'Log 25 completed Pomodoro focus blocks with zero interruptions.',
      tier: 'gold',
      icon: 'fa-stopwatch',
      unlocked: false,
      progress: 72,
      unlockedAt: null
    },
    {
      id: 'b_ascendant',
      name: 'Sovereign Ascendant',
      desc: 'Attain Level 10 mastery status through sustained quarterly discipline.',
      tier: 'obsidian',
      icon: 'fa-gem',
      unlocked: false,
      progress: 70,
      unlockedAt: null
    },
    {
      id: 'b_eternal',
      name: 'Eternal Momentum',
      desc: 'Track and preserve sovereign rituals for 365 continuous days.',
      tier: 'obsidian',
      icon: 'fa-infinity',
      unlocked: false,
      progress: 32,
      unlockedAt: null
    }
  ];

  function getTodayString() {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }

  function formatDateFriendly(dateStr) {
    const parts = dateStr.split('-');
    const d = new Date(parts[0], parts[1] - 1, parts[2]);
    return d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' });
  }

  function generateSeedHistory() {
    const history = [];
    const today = new Date();

    for (let i = 0; i <= 30; i++) {
      const d = new Date(today);
      d.setDate(d.getDate() - i);
      const dateStr = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

      const isToday = i === 0;
      DEFAULT_HABITS.forEach((h, hIdx) => {
        let completed = true;
        let value = h.targetValue;

        if (i % 7 === 3 && hIdx === 3) completed = false;
        if (i % 5 === 2 && hIdx === 4) completed = false;
        if (isToday && hIdx === 5) completed = false;

        if (completed) {
          history.push({
            id: 'log_' + dateStr + '_' + h.id,
            habitId: h.id,
            habitName: h.name,
            category: h.category,
            date: dateStr,
            time: '08:30:00',
            value: value,
            unit: h.targetUnit,
            notes: 'Executed with focused intentionality'
          });
        }
      });
    }
    return history;
  }

  // --- APPLICATION STATE SINGLETON ---
  window.App = {
    sound: new SoundEngine(),
    habits: [],
    history: [],
    settings: {
      userName: 'Lord Alexander',
      userTitle: 'Archon of Routine — Level 7',
      userMotto: 'Relentless discipline breeds sovereign freedom.',
      weekStart: 'monday',
      resetHour: '4',
      streakProtection: true,
      audioChime: true,
      confetti: true
    },
    badges: [],
    currentView: 'dashboard',
    calendarDate: new Date(),
    timerState: {
      totalSeconds: 25 * 60,
      remaining: 25 * 60,
      isRunning: false,
      intervalId: null,
      mode: 'focus'
    },
    habitFilter: 'all',
    searchQuery: '',
    billingCycle: 'monthly',

    init() {
      this.loadStorage();
      initStardust();
      this.setupEventListeners();
      this.updateDateDisplay();
      this.refreshMantra();
      this.renderCurrentView();
      this.checkBadgesOnStartup();
    },

    loadStorage() {
      const savedHabits = localStorage.getItem(STORAGE_KEYS.HABITS);
      this.habits = savedHabits ? JSON.parse(savedHabits) : JSON.parse(JSON.stringify(DEFAULT_HABITS));

      const savedHistory = localStorage.getItem(STORAGE_KEYS.HISTORY);
      this.history = savedHistory ? JSON.parse(savedHistory) : generateSeedHistory();

      const savedSettings = localStorage.getItem(STORAGE_KEYS.SETTINGS);
      if (savedSettings) {
        this.settings = Object.assign(this.settings, JSON.parse(savedSettings));
      }
      this.sound.enabled = this.settings.audioChime;

      const savedBadges = localStorage.getItem(STORAGE_KEYS.BADGES);
      this.badges = savedBadges ? JSON.parse(savedBadges) : JSON.parse(JSON.stringify(DEFAULT_BADGES));

      this.saveStorage();
      this.updateProfileDisplay();
    },

    saveStorage() {
      localStorage.setItem(STORAGE_KEYS.HABITS, JSON.stringify(this.habits));
      localStorage.setItem(STORAGE_KEYS.HISTORY, JSON.stringify(this.history));
      localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(this.settings));
      localStorage.setItem(STORAGE_KEYS.BADGES, JSON.stringify(this.badges));
    },

    setupEventListeners() {
      let resizeTimer;
      window.addEventListener('resize', () => {
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(() => {
          if (this.currentView === 'statistics') {
            this.renderStatistics();
          }
        }, 150);
      });

      const collapseBtn = document.getElementById('collapseSidebarBtn');
      const sidebar = document.getElementById('sidebar');
      if (collapseBtn && sidebar) {
        collapseBtn.addEventListener('click', () => {
          sidebar.classList.toggle('collapsed');
          const icon = document.getElementById('collapseIcon');
          if (sidebar.classList.contains('collapsed')) {
            icon.className = 'fas fa-chevron-right';
          } else {
            icon.className = 'fas fa-chevron-left';
          }
        });
      }

      const mobileToggle = document.getElementById('mobileMenuToggle');
      if (mobileToggle && sidebar) {
        mobileToggle.addEventListener('click', (e) => {
          e.stopPropagation();
          sidebar.classList.toggle('mobile-open');
        });
        document.addEventListener('click', (e) => {
          if (window.innerWidth <= 992 && !sidebar.contains(e.target) && !mobileToggle.contains(e.target)) {
            sidebar.classList.remove('mobile-open');
          }
        });
      }

      const audioBtn = document.getElementById('audioToggleBtn');
      if (audioBtn) {
        if (!this.settings.audioChime) {
          audioBtn.classList.remove('active');
          document.getElementById('audioIcon').className = 'fas fa-volume-xmark';
        }
      }
    },

    updateDateDisplay() {
      const el = document.getElementById('currentDateDisplay');
      if (!el) return;
      const now = new Date();
      el.textContent = now.toLocaleDateString('en-US', {
        weekday: 'long',
        month: 'short',
        day: 'numeric',
        year: 'numeric'
      });
    },

    updateProfileDisplay() {
      const monogram = document.getElementById('userMonogram');
      const sName = document.getElementById('userSidebarName');
      const sTier = document.getElementById('userSidebarTier');
      const pNameInput = document.getElementById('settingUserName');
      const pTitleInput = document.getElementById('settingUserTitle');
      const pMottoInput = document.getElementById('settingUserMotto');

      if (monogram && this.settings.userName) {
        const parts = this.settings.userName.trim().split(' ');
        const letters = parts.length > 1 ? (parts[0][0] + parts[1][0]) : parts[0].substring(0, 2);
        monogram.textContent = letters.toUpperCase();
      }
      if (sName) sName.textContent = this.settings.userName || 'Lord Alexander';
      if (sTier) sTier.textContent = this.settings.userTitle ? this.settings.userTitle.split('—')[0].trim() : 'Sovereign Tier';

      if (pNameInput) pNameInput.value = this.settings.userName;
      if (pTitleInput) pTitleInput.value = this.settings.userTitle;
      if (pMottoInput) pMottoInput.value = this.settings.userMotto;

      const hCount = document.getElementById('sidebarHabitCount');
      if (hCount) hCount.textContent = this.habits.length;

      const bCount = document.getElementById('sidebarBadgeCount');
      if (bCount) {
        const unlocked = this.badges.filter(b => b.unlocked).length;
        bCount.textContent = `${unlocked}/${this.badges.length}`;
      }
    },

    navigateTo(viewName) {
      this.currentView = viewName;

      const sidebar = document.getElementById('sidebar');
      if (sidebar) sidebar.classList.remove('mobile-open');

      document.querySelectorAll('.sidebar-nav .nav-link').forEach(link => {
        if (link.getAttribute('data-view') === viewName) {
          link.classList.add('active');
        } else {
          link.classList.remove('active');
        }
      });

      document.querySelectorAll('.view-section').forEach(sec => sec.classList.remove('active'));
      const targetSec = document.getElementById(`view-${viewName}`);
      if (targetSec) targetSec.classList.add('active');

      const titleBox = document.getElementById('headerViewTitle');
      const subBox = document.getElementById('headerViewSubtitle');

      const headers = {
        dashboard: { title: '<i class="fas fa-compass" style="color: var(--gold-primary); font-size: 16px;"></i> Executive Dashboard', sub: 'Architecting discipline, mastery, and daily sovereign rituals' },
        habits: { title: '<i class="fas fa-layer-group" style="color: var(--gold-primary); font-size: 16px;"></i> Sovereign Ritual Matrix', sub: 'Orchestrating active behavioral protocols and cue-routines' },
        calendar: { title: '<i class="fas fa-calendar-alt" style="color: var(--gold-primary); font-size: 16px;"></i> Habit Calendar & Heatmap', sub: 'Visualizing cyclical adherence patterns and long-term momentum' },
        statistics: { title: '<i class="fas fa-chart-pie" style="color: var(--gold-primary); font-size: 16px;"></i> Deep Analytics & Consistency', sub: 'Mathematical telemetry of execution, streaks, and temporal efficiency' },
        badges: { title: '<i class="fas fa-award" style="color: var(--gold-primary); font-size: 16px;"></i> Achievement Accolades', sub: 'Prestige honours unlocked through relentless personal sovereignty' },
        history: { title: '<i class="fas fa-clock-rotate-left" style="color: var(--gold-primary); font-size: 16px;"></i> Manifestation Ledger', sub: 'Immutable chronological audit log of all completed rituals' },
        premium: { title: '<i class="fas fa-crown" style="color: var(--gold-primary); font-size: 16px;"></i> Sovereign Membership', sub: 'Unconstrained execution architecture for apex performers' },
        settings: { title: '<i class="fas fa-sliders" style="color: var(--gold-primary); font-size: 16px;"></i> System Settings & Vault', sub: 'Customize sensory feedback, data storage, and behavioral rules' }
      };

      if (headers[viewName]) {
        titleBox.innerHTML = headers[viewName].title;
        subBox.textContent = headers[viewName].sub;
      }

      this.renderCurrentView();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },

    renderCurrentView() {
      switch (this.currentView) {
        case 'dashboard':
          this.renderDashboard();
          break;
        case 'habits':
          this.renderMyHabits();
          break;
        case 'calendar':
          this.renderCalendar();
          this.renderHeatmap();
          break;
        case 'statistics':
          this.renderStatistics();
          break;
        case 'badges':
          this.renderBadges();
          break;
        case 'history':
          this.renderHistory();
          break;
      }
    },

    renderDashboard() {
      const todayStr = getTodayString();
      const todayLogs = this.history.filter(log => log.date === todayStr);
      const completedHabitIds = new Set(todayLogs.map(l => l.habitId));

      const totalHabits = this.habits.length;
      const completedCount = completedHabitIds.size;
      const percent = totalHabits > 0 ? Math.round((completedCount / totalHabits) * 100) : 0;

      const adhRate = document.getElementById('dashAdherenceRate');
      const adhRatio = document.getElementById('dashHabitRatio');
      if (adhRate) adhRate.textContent = `${percent}%`;
      if (adhRatio) adhRatio.textContent = `${completedCount} of ${totalHabits} rituals`;

      const circle = document.getElementById('dashRadialCircle');
      const circleText = document.getElementById('dashRadialPercent');
      const legendDone = document.getElementById('dashLegendDone');
      const legendPending = document.getElementById('dashLegendPending');

      if (circle) {
        const radius = 65;
        const circumference = 2 * Math.PI * radius;
        const offset = circumference - (percent / 100) * circumference;
        circle.style.strokeDasharray = circumference;
        circle.style.strokeDashoffset = offset;
      }
      if (circleText) circleText.textContent = `${percent}%`;
      if (legendDone) legendDone.textContent = completedCount;
      if (legendPending) legendPending.textContent = Math.max(0, totalHabits - completedCount);

      let maxStreak = 0;
      this.habits.forEach(h => {
        if (h.streak > maxStreak) maxStreak = h.streak;
      });
      const headerStreak = document.getElementById('headerStreakCount');
      const dashStreak = document.getElementById('dashCurrentStreak');
      if (headerStreak) headerStreak.textContent = `${maxStreak} Days`;
      if (dashStreak) dashStreak.textContent = maxStreak;

      const totalCompletions = document.getElementById('dashTotalCompletions');
      if (totalCompletions) totalCompletions.textContent = this.history.length;

      this.renderSlotHabits('Morning', 'morningHabitsList', 'morningSlotCount', completedHabitIds);
      this.renderSlotHabits('Afternoon', 'afternoonHabitsList', 'afternoonSlotCount', completedHabitIds);
      this.renderSlotHabits('Evening', 'eveningHabitsList', 'eveningSlotCount', completedHabitIds);
    },

    renderSlotHabits(slotName, listContainerId, countId, completedIds) {
      const container = document.getElementById(listContainerId);
      const countEl = document.getElementById(countId);
      if (!container) return;

      const slotHabits = this.habits.filter(h => {
        if (slotName === 'Morning') return h.timeSlot === 'Morning' || h.timeSlot === 'AllDay';
        return h.timeSlot === slotName;
      });

      if (countEl) countEl.textContent = `${slotHabits.length} Ritual${slotHabits.length === 1 ? '' : 's'}`;

      if (slotHabits.length === 0) {
        container.innerHTML = `<div style="padding: 12px; font-size: 12px; color: var(--text-dim); text-align: center;">No rituals assigned to this temporal slot.</div>`;
        return;
      }

      container.innerHTML = slotHabits.map(h => {
        const isDone = completedIds.has(h.id);
        const todayStr = getTodayString();
        const currentLog = this.history.find(l => l.date === todayStr && l.habitId === h.id);
        const currentVal = currentLog ? currentLog.value : 0;

        return `
          <div class="habit-row-item ${isDone ? 'completed' : ''}" id="row_${h.id}">
            <div class="habit-checkbox" onclick="App.toggleHabitToday('${h.id}')" title="${isDone ? 'Mark Incomplete' : 'Complete Ritual'}">
              <i class="fas fa-check"></i>
            </div>
            
            <div class="habit-details">
              <div class="habit-top-line">
                <span class="habit-name">${this.escapeHTML(h.name)}</span>
                <span class="badge-category ${this.getCategoryBadgeClass(h.category)}">${h.category}</span>
              </div>
              <div class="habit-sub-info">
                <span class="habit-streak-badge"><i class="fas fa-fire"></i> ${h.streak}d streak</span>
                ${h.targetType === 'numeric' ? `<span><i class="fas fa-bullseye"></i> Goal: ${h.targetValue} ${h.targetUnit}</span>` : ''}
              </div>
            </div>

            ${h.targetType === 'numeric' ? `
              <div class="numeric-counter-wrap">
                <button class="counter-btn" onclick="App.adjustNumericLog('${h.id}', -1)" title="Decrement"><i class="fas fa-minus"></i></button>
                <span class="counter-val-display">${currentVal} / ${h.targetValue}</span>
                <button class="counter-btn" onclick="App.adjustNumericLog('${h.id}', 1)" title="Increment"><i class="fas fa-plus"></i></button>
              </div>
            ` : ''}

            <div style="display: flex; gap: 4px;">
              <button class="btn-icon-subtle" onclick="App.openHabitModal('${h.id}')" title="Edit Ritual">
                <i class="fas fa-pen-to-square" style="font-size: 11px;"></i>
              </button>
            </div>
          </div>
        `;
      }).join('');
    },

    toggleHabitToday(habitId) {
      const todayStr = getTodayString();
      const habit = this.habits.find(h => h.id === habitId);
      if (!habit) return;

      const existingIndex = this.history.findIndex(l => l.date === todayStr && l.habitId === habitId);

      if (existingIndex >= 0) {
        this.history.splice(existingIndex, 1);
        habit.streak = Math.max(0, habit.streak - 1);
        this.showToast(`Unchecked "${habit.name}"`);
      } else {
        this.history.unshift({
          id: 'log_' + Date.now(),
          habitId: habit.id,
          habitName: habit.name,
          category: habit.category,
          date: todayStr,
          time: new Date().toLocaleTimeString(),
          value: habit.targetValue,
          unit: habit.targetUnit,
          notes: 'Executed on schedule'
        });

        habit.streak += 1;
        if (habit.streak > habit.bestStreak) {
          habit.bestStreak = habit.streak;
        }

        this.sound.playChime();

        if (this.settings.confetti) {
          triggerGoldenBurst();
        }

        this.showToast(`Manifested: "${habit.name}" (Streak: ${habit.streak}d)`, 'success');
        this.checkBadgesOnAction();
      }

      this.saveStorage();
      this.renderCurrentView();
    },

    adjustNumericLog(habitId, delta) {
      const todayStr = getTodayString();
      const habit = this.habits.find(h => h.id === habitId);
      if (!habit) return;

      let log = this.history.find(l => l.date === todayStr && l.habitId === habitId);

      if (!log) {
        if (delta <= 0) return;
        const step = habit.targetValue > 100 ? 250 : (habit.targetValue > 10 ? 5 : 1);
        this.history.unshift({
          id: 'log_' + Date.now(),
          habitId: habit.id,
          habitName: habit.name,
          category: habit.category,
          date: todayStr,
          time: new Date().toLocaleTimeString(),
          value: step,
          unit: habit.targetUnit,
          notes: 'Step logged'
        });
        habit.streak += 1;
        this.sound.playChime();
      } else {
        const step = habit.targetValue > 100 ? 250 : (habit.targetValue > 10 ? 5 : 1);
        log.value = Math.max(0, (log.value || 0) + (delta * step));
        if (log.value >= habit.targetValue) {
          this.sound.playChime();
        }
      }

      this.saveStorage();
      this.renderCurrentView();
    },

    markAllToday() {
      const todayStr = getTodayString();
      let newlyCompleted = 0;

      this.habits.forEach(h => {
        const exists = this.history.some(l => l.date === todayStr && l.habitId === h.id);
        if (!exists) {
          this.history.unshift({
            id: 'log_' + Date.now() + '_' + h.id,
            habitId: h.id,
            habitName: h.name,
            category: h.category,
            date: todayStr,
            time: new Date().toLocaleTimeString(),
            value: h.targetValue,
            unit: h.targetUnit,
            notes: 'Batch manifested'
          });
          h.streak += 1;
          if (h.streak > h.bestStreak) h.bestStreak = h.streak;
          newlyCompleted++;
        }
      });

      if (newlyCompleted > 0) {
        this.sound.playAchievement();
        if (this.settings.confetti) {
          triggerGoldenBurst();
        }
        this.showToast(`All ${this.habits.length} rituals manifested for today!`, 'success');
        this.checkBadgesOnAction();
      } else {
        this.showToast('All rituals were already completed today!');
      }

      this.saveStorage();
      this.renderCurrentView();
    },

    refreshMantra() {
      const textEl = document.getElementById('mantraText');
      const authEl = document.getElementById('mantraAuthor');
      if (!textEl || !authEl) return;
      const idx = Math.floor(Math.random() * MANTRAS.length);
      textEl.textContent = `"${MANTRAS[idx].quote}"`;
      authEl.textContent = `— ${MANTRAS[idx].author}`;
    },

    generateNewInsight() {
      const insights = [
        "Your evening reading habit correlates with a 24% higher morning meditation focus score. Keep both aligned.",
        "Mid-day hydration has stabilized. You are currently averaging 3.2L daily, exceeding your baseline target.",
        "Deep Work blocks scheduled before 11:00 AM boast a 96% completion rate versus 64% in late afternoons.",
        "Consolidating athletic conditioning immediately prior to your digital sunset promotes enhanced delta sleep recovery."
      ];
      const insightEl = document.getElementById('coachInsightText');
      if (insightEl) {
        const rand = insights[Math.floor(Math.random() * insights.length)];
        insightEl.textContent = `"${rand}"`;
      }
    },

    toggleTimer() {
      if (this.timerState.isRunning) {
        this.pauseTimer();
      } else {
        this.startTimer();
      }
    },

    startTimer() {
      this.timerState.isRunning = true;
      const btn = document.getElementById('timerStartBtn');
      if (btn) {
        btn.innerHTML = '<i class="fas fa-pause"></i> Pause Focus';
        btn.style.background = 'rgba(239, 68, 68, 0.2)';
        btn.style.color = '#F87171';
        btn.style.border = '1px solid #EF4444';
      }

      this.timerState.intervalId = setInterval(() => {
        if (this.timerState.remaining > 0) {
          this.timerState.remaining--;
          this.updateTimerDisplay();
        } else {
          this.completeTimerSession();
        }
      }, 1000);
    },

    pauseTimer() {
      this.timerState.isRunning = false;
      clearInterval(this.timerState.intervalId);
      const btn = document.getElementById('timerStartBtn');
      if (btn) {
        btn.innerHTML = '<i class="fas fa-play"></i> Resume Focus';
        btn.style.background = 'var(--gold-gradient)';
        btn.style.color = '#071A33';
        btn.style.border = 'none';
      }
    },

    resetTimer() {
      this.pauseTimer();
      this.timerState.remaining = this.timerState.totalSeconds;
      this.updateTimerDisplay();
      const btn = document.getElementById('timerStartBtn');
      if (btn) {
        btn.innerHTML = '<i class="fas fa-play"></i> Begin Focus';
      }
    },

    switchTimerMode() {
      this.pauseTimer();
      const modeBtn = document.getElementById('timerModeBtn');
      if (this.timerState.mode === 'focus') {
        this.timerState.mode = 'break';
        this.timerState.totalSeconds = 5 * 60;
        this.timerState.remaining = 5 * 60;
        if (modeBtn) modeBtn.textContent = '5m Break';
        this.showToast('Switched to 5-minute Sovereign Pause');
      } else {
        this.timerState.mode = 'focus';
        this.timerState.totalSeconds = 25 * 60;
        this.timerState.remaining = 25 * 60;
        if (modeBtn) modeBtn.textContent = '25m Focus';
        this.showToast('Switched to 25-minute Deep Focus block');
      }
      this.updateTimerDisplay();
    },

    updateTimerDisplay() {
      const el = document.getElementById('pomodoroDisplay');
      if (!el) return;
      const mins = Math.floor(this.timerState.remaining / 60);
      const secs = this.timerState.remaining % 60;
      el.textContent = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
    },

    completeTimerSession() {
      this.resetTimer();
      this.sound.playAchievement();
      if (this.settings.confetti) {
        triggerGoldenBurst();
      }
      this.showToast('Focus session complete! Take a sovereign pause.', 'success');
      this.checkBadgesOnAction();
    },

    filterHabits(cat, btnEl) {
      this.habitFilter = cat;
      document.querySelectorAll('#habitsFilterRow .filter-pill').forEach(b => b.classList.remove('active'));
      if (btnEl) btnEl.classList.add('active');
      this.renderMyHabits();
    },

    searchHabits(val) {
      this.searchQuery = (val || '').toLowerCase().trim();
      this.renderMyHabits();
    },

    renderMyHabits() {
      const container = document.getElementById('habitsCardsContainer');
      if (!container) return;

      let list = this.habits;

      if (this.habitFilter !== 'all') {
        list = list.filter(h => h.category.toLowerCase() === this.habitFilter.toLowerCase() || h.timeSlot.toLowerCase() === this.habitFilter.toLowerCase());
      }

      if (this.searchQuery) {
        list = list.filter(h => h.name.toLowerCase().includes(this.searchQuery) || (h.cue && h.cue.toLowerCase().includes(this.searchQuery)));
      }

      if (list.length === 0) {
        container.innerHTML = `
          <div style="grid-column: 1 / -1; text-align: center; padding: 48px 20px; background: var(--bg-card); border-radius: var(--card-radius); border: var(--glass-border);">
            <i class="fas fa-compass-drafting" style="font-size: 32px; color: var(--gold-primary); margin-bottom: 14px;"></i>
            <h3 style="font-family: var(--font-display); font-size: 18px; color: #FFFFFF; margin-bottom: 6px;">No Rituals Found</h3>
            <p style="font-size: 13px; color: var(--text-soft-gray); margin-bottom: 20px;">Adjust your filter criteria or establish a brand new routine.</p>
            <button class="btn-gold" onclick="App.openHabitModal()"><i class="fas fa-plus"></i> Establish Ritual</button>
          </div>
        `;
        return;
      }

      const today = new Date();
      const last7Days = [];
      for (let i = 6; i >= 0; i--) {
        const d = new Date(today);
        d.setDate(d.getDate() - i);
        last7Days.push({
          dateStr: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`,
          dayLetter: d.toLocaleDateString('en-US', { weekday: 'narrow' })
        });
      }

      container.innerHTML = list.map(h => {
        const dotsHtml = last7Days.map(item => {
          const isDone = this.history.some(l => l.date === item.dateStr && l.habitId === h.id);
          return `<div class="history-dot ${isDone ? 'done' : ''}" title="${item.dateStr}: ${isDone ? 'Manifested' : 'Pending'}">${item.dayLetter}</div>`;
        }).join('');

        return `
          <div class="habit-card" id="card_${h.id}">
            <div>
              <div class="habit-card-header">
                <div class="habit-card-icon">
                  <i class="${this.getCategoryIcon(h.category)}"></i>
                </div>
                <span class="badge-category ${this.getCategoryBadgeClass(h.category)}">${h.category}</span>
              </div>

              <div class="habit-card-body">
                <h4>${this.escapeHTML(h.name)}</h4>
                <div class="habit-cue-text">
                  <i class="fas fa-quote-left" style="font-size: 10px; color: var(--gold-primary); margin-right: 4px;"></i>
                  ${this.escapeHTML(h.cue || 'Daily execution with sovereign focus.')}
                </div>

                <div style="font-size: 11px; color: var(--text-soft-gray); margin-bottom: 6px; display: flex; justify-content: space-between;">
                  <span>Last 7 Days Record:</span>
                  <span style="color: var(--gold-light);">${h.timeSlot}</span>
                </div>
                <div class="habit-history-dots">
                  ${dotsHtml}
                </div>
              </div>
            </div>

            <div class="habit-card-footer">
              <div class="streak-counter-pill">
                <i class="fas fa-fire"></i>
                <span>${h.streak}d streak (Best: ${h.bestStreak}d)</span>
              </div>

              <div class="habit-card-actions">
                <button class="btn-icon-subtle" onclick="App.toggleHabitToday('${h.id}')" title="Toggle Today Status">
                  <i class="fas fa-check" style="font-size: 11px; color: var(--gold-light);"></i>
                </button>
                <button class="btn-icon-subtle" onclick="App.openHabitModal('${h.id}')" title="Edit Ritual">
                  <i class="fas fa-pen" style="font-size: 11px;"></i>
                </button>
                <button class="btn-icon-subtle" onclick="App.deleteHabit('${h.id}')" title="Archive / Delete">
                  <i class="fas fa-trash-can" style="font-size: 11px; color: #F87171;"></i>
                </button>
              </div>
            </div>
          </div>
        `;
      }).join('');
    },

    getCategoryIcon(cat) {
      switch (cat) {
        case 'Mindfulness': return 'fas fa-brain';
        case 'Fitness': return 'fas fa-dumbbell';
        case 'Intellect': return 'fas fa-book-open';
        case 'Career': return 'fas fa-briefcase';
        case 'Evening': return 'fas fa-moon';
        default: return 'fas fa-gem';
      }
    },

    getCategoryBadgeClass(cat) {
      switch (cat) {
        case 'Mindfulness': return 'badge-mind';
        case 'Fitness': return 'badge-vitality';
        case 'Intellect': return 'badge-intellect';
        case 'Career': return 'badge-mastery';
        case 'Evening': return 'badge-evening';
        default: return 'badge-mastery';
      }
    },

    openHabitModal(habitId = null) {
      const modal = document.getElementById('habitModal');
      const title = document.getElementById('habitModalTitle');
      const idInput = document.getElementById('editHabitId');
      const nameInput = document.getElementById('habitNameInput');
      const catInput = document.getElementById('habitCategoryInput');
      const slotInput = document.getElementById('habitTimeSlotInput');
      const typeInput = document.getElementById('habitTargetTypeInput');
      const valInput = document.getElementById('habitTargetValueInput');
      const unitInput = document.getElementById('habitTargetUnitInput');
      const cueInput = document.getElementById('habitCueInput');

      if (!modal) return;

      if (habitId) {
        const h = this.habits.find(item => item.id === habitId);
        if (h) {
          title.innerHTML = '<i class="fas fa-pen-to-square" style="color: var(--gold-primary);"></i> Edit Sovereign Ritual';
          idInput.value = h.id;
          nameInput.value = h.name;
          catInput.value = h.category;
          slotInput.value = h.timeSlot;
          typeInput.value = h.targetType || 'boolean';
          valInput.value = h.targetValue || 1;
          unitInput.value = h.targetUnit || '';
          cueInput.value = h.cue || '';
          this.toggleNumericTargetField(typeInput.value);
        }
      } else {
        title.innerHTML = '<i class="fas fa-plus" style="color: var(--gold-primary);"></i> Establish New Ritual';
        idInput.value = '';
        nameInput.value = '';
        catInput.value = 'Mindfulness';
        slotInput.value = 'Morning';
        typeInput.value = 'boolean';
        valInput.value = '1';
        unitInput.value = '';
        cueInput.value = '';
        this.toggleNumericTargetField('boolean');
      }

      modal.classList.add('active');
    },

    closeHabitModal() {
      const modal = document.getElementById('habitModal');
      if (modal) modal.classList.remove('active');
    },

    toggleNumericTargetField(type) {
      const group = document.getElementById('numericTargetFieldGroup');
      if (group) {
        group.style.display = type === 'numeric' ? 'block' : 'none';
      }
    },

    saveHabit(e) {
      e.preventDefault();
      const id = document.getElementById('editHabitId').value;
      const name = document.getElementById('habitNameInput').value.trim();
      const category = document.getElementById('habitCategoryInput').value;
      const timeSlot = document.getElementById('habitTimeSlotInput').value;
      const targetType = document.getElementById('habitTargetTypeInput').value;
      const targetValue = parseFloat(document.getElementById('habitTargetValueInput').value) || 1;
      const targetUnit = document.getElementById('habitTargetUnitInput').value.trim();
      const cue = document.getElementById('habitCueInput').value.trim();

      if (!name) return;

      if (id) {
        const habit = this.habits.find(h => h.id === id);
        if (habit) {
          habit.name = name;
          habit.category = category;
          habit.timeSlot = timeSlot;
          habit.targetType = targetType;
          habit.targetValue = targetValue;
          habit.targetUnit = targetUnit;
          habit.cue = cue;
          this.showToast(`Updated ritual: "${name}"`);
        }
      } else {
        const newHabit = {
          id: 'h_' + Date.now(),
          name,
          category,
          timeSlot,
          targetType,
          targetValue,
          targetUnit,
          cue,
          streak: 0,
          bestStreak: 0,
          createdAt: getTodayString()
        };
        this.habits.push(newHabit);
        this.sound.playChime();
        this.showToast(`Established ritual: "${name}"`, 'success');
        this.checkBadgesOnAction();
      }

      this.saveStorage();
      this.closeHabitModal();
      this.updateProfileDisplay();
      this.renderCurrentView();
    },

    deleteHabit(habitId) {
      const habit = this.habits.find(h => h.id === habitId);
      if (!habit) return;
      if (confirm(`Archive and remove ritual "${habit.name}" from your active matrix?`)) {
        this.habits = this.habits.filter(h => h.id !== habitId);
        this.saveStorage();
        this.updateProfileDisplay();
        this.showToast(`Removed ritual "${habit.name}"`);
        this.renderCurrentView();
      }
    },

    changeCalendarMonth(offset) {
      this.calendarDate.setMonth(this.calendarDate.getMonth() + offset);
      this.renderCalendar();
    },

    resetCalendarToToday() {
      this.calendarDate = new Date();
      this.renderCalendar();
    },

    renderCalendar() {
      const titleEl = document.getElementById('calendarMonthTitle');
      const matrixEl = document.getElementById('calendarDaysMatrix');
      const filterSelect = document.getElementById('calendarHabitFilter');
      if (!matrixEl) return;

      if (filterSelect && filterSelect.options.length <= 1) {
        filterSelect.innerHTML = `<option value="all">Overall Adherence (All Rituals)</option>` +
          this.habits.map(h => `<option value="${h.id}">${this.escapeHTML(h.name)}</option>`).join('');
      }

      const activeHabitId = filterSelect ? filterSelect.value : 'all';

      const year = this.calendarDate.getFullYear();
      const month = this.calendarDate.getMonth();

      if (titleEl) {
        const monthNames = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
        titleEl.textContent = `${monthNames[month]} ${year}`;
      }

      const firstDay = new Date(year, month, 1).getDay();
      const daysInMonth = new Date(year, month + 1, 0).getDate();
      const daysInPrevMonth = new Date(year, month, 0).getDate();

      const todayStr = getTodayString();
      let cellsHtml = '';

      for (let i = firstDay - 1; i >= 0; i--) {
        const pDay = daysInPrevMonth - i;
        cellsHtml += `
          <div class="day-cell inactive-month">
            <div class="day-cell-header">
              <span class="day-number">${pDay}</span>
            </div>
          </div>
        `;
      }

      for (let d = 1; d <= daysInMonth; d++) {
        const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
        const isToday = dateStr === todayStr;

        let percent = 0;
        let badgeClass = 'zero';
        let markers = '';

        if (activeHabitId === 'all') {
          const total = this.habits.length;
          const done = this.history.filter(l => l.date === dateStr).length;
          percent = total > 0 ? Math.round((done / total) * 100) : 0;
          if (percent === 100) badgeClass = 'full';
          else if (percent > 0) badgeClass = 'partial';

          markers = this.habits.slice(0, 5).map(h => {
            const isHabDone = this.history.some(l => l.date === dateStr && l.habitId === h.id);
            return `<span class="marker-pill ${isHabDone ? 'done' : ''}"></span>`;
          }).join('');
        } else {
          const isDone = this.history.some(l => l.date === dateStr && l.habitId === activeHabitId);
          percent = isDone ? 100 : 0;
          badgeClass = isDone ? 'full' : 'zero';
          markers = `<span class="marker-pill ${isDone ? 'done' : ''}" style="width: 10px; height: 10px;"></span>`;
        }

        cellsHtml += `
          <div class="day-cell ${isToday ? 'is-today' : ''}" onclick="App.openDayInspector('${dateStr}')" title="Inspect ${dateStr}">
            <div class="day-cell-header">
              <span class="day-number">${d}</span>
              ${percent > 0 ? `<span class="day-adherence-badge ${badgeClass}">${percent}%</span>` : ''}
            </div>
            <div class="day-completion-markers">
              ${markers}
            </div>
          </div>
        `;
      }

      const totalCells = firstDay + daysInMonth;
      const nextPadding = totalCells <= 35 ? (35 - totalCells) : (42 - totalCells);
      for (let n = 1; n <= nextPadding; n++) {
        cellsHtml += `
          <div class="day-cell inactive-month">
            <div class="day-cell-header">
              <span class="day-number">${n}</span>
            </div>
          </div>
        `;
      }

      matrixEl.innerHTML = cellsHtml;
    },

    renderHeatmap() {
      const container = document.getElementById('heatmapMatrix');
      if (!container) return;

      const totalDays = 91;
      const today = new Date();
      let html = '';

      for (let i = totalDays - 1; i >= 0; i--) {
        const d = new Date(today);
        d.setDate(d.getDate() - i);
        const dateStr = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

        const done = this.history.filter(l => l.date === dateStr).length;
        const total = this.habits.length;
        const pct = total > 0 ? done / total : 0;

        let level = 0;
        if (pct >= 0.9) level = 4;
        else if (pct >= 0.6) level = 3;
        else if (pct >= 0.3) level = 2;
        else if (pct > 0) level = 1;

        html += `<div class="heat-cell level-${level}" onclick="App.openDayInspector('${dateStr}')" title="${dateStr}: ${Math.round(pct * 100)}% adherence (${done}/${total})"></div>`;
      }

      container.innerHTML = html;
    },

    openDayInspector(dateStr) {
      const modal = document.getElementById('dayInspectorModal');
      const title = document.getElementById('dayInspectorTitle');
      const subtitle = document.getElementById('dayInspectorSubtitle');
      const list = document.getElementById('dayInspectorHabitsList');
      if (!modal) return;

      title.innerHTML = `<i class="fas fa-calendar-day" style="color: var(--gold-primary);"></i> Ledger: ${formatDateFriendly(dateStr)}`;
      subtitle.textContent = `Ritual manifestations logged on ${dateStr}:`;

      list.innerHTML = this.habits.map(h => {
        const isDone = this.history.some(l => l.date === dateStr && l.habitId === h.id);
        return `
          <div style="background: rgba(14, 44, 82, 0.55); border: 1px solid rgba(255, 255, 255, 0.08); border-radius: var(--card-radius-sm); padding: 12px 16px; display: flex; align-items: center; justify-content: space-between;">
            <div>
              <div style="font-weight: 600; font-size: 13.5px; color: #FFFFFF;">${this.escapeHTML(h.name)}</div>
              <div style="font-size: 11.5px; color: var(--text-soft-gray);">${h.category} • ${h.timeSlot}</div>
            </div>
            <div>
              <button class="${isDone ? 'btn-gold' : 'btn-outline'}" style="font-size: 11.5px; padding: 6px 12px;" onclick="App.togglePastDayHabit('${dateStr}', '${h.id}')">
                <i class="fas ${isDone ? 'fa-check' : 'fa-plus'}"></i> ${isDone ? 'Completed' : 'Mark Done'}
              </button>
            </div>
          </div>
        `;
      }).join('');

      modal.classList.add('active');
    },

    closeDayInspector() {
      const modal = document.getElementById('dayInspectorModal');
      if (modal) modal.classList.remove('active');
    },

    togglePastDayHabit(dateStr, habitId) {
      const habit = this.habits.find(h => h.id === habitId);
      if (!habit) return;

      const idx = this.history.findIndex(l => l.date === dateStr && l.habitId === habitId);
      if (idx >= 0) {
        this.history.splice(idx, 1);
        this.showToast(`Removed entry for ${dateStr}`);
      } else {
        this.history.unshift({
          id: 'log_' + Date.now(),
          habitId: habit.id,
          habitName: habit.name,
          category: habit.category,
          date: dateStr,
          time: '12:00:00',
          value: habit.targetValue,
          unit: habit.targetUnit,
          notes: 'Retroactive log recorded'
        });
        this.sound.playChime();
        this.showToast(`Recorded "${habit.name}" for ${dateStr}`, 'success');
      }

      this.saveStorage();
      this.openDayInspector(dateStr);
      this.renderCurrentView();
    },

    renderStatistics() {
      this.renderTrendChart();
      this.renderCategoryChart();
      this.renderWeekdayChart();
      this.renderTemporalChart();
      this.renderStatsTable();
    },

    renderTrendChart() {
      const canvas = document.getElementById('trendChartCanvas');
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      const rect = canvas.getBoundingClientRect();
      const dpr = window.devicePixelRatio || 1;
      canvas.width = rect.width * dpr;
      canvas.height = rect.height * dpr;
      ctx.scale(dpr, dpr);

      const w = rect.width;
      const h = rect.height;
      ctx.clearRect(0, 0, w, h);

      const daysCount = 30;
      const data = [];
      const today = new Date();
      for (let i = daysCount - 1; i >= 0; i--) {
        const d = new Date(today);
        d.setDate(d.getDate() - i);
        const dateStr = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
        const done = this.history.filter(l => l.date === dateStr).length;
        const total = this.habits.length;
        const pct = total > 0 ? (done / total) * 100 : 0;
        data.push(pct);
      }

      const paddingLeft = 35;
      const paddingBottom = 25;
      const paddingTop = 20;
      const paddingRight = 15;
      const chartW = w - paddingLeft - paddingRight;
      const chartH = h - paddingTop - paddingBottom;

      ctx.strokeStyle = 'rgba(255, 255, 255, 0.06)';
      ctx.lineWidth = 1;
      ctx.font = '10px JetBrains Mono';
      ctx.fillStyle = '#64748B';

      [0, 25, 50, 75, 100].forEach(val => {
        const y = paddingTop + chartH - (val / 100) * chartH;
        ctx.beginPath();
        ctx.moveTo(paddingLeft, y);
        ctx.lineTo(w - paddingRight, y);
        ctx.stroke();
        ctx.fillText(`${val}%`, 5, y + 3);
      });

      if (data.length < 2) return;

      const points = data.map((val, idx) => {
        const x = paddingLeft + (idx / (data.length - 1)) * chartW;
        const y = paddingTop + chartH - (val / 100) * chartH;
        return { x, y };
      });

      const gradient = ctx.createLinearGradient(0, paddingTop, 0, h - paddingBottom);
      gradient.addColorStop(0, 'rgba(214, 180, 106, 0.35)');
      gradient.addColorStop(1, 'rgba(214, 180, 106, 0.0)');

      ctx.beginPath();
      ctx.moveTo(points[0].x, h - paddingBottom);
      ctx.lineTo(points[0].x, points[0].y);
      for (let i = 1; i < points.length; i++) {
        ctx.lineTo(points[i].x, points[i].y);
      }
      ctx.lineTo(points[points.length - 1].x, h - paddingBottom);
      ctx.closePath();
      ctx.fillStyle = gradient;
      ctx.fill();

      ctx.strokeStyle = '#D6B46A';
      ctx.lineWidth = 2.5;
      ctx.shadowColor = 'rgba(214, 180, 106, 0.5)';
      ctx.shadowBlur = 8;
      ctx.beginPath();
      ctx.moveTo(points[0].x, points[0].y);
      for (let i = 1; i < points.length; i++) {
        ctx.lineTo(points[i].x, points[i].y);
      }
      ctx.stroke();
      ctx.shadowBlur = 0;
    },

    renderCategoryChart() {
      const canvas = document.getElementById('categoryChartCanvas');
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      const rect = canvas.getBoundingClientRect();
      const dpr = window.devicePixelRatio || 1;
      canvas.width = rect.width * dpr;
      canvas.height = rect.height * dpr;
      ctx.scale(dpr, dpr);

      const w = rect.width;
      const h = rect.height;
      ctx.clearRect(0, 0, w, h);

      const categories = ['Mindfulness', 'Fitness', 'Intellect', 'Career', 'Evening'];
      const counts = {};
      categories.forEach(c => (counts[c] = 0));
      this.habits.forEach(h => {
        if (counts[h.category] !== undefined) counts[h.category]++;
        else counts['Mindfulness']++;
      });

      const colors = {
        Mindfulness: '#C084FC',
        Fitness: '#34D399',
        Intellect: '#38BDF8',
        Career: '#D6B46A',
        Evening: '#818CF8'
      };

      const total = Object.values(counts).reduce((a, b) => a + b, 0) || 1;
      const centerX = w * 0.35;
      const centerY = h * 0.5;
      const outerRadius = Math.min(centerX, centerY) - 15;
      const innerRadius = outerRadius * 0.65;

      let startAngle = -Math.PI / 2;

      categories.forEach(cat => {
        const sliceAngle = (counts[cat] / total) * 2 * Math.PI;
        if (sliceAngle > 0) {
          ctx.beginPath();
          ctx.arc(centerX, centerY, outerRadius, startAngle, startAngle + sliceAngle);
          ctx.arc(centerX, centerY, innerRadius, startAngle + sliceAngle, startAngle, true);
          ctx.closePath();
          ctx.fillStyle = colors[cat];
          ctx.fill();
          startAngle += sliceAngle;
        }
      });

      ctx.font = '700 16px Outfit';
      ctx.fillStyle = '#FFFFFF';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(`${this.habits.length}`, centerX, centerY - 8);
      ctx.font = '10px Outfit';
      ctx.fillStyle = '#94A3B8';
      ctx.fillText('RITUALS', centerX, centerY + 10);

      let legendY = 30;
      ctx.textAlign = 'left';
      categories.forEach(cat => {
        ctx.fillStyle = colors[cat];
        ctx.fillRect(w * 0.65, legendY, 10, 10);
        ctx.font = '12px Outfit';
        ctx.fillStyle = '#FFFFFF';
        ctx.fillText(`${cat} (${counts[cat]})`, w * 0.65 + 16, legendY + 9);
        legendY += 24;
      });
    },

    renderWeekdayChart() {
      const canvas = document.getElementById('weekdayChartCanvas');
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      const rect = canvas.getBoundingClientRect();
      const dpr = window.devicePixelRatio || 1;
      canvas.width = rect.width * dpr;
      canvas.height = rect.height * dpr;
      ctx.scale(dpr, dpr);

      const w = rect.width;
      const h = rect.height;
      ctx.clearRect(0, 0, w, h);

      const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
      const counts = [0, 0, 0, 0, 0, 0, 0];

      this.history.forEach(l => {
        const parts = l.date.split('-');
        const d = new Date(parts[0], parts[1] - 1, parts[2]);
        const dayIdx = (d.getDay() + 6) % 7;
        counts[dayIdx]++;
      });

      const max = Math.max(...counts, 10);
      const paddingLeft = 35;
      const paddingBottom = 30;
      const paddingTop = 20;
      const paddingRight = 15;
      const chartW = w - paddingLeft - paddingRight;
      const chartH = h - paddingTop - paddingBottom;
      const barWidth = chartW / 7 - 12;

      days.forEach((day, idx) => {
        const x = paddingLeft + idx * (chartW / 7) + 6;
        const barH = (counts[idx] / max) * chartH;
        const y = paddingTop + chartH - barH;

        ctx.fillStyle = 'rgba(255, 255, 255, 0.05)';
        ctx.fillRect(x, paddingTop, barWidth, chartH);

        const barGradient = ctx.createLinearGradient(0, y, 0, y + barH);
        barGradient.addColorStop(0, '#F3E3B6');
        barGradient.addColorStop(1, '#D6B46A');
        ctx.fillStyle = barGradient;
        ctx.beginPath();
        ctx.roundRect(x, y, barWidth, barH, [4, 4, 0, 0]);
        ctx.fill();

        ctx.font = '11px Outfit';
        ctx.fillStyle = '#94A3B8';
        ctx.textAlign = 'center';
        ctx.fillText(day, x + barWidth / 2, h - 10);

        ctx.font = '10px JetBrains Mono';
        ctx.fillStyle = '#D6B46A';
        ctx.fillText(`${counts[idx]}`, x + barWidth / 2, y - 5);
      });
    },

    renderTemporalChart() {
      const canvas = document.getElementById('temporalChartCanvas');
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      const rect = canvas.getBoundingClientRect();
      const dpr = window.devicePixelRatio || 1;
      canvas.width = rect.width * dpr;
      canvas.height = rect.height * dpr;
      ctx.scale(dpr, dpr);

      const w = rect.width;
      const h = rect.height;
      ctx.clearRect(0, 0, w, h);

      const slots = [
        { label: 'Morning Prime', count: 0, color: '#FBBF24' },
        { label: 'Afternoon Momentum', count: 0, color: '#38BDF8' },
        { label: 'Evening Reflection', count: 0, color: '#C084FC' }
      ];

      this.history.forEach(l => {
        const h = this.habits.find(item => item.id === l.habitId);
        if (h) {
          if (h.timeSlot === 'Morning' || h.timeSlot === 'AllDay') slots[0].count++;
          else if (h.timeSlot === 'Afternoon') slots[1].count++;
          else if (h.timeSlot === 'Evening') slots[2].count++;
        }
      });

      const max = Math.max(...slots.map(s => s.count), 10);
      const startY = 40;
      const barH = 22;
      const gap = 38;

      slots.forEach((s, idx) => {
        const y = startY + idx * gap;
        const barW = (s.count / max) * (w - 180);

        ctx.font = '600 12px Outfit';
        ctx.fillStyle = '#FFFFFF';
        ctx.textAlign = 'left';
        ctx.fillText(s.label, 20, y + 15);

        ctx.fillStyle = 'rgba(255, 255, 255, 0.06)';
        ctx.beginPath();
        ctx.roundRect(140, y, w - 180, barH, 6);
        ctx.fill();

        ctx.fillStyle = s.color;
        ctx.beginPath();
        ctx.roundRect(140, y, Math.max(10, barW), barH, 6);
        ctx.fill();

        ctx.font = '11px JetBrains Mono';
        ctx.fillStyle = '#FFFFFF';
        ctx.textAlign = 'right';
        ctx.fillText(`${s.count} logs`, w - 20, y + 15);
      });
    },

    renderStatsTable() {
      const container = document.getElementById('statsHabitTableContainer');
      if (!container) return;

      const rows = this.habits.map(h => {
        const count = this.history.filter(l => l.habitId === h.id).length;
        const rate = Math.min(100, Math.round((count / 30) * 100));
        return `
          <div style="display: flex; align-items: center; justify-content: space-between; padding: 14px 18px; border-bottom: 1px solid rgba(255, 255, 255, 0.06); gap: 16px; flex-wrap: wrap;">
            <div style="flex: 1; min-width: 220px;">
              <strong style="color: #FFFFFF; font-size: 14px;">${this.escapeHTML(h.name)}</strong>
              <div style="font-size: 11.5px; color: var(--text-soft-gray);">${h.category} • Current Streak: ${h.streak}d (Best: ${h.bestStreak}d)</div>
            </div>
            <div style="width: 140px; margin-right: 16px;">
              <div style="display: flex; justify-content: space-between; font-size: 11px; margin-bottom: 4px;">
                <span style="color: var(--text-soft-gray);">30d Rate</span>
                <span style="color: var(--gold-light); font-weight: 700;">${rate}%</span>
              </div>
              <div style="width: 100%; height: 5px; background: rgba(255, 255, 255, 0.1); border-radius: 4px; overflow: hidden;">
                <div style="width: ${rate}%; height: 100%; background: var(--gold-gradient);"></div>
              </div>
            </div>
            <div style="font-family: var(--font-mono); font-size: 13px; color: var(--text-white); min-width: 70px; text-align: right;">
              ${count} logs
            </div>
          </div>
        `;
      }).join('');

      container.innerHTML = rows;
    },

    filterBadges(filterType, btnEl) {
      document.querySelectorAll('.badges-tier-filter .filter-pill').forEach(b => b.classList.remove('active'));
      if (btnEl) btnEl.classList.add('active');

      const cards = document.querySelectorAll('.badge-card');
      cards.forEach(c => {
        const isUnlocked = c.classList.contains('unlocked');
        if (filterType === 'all') c.style.display = 'flex';
        else if (filterType === 'unlocked') c.style.display = isUnlocked ? 'flex' : 'none';
        else if (filterType === 'locked') c.style.display = !isUnlocked ? 'flex' : 'none';
      });
    },

    renderBadges() {
      const container = document.getElementById('badgesGridContainer');
      if (!container) return;

      container.innerHTML = this.badges.map(b => {
        return `
          <div class="badge-card ${b.unlocked ? 'unlocked' : 'locked'}">
            <div class="badge-icon-shield ${b.tier}">
              <i class="fas ${b.icon}"></i>
            </div>
            <div class="badge-card-name">${this.escapeHTML(b.name)}</div>
            <div class="badge-card-desc">${this.escapeHTML(b.desc)}</div>
            
            <div class="badge-progress-bar">
              <div class="badge-progress-fill" style="width: ${b.progress}%;"></div>
            </div>

            <div class="badge-status-caption">
              ${b.unlocked ?
                `<i class="fas fa-check-circle" style="color: var(--gold-primary);"></i> Unlocked ${b.unlockedAt ? formatDateFriendly(b.unlockedAt) : ''}` :
                `<i class="fas fa-lock" style="color: var(--text-dim);"></i> In Progress (${b.progress}%)`
              }
            </div>
          </div>
        `;
      }).join('');
    },

    checkBadgesOnStartup() {
      this.checkBadgesOnAction(false);
    },

    checkBadgesOnAction(shouldNotify = true) {
      let newlyUnlocked = false;

      this.badges.forEach(b => {
        if (!b.unlocked) {
          let achieve = false;

          if (b.id === 'b_centurion' && this.history.length >= 100) achieve = true;
          if (b.id === 'b_spark' && this.history.length >= 1) achieve = true;
          if (b.id === 'b_architect' && this.habits.length >= 10) achieve = true;
          if (b.id === 'b_will') {
            const has30 = this.habits.some(h => h.streak >= 30);
            if (has30) achieve = true;
          }

          if (achieve) {
            b.unlocked = true;
            b.progress = 100;
            b.unlockedAt = getTodayString();
            newlyUnlocked = true;

            if (shouldNotify) {
              this.sound.playAchievement();
              this.showToast(`🏆 Accolade Unlocked: ${b.name}!`, 'success');
              if (this.settings.confetti) {
                triggerGoldenBurst();
              }
            }
          }
        }
      });

      if (newlyUnlocked) {
        this.saveStorage();
        this.updateProfileDisplay();
      }
    },

    filterHistoryTable() {
      this.renderHistory();
    },

    renderHistory() {
      const tbody = document.getElementById('historyTableBody');
      const rangeSelect = document.getElementById('historyFilterRange');
      if (!tbody) return;

      let list = [...this.history];
      const range = rangeSelect ? rangeSelect.value : 'all';
      const todayStr = getTodayString();

      if (range === 'today') {
        list = list.filter(l => l.date === todayStr);
      } else if (range === '7days') {
        const d7 = new Date();
        d7.setDate(d7.getDate() - 7);
        const limit = `${d7.getFullYear()}-${String(d7.getMonth() + 1).padStart(2, '0')}-${String(d7.getDate()).padStart(2, '0')}`;
        list = list.filter(l => l.date >= limit);
      } else if (range === '30days') {
        const d30 = new Date();
        d30.setDate(d30.getDate() - 30);
        const limit = `${d30.getFullYear()}-${String(d30.getMonth() + 1).padStart(2, '0')}-${String(d30.getDate()).padStart(2, '0')}`;
        list = list.filter(l => l.date >= limit);
      }

      if (list.length === 0) {
        tbody.innerHTML = `<tr><td colspan="6" style="text-align: center; color: var(--text-dim); padding: 30px;">No recorded manifestations found for this filter range.</td></tr>`;
        return;
      }

      list.sort((a, b) => (b.date + b.time).localeCompare(a.date + a.time));

      tbody.innerHTML = list.slice(0, 100).map(l => {
        return `
          <tr>
            <td>
              <div style="font-weight: 600;">${formatDateFriendly(l.date)}</div>
              <small style="color: var(--text-dim);">${l.time || '12:00:00'}</small>
            </td>
            <td><strong>${this.escapeHTML(l.habitName)}</strong></td>
            <td><span class="badge-category ${this.getCategoryBadgeClass(l.category)}">${l.category}</span></td>
            <td>${l.value ? `${l.value} ${l.unit || ''}` : 'Verified'}</td>
            <td>
              <span style="color: #34D399; font-size: 11.5px; font-weight: 600; display: inline-flex; align-items: center; gap: 4px;">
                <i class="fas fa-circle-check"></i> Manifested
              </span>
            </td>
            <td>
              <button class="btn-icon-subtle" onclick="App.removeHistoryLog('${l.id}')" title="Undo / Delete Record">
                <i class="fas fa-trash-can" style="font-size: 11px; color: #F87171;"></i>
              </button>
            </td>
          </tr>
        `;
      }).join('');
    },

    removeHistoryLog(logId) {
      if (confirm('Permanently remove this manifestation from your ledger?')) {
        this.history = this.history.filter(l => l.id !== logId);
        this.saveStorage();
        this.showToast('Log removed from ledger.');
        this.renderCurrentView();
      }
    },

    openRetroactiveModal() {
      const modal = document.getElementById('retroactiveModal');
      const select = document.getElementById('retroHabitSelect');
      const dateInput = document.getElementById('retroDateInput');
      if (!modal) return;

      if (select) {
        select.innerHTML = this.habits.map(h => `<option value="${h.id}">${this.escapeHTML(h.name)}</option>`).join('');
      }
      if (dateInput) {
        dateInput.value = getTodayString();
      }

      modal.classList.add('active');
    },

    closeRetroactiveModal() {
      const modal = document.getElementById('retroactiveModal');
      if (modal) modal.classList.remove('active');
    },

    saveRetroactiveLog(e) {
      e.preventDefault();
      const habitId = document.getElementById('retroHabitSelect').value;
      const date = document.getElementById('retroDateInput').value;
      const notes = document.getElementById('retroNotesInput').value.trim();

      const habit = this.habits.find(h => h.id === habitId);
      if (!habit || !date) return;

      this.history.unshift({
        id: 'log_' + Date.now(),
        habitId: habit.id,
        habitName: habit.name,
        category: habit.category,
        date: date,
        time: new Date().toLocaleTimeString(),
        value: habit.targetValue,
        unit: habit.targetUnit,
        notes: notes || 'Retroactive entry'
      });

      this.sound.playChime();
      this.saveStorage();
      this.closeRetroactiveModal();
      this.showToast(`Logged "${habit.name}" for ${date}`, 'success');
      this.renderCurrentView();
    },

    exportHistoryCSV() {
      if (this.history.length === 0) {
        this.showToast('Ledger is currently empty.');
        return;
      }

      let csv = 'ID,Date,Time,HabitName,Category,Value,Unit,Notes\n';
      this.history.forEach(l => {
        csv += `"${l.id}","${l.date}","${l.time || ''}","${(l.habitName || '').replace(/"/g, '""')}","${l.category}","${l.value || ''}","${l.unit || ''}","${(l.notes || '').replace(/"/g, '""')}"\n`;
      });

      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.setAttribute('href', url);
      link.setAttribute('download', `NAVORA_Manifestation_Ledger_${getTodayString()}.csv`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      this.showToast('Manifestation CSV exported successfully!');
    },

    setBillingCycle(cycle) {
      this.billingCycle = cycle;
      const mOpt = document.getElementById('billingMonthlyOpt');
      const aOpt = document.getElementById('billingAnnualOpt');
      const sPrice = document.getElementById('sovereignPrice');
      const sPeriod = document.getElementById('sovereignPeriod');
      const dPrice = document.getElementById('dynastyPrice');
      const dPeriod = document.getElementById('dynastyPeriod');

      if (cycle === 'annual') {
        if (mOpt) mOpt.classList.remove('active');
        if (aOpt) aOpt.classList.add('active');
        if (sPrice) sPrice.textContent = '12';
        if (sPeriod) sPeriod.textContent = '/ month (billed $149/yr)';
        if (dPrice) dPrice.textContent = '52';
        if (dPeriod) dPeriod.textContent = '/ month (billed $629/yr)';
      } else {
        if (aOpt) aOpt.classList.remove('active');
        if (mOpt) mOpt.classList.add('active');
        if (sPrice) sPrice.textContent = '19';
        if (sPeriod) sPeriod.textContent = '/ month';
        if (dPrice) dPrice.textContent = '79';
        if (dPeriod) dPeriod.textContent = '/ month';
      }
    },

    openDynastyInquiry() {
      this.showToast('Dynasty Cohort Concierge: An invitation package has been dispatched to your executive email.');
    },

    switchSettingsTab(tabName, btnEl) {
      document.querySelectorAll('.settings-tabs-menu .settings-tab-btn').forEach(b => b.classList.remove('active'));
      if (btnEl) btnEl.classList.add('active');

      document.querySelectorAll('.settings-tab-pane').forEach(p => (p.style.display = 'none'));
      const activePane = document.getElementById(`pane-${tabName}`);
      if (activePane) activePane.style.display = 'block';
    },

    saveProfileSettings() {
      const name = document.getElementById('settingUserName').value.trim();
      const title = document.getElementById('settingUserTitle').value.trim();
      const motto = document.getElementById('settingUserMotto').value.trim();

      if (name) this.settings.userName = name;
      if (title) this.settings.userTitle = title;
      if (motto) this.settings.userMotto = motto;

      this.saveStorage();
      this.updateProfileDisplay();
      this.sound.playChime();
      this.showToast('Executive profile credentials saved!', 'success');
    },

    saveHabitProtocolSettings() {
      this.settings.weekStart = document.getElementById('settingWeekStart').value;
      this.settings.resetHour = document.getElementById('settingResetHour').value;
      this.settings.streakProtection = document.getElementById('settingStreakProtection').checked;
      this.saveStorage();
      this.showToast('Habit Engine protocols updated.');
    },

    toggleSettingAudio(val) {
      this.settings.audioChime = val;
      this.sound.enabled = val;
      const audioBtn = document.getElementById('audioToggleBtn');
      const audioIcon = document.getElementById('audioIcon');
      if (audioBtn && audioIcon) {
        if (val) {
          audioBtn.classList.add('active');
          audioIcon.className = 'fas fa-volume-high';
        } else {
          audioBtn.classList.remove('active');
          audioIcon.className = 'fas fa-volume-xmark';
        }
      }
      this.saveStorage();
    },

    toggleAudio() {
      this.toggleSettingAudio(!this.sound.enabled);
      const chk = document.getElementById('settingAudioChime');
      if (chk) chk.checked = this.sound.enabled;
      this.showToast(`Sound feedback ${this.sound.enabled ? 'Enabled' : 'Muted'}`);
    },

    playTestSound() {
      this.sound.init();
      this.sound.playChime();
    },

    exportFullJSON() {
      const dump = {
        navoraVersion: '2.4.0',
        exportedAt: new Date().toISOString(),
        settings: this.settings,
        habits: this.habits,
        history: this.history,
        badges: this.badges
      };

      const blob = new Blob([JSON.stringify(dump, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `NAVORA_Sovereign_Backup_${getTodayString()}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      this.showToast('Full Sovereign Archive downloaded.', 'success');
    },

    handleImportJSON(e) {
      const file = e.target.files[0];
      if (!file) return;

      const reader = new FileReader();
      reader.onload = (evt) => {
        try {
          const data = JSON.parse(evt.target.result);
          if (data.habits && data.history) {
            this.habits = data.habits;
            this.history = data.history;
            if (data.settings) this.settings = Object.assign(this.settings, data.settings);
            if (data.badges) this.badges = data.badges;

            this.saveStorage();
            this.updateProfileDisplay();
            this.renderCurrentView();
            this.sound.playAchievement();
            this.showToast('Sovereign Archive successfully imported!', 'success');
          } else {
            alert('Invalid backup file schema.');
          }
        } catch (err) {
          alert('Error parsing JSON backup file: ' + err.message);
        }
      };
      reader.readAsText(file);
    },

    reloadDemoData() {
      if (confirm('Re-populate 30 days of high-performance demo habits, history, and achievements?')) {
        this.habits = JSON.parse(JSON.stringify(DEFAULT_HABITS));
        this.history = generateSeedHistory();
        this.badges = JSON.parse(JSON.stringify(DEFAULT_BADGES));
        this.saveStorage();
        this.updateProfileDisplay();
        this.renderCurrentView();
        this.sound.playAchievement();
        this.showToast('Loaded high-performance demo data!', 'success');
      }
    },

    confirmFactoryReset() {
      if (confirm('CRITICAL: Permanently erase all local habits, history, and settings?')) {
        localStorage.clear();
        this.habits = [];
        this.history = [];
        this.saveStorage();
        this.updateProfileDisplay();
        this.renderCurrentView();
        this.showToast('All data has been reset to clean slate.');
      }
    },

    showToast(message, type = 'info') {
      const container = document.getElementById('toastContainer');
      if (!container) return;

      const toast = document.createElement('div');
      toast.className = 'navora-toast';

      let icon = 'fa-circle-info';
      if (type === 'success') icon = 'fa-circle-check';
      else if (type === 'warning') icon = 'fa-triangle-exclamation';

      toast.innerHTML = `<i class="fas ${icon}"></i> <span>${this.escapeHTML(message)}</span>`;
      container.appendChild(toast);

      requestAnimationFrame(() => toast.classList.add('show'));

      setTimeout(() => {
        toast.classList.remove('show');
        setTimeout(() => toast.remove(), 400);
      }, 3200);
    },

    escapeHTML(str) {
      if (!str) return '';
      return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;');
    }
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => App.init());
  } else {
    App.init();
  }
})();
