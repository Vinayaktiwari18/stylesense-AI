/* ══════════════════════════════════════════════
   StyleSense — Frontend App v4
   Technical Minimalist Edition
   ══════════════════════════════════════════════ */

// ── STATE ─────────────────────────────────────
const state = {
  file: null, gender: 'male',
  occasion: 'casual', season: 'all-season',
  budget: 'mid-range', region: 'india',
  analysis: null, outfits: null
};

// ── INIT ──────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  initReveal();
  initNav();
  initUpload();
  initFilters();
  initGenderToggle();
  initBentoSpotlight();
  initTopologyAnimation();
  document.getElementById('analyseBtn')?.addEventListener('click', runAnalysis);
});

// ── HELPERS ───────────────────────────────────
function scrollTo2(id) {
  document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

// ── NAV ───────────────────────────────────────
function initNav() {
  const nav = document.getElementById('nav');
  if (!nav) return;
  window.addEventListener('scroll', () => nav.classList.toggle('scrolled', window.scrollY > 40));
}

// ── SCROLL REVEAL ─────────────────────────────
function initReveal() {
  const obs = new IntersectionObserver(entries => {
    entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('visible'); obs.unobserve(e.target); } });
  }, { threshold: 0.08 });
  document.querySelectorAll('.reveal').forEach(el => obs.observe(el));
}

function reObserveReveal() {
  const obs = new IntersectionObserver(entries => {
    entries.forEach(e => { if (e.isIntersecting) e.target.classList.add('visible'); });
  }, { threshold: 0.05 });
  document.querySelectorAll('.reveal:not(.visible)').forEach(el => obs.observe(el));
}

// ── GENDER TOGGLE ─────────────────────────────
function initGenderToggle() {
  document.querySelectorAll('.gender-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.gender-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      state.gender = btn.dataset.gender;
    });
  });
}

// ── UPLOAD ────────────────────────────────────
function initUpload() {
  const area = document.getElementById('uploadArea');
  const input = document.getElementById('fileInput');
  if (!area || !input) return;

  area.addEventListener('dragover', e => { e.preventDefault(); area.classList.add('dragging'); });
  area.addEventListener('dragleave', () => area.classList.remove('dragging'));
  area.addEventListener('drop', e => {
    e.preventDefault(); area.classList.remove('dragging');
    if (e.dataTransfer.files[0]) handleFile(e.dataTransfer.files[0]);
  });
  area.addEventListener('click', e => {
    if (e.target.classList.contains('preview-change') || e.target.closest('.preview-change')) return;
    if (!state.file) input.click();
  });
  input.addEventListener('change', e => { if (e.target.files[0]) handleFile(e.target.files[0]); });
}

function handleFile(file) {
  if (!file.type.startsWith('image/')) { showToast('PLEASE UPLOAD A JPG, PNG OR WEBP IMAGE.'); return; }
  if (file.size > 10 * 1024 * 1024) { showToast('IMAGE MUST BE UNDER 10 MB.'); return; }
  state.file = file;
  const reader = new FileReader();
  reader.onload = e => {
    document.getElementById('previewImg').src = e.target.result;
    document.getElementById('uploadPlaceholder').classList.add('hidden');
    document.getElementById('uploadPreview').classList.remove('hidden');
  };
  reader.readAsDataURL(file);
  const btn = document.getElementById('analyseBtn');
  if (btn) { btn.disabled = false; btn.style.opacity = '1'; btn.style.pointerEvents = 'auto'; }
  const filtersSection = document.getElementById('filtersSection');
  if (filtersSection) {
    filtersSection.classList.remove('hidden');
    setTimeout(() => {
      filtersSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
      document.querySelectorAll('#filtersSection .reveal').forEach(el => el.classList.add('visible'));
    }, 300);
  }
}

// ── FILTERS ───────────────────────────────────
function initFilters() {
  setupPillGroup('occasionFilter', v => state.occasion = v);
  setupPillGroup('seasonFilter', v => state.season = v);
  setupPillGroup('budgetFilter', v => state.budget = v);
  setupPillGroup('regionFilter', v => state.region = v);
}

function setupPillGroup(id, setter) {
  const el = document.getElementById(id);
  if (!el) return;
  el.querySelectorAll('.pill').forEach(pill => {
    pill.addEventListener('click', () => {
      el.querySelectorAll('.pill').forEach(p => p.classList.remove('active'));
      pill.classList.add('active');
      setter(pill.dataset.val);
    });
  });
}

// ── ANALYSIS FLOW ─────────────────────────────
async function runAnalysis() {
  if (!state.file) { showToast('PLEASE UPLOAD A PHOTO FIRST.'); return; }

  document.getElementById('filtersSection').classList.add('hidden');
  document.getElementById('resultsWrapper').classList.add('hidden');
  const progress = document.getElementById('progressSection');
  progress.classList.remove('hidden');
  progress.scrollIntoView({ behavior: 'smooth', block: 'center' });

  const steps = ['ps1','ps2','ps3','ps4'];
  const titles = ['READING IMAGE DATA...','DETECTING SKIN TONE...','MAPPING FACIAL GEOMETRY...','CLASSIFYING BODY TYPE...'];
  const targets = [20, 50, 75, 95];
  let currentStep = 0;
  const fill = document.getElementById('progressFill');
  const titleEl = document.getElementById('progressTitle');

  const stepInterval = setInterval(() => {
    if (currentStep < steps.length) {
      steps.forEach(s => { const el = document.getElementById(s); if (el) el.className = 'ps'; });
      if (currentStep > 0) { const prev = document.getElementById(steps[currentStep-1]); if (prev) { prev.className = 'ps done'; prev.querySelector('.ps-ico').innerHTML = '<i class="fas fa-check"></i>'; } }
      const cur = document.getElementById(steps[currentStep]);
      if (cur) cur.className = 'ps active';
      if (titleEl) titleEl.textContent = titles[currentStep];
      if (fill) fill.style.width = targets[currentStep] + '%';
      currentStep++;
    }
  }, 700);

  try {
    const formData = new FormData();
    formData.append('photo', state.file);
    formData.append('gender', state.gender);
    formData.append('occasion', state.occasion);
    formData.append('season', state.season);
    formData.append('budget', state.budget);
    formData.append('region', state.region);

    const [analysisRes] = await Promise.all([
      fetch('/api/analyse', { method: 'POST', body: formData }),
      new Promise(r => setTimeout(r, 2800))
    ]);
    const analysisData = await analysisRes.json();
    if (!analysisData.success) throw new Error('Analysis failed');
    state.analysis = analysisData.data;

    clearInterval(stepInterval);
    steps.forEach(s => {
      const el = document.getElementById(s);
      if (el) { el.className = 'ps done'; el.querySelector('.ps-ico').innerHTML = '<i class="fas fa-check"></i>'; }
    });
    if (fill) fill.style.width = '100%';
    if (titleEl) titleEl.textContent = 'ANALYSIS COMPLETE ✦';

    await new Promise(r => setTimeout(r, 700));
    progress.classList.add('hidden');
    renderResults(state.analysis);
    fetchOutfits();
  } catch (err) {
    clearInterval(stepInterval);
    progress.classList.add('hidden');
    document.getElementById('filtersSection').classList.remove('hidden');
    showToast('ANALYSIS FAILED — PLEASE TRY AGAIN.');
    console.error(err);
  }
}

// ── RENDER RESULTS ────────────────────────────
function renderResults(data) {
  const { skin, body, face } = data;

  // Skin card
  document.getElementById('skinTitle').textContent = skin.season || skin.tone;
  document.getElementById('undertoneBadge').textContent = (skin.undertone || '—').toUpperCase() + ' UNDERTONE';
  document.getElementById('skinDesc').textContent = skin.description;

  const skinPal = document.getElementById('skinPalette');
  skinPal.innerHTML = '';
  skin.palette.forEach(hex => {
    const s = document.createElement('div');
    s.className = 'swatch'; s.style.background = hex; s.title = hex;
    skinPal.appendChild(s);
  });

  const avoidPal = document.getElementById('avoidPalette');
  avoidPal.innerHTML = '';
  skin.avoidPalette.forEach(hex => {
    const s = document.createElement('div');
    s.className = 'swatch avoid'; s.style.background = hex; s.title = hex;
    avoidPal.appendChild(s);
  });

  // Body card
  document.getElementById('bodyTitle').textContent = body.shape;
  document.getElementById('bodyDesc').textContent = body.description;
  document.getElementById('bodyDos').innerHTML = body.dos.map(d => `<li>${d}</li>`).join('');
  document.getElementById('bodyDonts').innerHTML = body.donts.map(d => `<li>${d}</li>`).join('');

  // Face card
  document.getElementById('faceTitle').textContent = face.shape + ' Face';
  document.getElementById('faceDesc').textContent = face.description;
  document.getElementById('faceNecklines').innerHTML = face.necklines.map(n => `<span class="fd-pill">${n}</span>`).join('');
  document.getElementById('faceAccessories').innerHTML = face.accessories.map(a => `<span class="fd-pill">${a}</span>`).join('');

  // Colour story big swatches
  const bigSw = document.getElementById('bigSwatches');
  bigSw.innerHTML = '';
  const colourNames = ['Clay','Toffee','Sand','Umber','Harvest','Sienna'];
  skin.palette.forEach((hex, i) => {
    const item = document.createElement('div'); item.className = 'big-swatch-item';
    const sw = document.createElement('div'); sw.className = 'big-swatch'; sw.style.background = hex;
    const nm = document.createElement('div'); nm.className = 'big-swatch-name'; nm.textContent = colourNames[i] || hex;
    item.appendChild(sw); item.appendChild(nm); bigSw.appendChild(item);
  });

  const avoidBig = document.getElementById('avoidSwatchesBig');
  avoidBig.innerHTML = '';
  skin.avoidPalette.forEach(hex => {
    const s = document.createElement('div'); s.className = 'avoid-swatch-big'; s.style.background = hex; s.title = hex;
    avoidBig.appendChild(s);
  });

  // Show results
  const wrapper = document.getElementById('resultsWrapper');
  wrapper.classList.remove('hidden');
  setTimeout(() => {
    document.getElementById('skinCard')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    wrapper.querySelectorAll('.reveal').forEach((el, i) => setTimeout(() => el.classList.add('visible'), i * 120));
    reObserveReveal();
  }, 100);

  if (analysisData?.mock) showToast('DEMO MODE — ADD API KEYS IN .ENV FOR REAL AI ANALYSIS');
}

// ── FETCH OUTFITS ─────────────────────────────
async function fetchOutfits() {
  const loading = document.getElementById('loadingOutfits');
  const container = document.getElementById('outfitsContainer');
  if (loading) loading.classList.remove('hidden');
  if (container) container.innerHTML = '';

  try {
    const res = await fetch('/api/shop', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        bodyShape: state.analysis?.body?.shape || 'unknown',
        season: state.analysis?.skin?.season || state.season,
        occasion: state.occasion,
        gender: state.gender,
        budget: state.budget,
        region: state.region
      })
    });
    const data = await res.json();
    if (loading) loading.classList.add('hidden');
    if (data.outfits) renderOutfits(data.outfits);
  } catch (err) {
    if (loading) loading.classList.add('hidden');
    if (container) container.innerHTML = '<div style="padding:48px;text-align:center;font-family:var(--mono);font-size:10px;color:var(--ink3);letter-spacing:.1em">OUTFIT_LOAD_ERROR — TRY REFRESHING</div>';
  }
}

function renderOutfits(outfits) {
  const container = document.getElementById('outfitsContainer');
  if (!container) return;
  container.innerHTML = '';

  outfits.forEach(outfit => {
    const block = document.createElement('div');
    block.className = 'outfit-block';
    block.innerHTML = `
      <div class="outfit-header">
        <span class="outfit-occasion">${(outfit.occasion||'CASUAL').toUpperCase()}</span>
        <div>
          <div class="outfit-name">${outfit.title || outfit.name || ''}</div>
          <div class="outfit-desc">${outfit.description || ''}</div>
        </div>
      </div>
      <div class="outfit-items">
        ${(outfit.items||[]).map(item => `
          <a href="${item.link}" target="_blank" rel="noopener noreferrer" class="product-card">
            <img class="product-img" src="${item.image||''}" alt="${item.name||''}" loading="lazy"
              onerror="this.src='https://images.unsplash.com/photo-1445205170230-053b83016050?w=400&auto=format&fit=crop';this.onerror=null">
            <div class="product-info">
              <div class="product-type">${item.type||''}</div>
              <div class="product-name">${item.name||''}</div>
              <div class="product-brand">${item.brand||''}</div>
              <div class="product-footer">
                <span class="product-price">${item.price||''}</span>
                <span class="platform-badge ${item.platform||''}">${(item.platform||'').toUpperCase()}</span>
              </div>
            </div>
          </a>
        `).join('')}
      </div>`;
    container.appendChild(block);
  });

  document.getElementById('outfitsSection')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

// ── BENTO SPOTLIGHT (GSAP) ─────────────────────
function initBentoSpotlight() {
  const section = document.querySelector('.features-bento');
  if (!section || typeof gsap === 'undefined') return;

  const cards = section.querySelectorAll('.feature-card');

  document.addEventListener('mousemove', e => {
    const rect = section.getBoundingClientRect();
    const inside = e.clientX >= rect.left && e.clientX <= rect.right &&
                   e.clientY >= rect.top  && e.clientY <= rect.bottom;

    cards.forEach(card => {
      const cr = card.getBoundingClientRect();
      const relX = ((e.clientX - cr.left) / cr.width * 100).toFixed(1);
      const relY = ((e.clientY - cr.top)  / cr.height * 100).toFixed(1);
      const dist = Math.hypot(e.clientX - (cr.left + cr.width/2), e.clientY - (cr.top + cr.height/2));
      const intensity = inside ? Math.max(0, 1 - dist / 350) : 0;
      card.style.setProperty('--glow-x', relX + '%');
      card.style.setProperty('--glow-y', relY + '%');
      gsap.to(card, { '--glow-i': intensity.toFixed(3), duration: .15, ease: 'power2.out', overwrite: true });
    });
  });

  // Tilt on hover
  cards.forEach(card => {
    card.addEventListener('mousemove', e => {
      const r = card.getBoundingClientRect();
      const x = (e.clientX - r.left - r.width/2)  / r.width  * 8;
      const y = (e.clientY - r.top  - r.height/2) / r.height * -8;
      gsap.to(card, { rotateY: x, rotateX: y, duration: .15, ease: 'power2.out', transformPerspective: 800 });
    });
    card.addEventListener('mouseleave', () => {
      gsap.to(card, { rotateX: 0, rotateY: 0, duration: .35, ease: 'power2.out' });
      gsap.to(card, { '--glow-i': 0, duration: .3 });
    });
  });
}

// ── TOPOLOGY NODE ANIMATION ────────────────────
function initTopologyAnimation() {
  // Pure CSS via keyframes handles rotation, nothing extra needed
  // Add subtle hover interaction on the SVG
  const svg = document.querySelector('.topo-svg');
  if (!svg || typeof gsap === 'undefined') return;
  svg.addEventListener('mouseenter', () => gsap.to(svg, { scale: 1.02, duration: .4, ease: 'power2.out' }));
  svg.addEventListener('mouseleave', () => gsap.to(svg, { scale: 1, duration: .4, ease: 'power2.out' }));
}

// ── SHARE ─────────────────────────────────────
function shareWhatsApp() {
  const d = state.analysis;
  const text = d
    ? `✦ MY STYLESENSE PROFILE\n\n🎨 Skin: ${d.skin?.season||d.skin?.tone} (${d.skin?.undertone} undertone)\n👗 Body: ${d.body?.shape}\n👤 Face: ${d.face?.shape}\n\n${d.skin?.description||''}\n\nGet yours free → ${window.location.href}\n\n_StyleSense — Know Your Style_`
    : `Check out StyleSense AI → ${window.location.href}`;
  window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank');
}

function shareInstagram() {
  const d = state.analysis;
  const text = d
    ? `✨ My StyleSense AI Profile:\n🎨 ${d.skin?.season} | 👗 ${d.body?.shape} | 👤 ${d.face?.shape} face\n\nStyleSense — Know Your Style`
    : 'StyleSense — Know Your Style';
  navigator.clipboard.writeText(text)
    .then(() => showToast('COPIED — PASTE IN YOUR INSTAGRAM CAPTION ✦'))
    .catch(() => showToast('COPY MANUALLY FROM YOUR BROWSER'));
}

function copyLink() {
  navigator.clipboard.writeText(window.location.href)
    .then(() => showToast('LINK COPIED TO CLIPBOARD ✦'))
    .catch(() => showToast('COPY URL FROM YOUR BROWSER ADDRESS BAR'));
}

function reanalyse() {
  state.file = null; state.analysis = null; state.outfits = null;
  document.getElementById('uploadPlaceholder').classList.remove('hidden');
  document.getElementById('uploadPreview').classList.add('hidden');
  document.getElementById('previewImg').src = '';
  document.getElementById('fileInput').value = '';
  document.getElementById('resultsWrapper').classList.add('hidden');
  document.getElementById('progressSection').classList.add('hidden');
  document.getElementById('filtersSection').classList.add('hidden');
  document.getElementById('outfitsContainer').innerHTML = '';
  const btn = document.getElementById('analyseBtn');
  if (btn) { btn.disabled = true; }
  document.getElementById('analyse').scrollIntoView({ behavior: 'smooth', block: 'start' });
  showToast('READY FOR NEW ANALYSIS ✦');
}

// ── TOAST ─────────────────────────────────────
function showToast(msg, duration = 3500) {
  const toast = document.getElementById('toast');
  if (!toast) return;
  toast.textContent = msg;
  toast.classList.remove('hidden');
  setTimeout(() => toast.classList.add('show'), 10);
  setTimeout(() => {
    toast.classList.remove('show');
    setTimeout(() => toast.classList.add('hidden'), 300);
  }, duration);
}
