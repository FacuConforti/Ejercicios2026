document.addEventListener('DOMContentLoaded', () => {
  initTimer();
  initPhaseToggle();
  renderDayPage();
});

/* ================= 1. CRONÓMETRO DE DESCANSO ================= */
function initTimer() {
  const timeEl = document.getElementById('timer-time');
  const barEl = document.getElementById('timer-bar');
  const btn60 = document.getElementById('t-60');
  const btn90 = document.getElementById('t-90');
  const btnReset = document.getElementById('t-reset');

  if (!timeEl) return;

  let interval = null;
  let total = 60;
  let left = 60;

  const fmt = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

  const notifyEnd = () => {
    try {
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.frequency.setValueAtTime(880, ctx.currentTime);
      gain.gain.setValueAtTime(0.14, ctx.currentTime);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.25);
    } catch (_) {}

    if (navigator.vibrate) navigator.vibrate([180, 90, 180]);
  };

  const start = (sec) => {
    clearInterval(interval);
    total = sec;
    left = sec;
    timeEl.textContent = fmt(left);
    timeEl.classList.remove('done');
    timeEl.classList.add('active');
    if (barEl) barEl.style.width = '100%';

    interval = setInterval(() => {
      left--;
      if (left > 0) {
        timeEl.textContent = fmt(left);
        if (barEl) barEl.style.width = `${(left / total) * 100}%`;
      } else {
        clearInterval(interval);
        timeEl.textContent = '0:00';
        timeEl.classList.remove('active');
        timeEl.classList.add('done');
        if (barEl) barEl.style.width = '0%';
        notifyEnd();
      }
    }, 1000);
  };

  const reset = () => {
    clearInterval(interval);
    left = 60;
    timeEl.textContent = '1:00';
    timeEl.classList.remove('active', 'done');
    if (barEl) barEl.style.width = '0%';
  };

  if (btn60) btn60.addEventListener('click', () => start(60));
  if (btn90) btn90.addEventListener('click', () => start(90));
  if (btnReset) btnReset.addEventListener('click', reset);
}

/* ================= 2. SELECTOR DE FASE EN INICIO ================= */
function initPhaseToggle() {
  const btn = document.getElementById('phase-btn');
  const title = document.getElementById('phase-title');
  const desc = document.getElementById('phase-desc');

  if (!btn || !title || !desc) return;

  const fases = [
    {
      titulo: 'Semanas 1 a 3 · Adaptación y Técnica',
      detalle: '3 × 8 sin llegar al fallo (2–3 reps en recámara). Controlá la bajada y respetá los 60s de descanso.'
    },
    {
      titulo: 'Semana 4+ · Hipertrofia al Fallo',
      detalle: 'Máximo 3 × 8 al fallo real. 90s en el 1° ejercicio pesado y 60s estrictos en el resto.'
    }
  ];

  let idx = parseInt(localStorage.getItem('rutina_fase') || '0', 10);

  const render = () => {
    title.textContent = fases[idx].titulo;
    desc.textContent = fases[idx].detalle;
  };

  render();

  btn.addEventListener('click', () => {
    idx = idx === 0 ? 1 : 0;
    localStorage.setItem('rutina_fase', String(idx));
    render();
  });
}

/* ================= 3. RENDERIZADO DINÁMICO DE CADA DÍA ================= */
function renderDayPage() {
  const dayKey = document.body.dataset.day;
  if (!dayKey || typeof RUTINA_DATA === 'undefined' || !RUTINA_DATA[dayKey]) return;

  const data = RUTINA_DATA[dayKey];
  const heroEl = document.getElementById('day-hero');
  const warmupEl = document.getElementById('day-warmup');
  const gridEl = document.getElementById('exercises-grid');

  if (heroEl) {
    heroEl.innerHTML = `
      <span class="badge-pill">${data.numero} · ${data.diaSemana}</span>
      <h1>${data.titulo} (${data.subtitulo})</h1>
      <p>${data.ejercicios.length} ejercicios · ${data.tiempoEstimado} · Descanso máximo 60 segundos.</p>
    `;
  }

  if (warmupEl) {
    warmupEl.innerHTML = `
      <span class="warmup-pill">Calentamiento</span>
      <div>
        <h3>${data.calentamiento.titulo}</h3>
        <p>${data.calentamiento.detalle}</p>
      </div>
    `;
  }

  if (!gridEl) return;

  gridEl.innerHTML = data.ejercicios
    .map((ej, index) => {
      const src = ej.gif && ej.gif.trim() !== '' ? ej.gif : ej.localImg;
      return `
        <article class="exercise-card" data-id="${ej.id}">
          <div class="gif-stage">
            <span class="exercise-num">#${index + 1}</span>
            <img src="${src}" alt="${ej.nombre}" loading="lazy">
          </div>
          <div class="exercise-content">
            <span class="muscle-badge">${ej.musculo}</span>
            <h2 class="exercise-name">${ej.nombre}</h2>
            <div class="specs-row">
              <span class="volume-badge">${ej.series} · ${ej.descanso}</span>
              <div class="sets-row" aria-label="Series completadas">
                <button class="set-pill" data-set="0" type="button">1</button>
                <button class="set-pill" data-set="1" type="button">2</button>
                <button class="set-pill" data-set="2" type="button">3</button>
              </div>
            </div>
          </div>
        </article>
      `;
    })
    .join('');

  gridEl.querySelectorAll('img').forEach((img) => {
    img.addEventListener('error', () => {
      const svg = `
        <svg xmlns="http://www.w3.org/2000/svg" width="640" height="400" viewBox="0 0 640 400">
          <rect width="640" height="400" fill="#f4f6f9"/>
          <rect x="24" y="24" width="592" height="352" rx="16" fill="none" stroke="#94a3b8" stroke-width="2" stroke-dasharray="8 8"/>
          <text x="320" y="190" fill="#0f172a" font-family="sans-serif" font-size="18" font-weight="bold" text-anchor="middle">GIF PENDIENTE</text>
          <text x="320" y="220" fill="#475569" font-family="sans-serif" font-size="14" text-anchor="middle">${img.alt}</text>
        </svg>`;
      img.src = 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(svg);
    });
  });

  const d = new Date();
  const checksKey = `gym_checks_${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}_${dayKey}`;
  let savedChecks = {};
  try {
    savedChecks = JSON.parse(localStorage.getItem(checksKey) || '{}');
  } catch (_) {}

  const saveChecks = () => {
    localStorage.setItem(checksKey, JSON.stringify(savedChecks));
  };

  const totalEjercicios = data.ejercicios.length;
  const progressText = document.getElementById('progress-text');
  const progressFill = document.getElementById('progress-fill');
  const resetSessionBtn = document.getElementById('reset-session');

  const updateProgress = () => {
    const completed = gridEl.querySelectorAll('.exercise-card.is-done').length;
    if (progressText) progressText.textContent = `${completed} / ${totalEjercicios} ejercicios`;
    if (progressFill) progressFill.style.width = `${(completed / totalEjercicios) * 100}%`;
  };

  gridEl.querySelectorAll('.exercise-card').forEach((card) => {
    const pills = card.querySelectorAll('.set-pill');
    const exId = card.dataset.id;

    if (Array.isArray(savedChecks[exId])) {
      pills.forEach((pill, i) => {
        if (savedChecks[exId][i]) pill.classList.add('checked');
      });
      if (Array.from(pills).every((p) => p.classList.contains('checked'))) {
        card.classList.add('is-done');
      }
    }

    pills.forEach((pill) => {
      pill.addEventListener('click', () => {
        pill.classList.toggle('checked');
        const states = Array.from(pills).map((p) => p.classList.contains('checked'));
        savedChecks[exId] = states;
        saveChecks();

        const allChecked = states.every(Boolean);
        card.classList.toggle('is-done', allChecked);
        updateProgress();

        if (allChecked && window.GachaSystem) {
          window.GachaSystem.rewardExercise(exId);

          const completedCount = gridEl.querySelectorAll('.exercise-card.is-done').length;
          if (completedCount === totalEjercicios) {
            window.GachaSystem.rewardFullSession(dayKey);
          }
        }
      });
    });
  });

  if (resetSessionBtn) {
    resetSessionBtn.addEventListener('click', () => {
      gridEl.querySelectorAll('.set-pill').forEach((p) => p.classList.remove('checked'));
      gridEl.querySelectorAll('.exercise-card').forEach((c) => c.classList.remove('is-done'));
      savedChecks = {};
      saveChecks();
      updateProgress();

      if (window.GachaSystem && typeof window.GachaSystem.resetDayLog === 'function') {
        window.GachaSystem.resetDayLog(
          dayKey,
          data.ejercicios.map((e) => e.id)
        );
      }
    });
  }

  updateProgress();
}
