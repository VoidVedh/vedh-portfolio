/**
 * script.js
 * --------------------------------------------------------------------------
 * VEDH — Persona 5 2D Game UI Portfolio Engine
 * - Full-bleed interactive Main Menu with arrow-key + pointer navigation
 * - Native <dialog> modal sub-screens with View Transitions API & focus routing
 * - Synthesized Web Audio retro game UI sound effects (hover, confirm, back)
 * - Accessible Contact form with :user-invalid + synchronized ARIA validation
 * --------------------------------------------------------------------------
 */

(function () {
  'use strict';

  const profile = typeof PORTFOLIO_PROFILES !== 'undefined' ? PORTFOLIO_PROFILES.vedh : null;
  if (!profile) return;

  // DOM References
  const stageEl = document.getElementById('p5-main');
  const menuBtns = Array.from(document.querySelectorAll('.p5-menu-btn'));
  const cornerBadges = Array.from(document.querySelectorAll('.p5-corner-badge'));
  const dialogEl = document.getElementById('p5-panel-dialog');
  const backBtn = document.getElementById('p5-back-btn');
  const subTabs = Array.from(document.querySelectorAll('.p5-subtab'));
  const views = Array.from(document.querySelectorAll('.p5-view'));
  const sfxToggleBtn = document.getElementById('p5-sfx-toggle');
  const toastEl = document.getElementById('p5-toast');
  const srAnnouncer = document.getElementById('p5-sr-announcer');

  // Content Mounts
  const projectsGrid = document.getElementById('p5-projects-grid');
  const filterRow = document.getElementById('p5-project-filters');
  const skillGroupsEl = document.getElementById('p5-skill-groups');
  const learningListEl = document.getElementById('p5-learning-list');
  const aboutTaglineEl = document.getElementById('p5-about-tagline');
  const aboutPhotoEl = document.getElementById('p5-about-photo');
  const photoToggleBtn = document.getElementById('p5-photo-toggle');
  const statusPillEl = document.getElementById('p5-status-pill');
  const confidantNameEl = document.getElementById('p5-confidant-name');
  const confidantLocEl = document.getElementById('p5-confidant-loc');
  const aboutSocialsEl = document.getElementById('p5-about-socials');
  const introCopyEl = document.getElementById('p5-intro-copy');
  const eduListEl = document.getElementById('p5-edu-list');
  const quotesRowEl = document.getElementById('p5-quotes-row');
  const contactEmailEl = document.getElementById('p5-contact-email');
  const copyEmailBtn = document.getElementById('p5-copy-email');
  const contactSocialsEl = document.getElementById('p5-contact-socials');
  const contactForm = document.getElementById('p5-contact-form');
  const formStatusEl = document.getElementById('p5-form-status');

  // State
  let currentFilter = 'all';
  let activeSubView = null;
  let showingRealPhoto = false;
  let sfxEnabled = true;
  let audioCtx = null;
  let toastTimer = null;

  // =========================================================================
  // Synthesized Persona 5-Style UI Sound Effects (Zero external audio files)
  // =========================================================================
  function getAudioCtx() {
    if (!sfxEnabled) return null;
    try {
      if (!audioCtx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return null;
        audioCtx = new AC();
      }
      if (audioCtx.state === 'suspended') {
        audioCtx.resume().catch(() => {});
      }
      return audioCtx;
    } catch {
      return null;
    }
  }

  function playSfx(type) {
    if (!sfxEnabled) return;
    // Only synthesize after user gesture so browsers never warn
    if (navigator.userActivation && !navigator.userActivation.hasBeenActive) return;
    const ctx = getAudioCtx();
    if (!ctx) return;

    const now = ctx.currentTime;
    const gain = ctx.createGain();
    gain.connect(ctx.destination);

    if (type === 'hover') {
      const osc = ctx.createOscillator();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(520, now);
      osc.frequency.exponentialRampToValueAtTime(760, now + 0.045);
      gain.gain.setValueAtTime(0.05, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
      osc.connect(gain);
      osc.start(now);
      osc.stop(now + 0.055);
    } else if (type === 'confirm') {
      [587.33, 880].forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        osc.type = 'sawtooth';
        const g = ctx.createGain();
        const t = now + idx * 0.04;
        osc.frequency.setValueAtTime(freq, t);
        osc.frequency.exponentialRampToValueAtTime(freq * 1.18, t + 0.09);
        g.gain.setValueAtTime(0.055, t);
        g.gain.exponentialRampToValueAtTime(0.001, t + 0.11);
        osc.connect(g);
        g.connect(ctx.destination);
        osc.start(t);
        osc.stop(t + 0.12);
      });
    } else if (type === 'back') {
      const osc = ctx.createOscillator();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(440, now);
      osc.frequency.exponentialRampToValueAtTime(210, now + 0.08);
      gain.gain.setValueAtTime(0.06, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
      osc.connect(gain);
      osc.start(now);
      osc.stop(now + 0.095);
    }
  }

  // =========================================================================
  // Escape HTML Utility (Strict XSS Protection)
  // =========================================================================
  function esc(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.classList.remove('is-visible');
    }, 2400);
  }

  // =========================================================================
  // Render Portfolio Data into Persona 5 Sub-Screens
  // =========================================================================
  function renderProjects(filter = 'all') {
    if (!projectsGrid) return;
    const list = filter === 'all'
      ? profile.projects
      : profile.projects.filter((p) => p.category === filter);

    projectsGrid.innerHTML = list.map((p) => {
      const linksHtml = p.links && p.links.length
        ? p.links.map((l) => `
            <a href="${esc(l.url)}" class="p5-card-link" target="_blank" rel="noopener noreferrer">
              <span>${esc(l.label)}</span>
              <span aria-hidden="true">↗</span>
            </a>
          `).join('')
        : '<span class="p5-card-no-link">ACADEMIC / LAB ARCHIVE</span>';

      return `
        <article class="p5-project-card">
          <div>
            <div class="p5-card-badges">
              <span class="p5-role-tag">${esc(p.role)}</span>
              <span class="p5-status-tag">${esc(p.badge)}</span>
            </div>
            <h2 class="p5-project-title">${esc(p.title)}</h2>
            <p class="p5-project-desc">${esc(p.description)}</p>
            <ul class="p5-project-bullets">
              ${p.highlights.map((h) => `<li>${esc(h)}</li>`).join('')}
            </ul>
          </div>
          <div>
            <div class="p5-tech-list">
              ${p.tech.map((t) => `<span class="p5-tech-chip">${esc(t)}</span>`).join('')}
            </div>
            <div class="p5-card-links">${linksHtml}</div>
          </div>
        </article>
      `;
    }).join('');
  }

  function renderSkills() {
    if (skillGroupsEl) {
      skillGroupsEl.innerHTML = profile.skills.map((group) => `
        <article class="p5-skill-box">
          <h3 class="p5-skill-group-title">${esc(group.title)}</h3>
          <div class="p5-skill-pills">
            ${group.items.map((item) => `<span class="p5-skill-pill">${esc(item)}</span>`).join('')}
          </div>
        </article>
      `).join('');
    }

    if (learningListEl) {
      learningListEl.innerHTML = profile.learning.map((item) => `
        <article class="p5-learning-card">
          <span class="p5-learning-tag">${esc(item.tag)}</span>
          <h3 class="p5-learning-title">${esc(item.title)}</h3>
          <p class="p5-learning-desc">${esc(item.summary)}</p>
        </article>
      `).join('');
    }
  }

  function renderSocialButtons(targetEl) {
    if (!targetEl) return;
    targetEl.innerHTML = profile.socials.map((s) => {
      const isMail = s.url.startsWith('mailto:');
      return `
        <a
          href="${esc(s.url)}"
          class="p5-social-btn"
          ${isMail ? '' : 'target="_blank" rel="noopener noreferrer"'}
        >
          <span>${esc(s.name)}</span>
          <span aria-hidden="true">↗</span>
        </a>
      `;
    }).join('');
  }

  function renderAboutAndContact() {
    if (aboutTaglineEl) aboutTaglineEl.textContent = profile.tagline;
    if (statusPillEl) statusPillEl.textContent = profile.statusBadge.toUpperCase();
    if (confidantNameEl) confidantNameEl.textContent = profile.name.toUpperCase();
    if (confidantLocEl) confidantLocEl.textContent = profile.location;
    if (contactEmailEl) contactEmailEl.textContent = profile.email;

    renderSocialButtons(aboutSocialsEl);
    renderSocialButtons(contactSocialsEl);

    if (introCopyEl) {
      introCopyEl.innerHTML = profile.intro.paragraphs
        .map((p) => `<p>${esc(p)}</p>`)
        .join('');
    }

    if (eduListEl) {
      eduListEl.innerHTML = profile.education.map((edu) => `
        <article class="p5-edu-item">
          <div class="p5-edu-head">
            <h3 class="p5-edu-degree">${esc(edu.degree)}</h3>
            <span class="p5-edu-period">${esc(edu.period)}</span>
          </div>
          <div class="p5-edu-school">${esc(edu.institution)}</div>
          <p class="p5-edu-notes">${esc(edu.notes)}</p>
        </article>
      `).join('');
    }

    if (quotesRowEl) {
      quotesRowEl.innerHTML = profile.quotes.map((q) => `
        <blockquote class="p5-quote-card">
          <p class="p5-quote-text">“${esc(q.text)}”</p>
          <footer class="p5-quote-author">— ${esc(q.author)}</footer>
        </blockquote>
      `).join('');
    }
  }

  // =========================================================================
  // Main Menu Focus & Highlight State
  // =========================================================================
  function setFocusedMenu(viewName, playSound = false) {
    menuBtns.forEach((btn) => {
      btn.classList.toggle('is-focused', btn.dataset.view === viewName);
    });
    if (stageEl) {
      stageEl.setAttribute('data-hover-menu', viewName);
    }
    if (playSound) playSfx('hover');
  }

  // =========================================================================
  // Sub-Screen Modal Opening, Switching & View Transitions
  // =========================================================================
  function applySubViewDOM(viewName) {
    activeSubView = viewName;
    document.body.setAttribute('data-active-view', viewName);

    views.forEach((v) => {
      const match = v.dataset.panel === viewName;
      v.hidden = !match;
    });

    subTabs.forEach((tab) => {
      const match = tab.dataset.subview === viewName;
      tab.classList.toggle('is-active', match);
      tab.setAttribute('aria-current', match ? 'page' : 'false');
    });

    if (dialogEl) {
      dialogEl.setAttribute('aria-labelledby', `p5-panel-heading-${viewName}`);
    }

    const panelBody = document.getElementById('p5-panel-body');
    if (panelBody) panelBody.scrollTop = 0;

    if (window.location.hash !== `#${viewName}`) {
      history.replaceState(null, '', `#${viewName}`);
    }
  }

  function focusActiveHeading(viewName) {
    const heading = document.getElementById(`p5-panel-heading-${viewName}`);
    if (heading) heading.focus();
  }

  function openSubView(viewName, { silent = false } = {}) {
    if (!['projects', 'skills', 'about', 'contact'].includes(viewName)) return;
    if (!silent) playSfx('confirm');
    setFocusedMenu(viewName, false);

    const runUpdate = () => {
      applySubViewDOM(viewName);
      if (dialogEl && !dialogEl.open) {
        dialogEl.showModal();
      }
    };

    if (!document.startViewTransition || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      runUpdate();
      focusActiveHeading(viewName);
      return;
    }

    const transition = document.startViewTransition(runUpdate);
    transition.finished.finally(() => {
      focusActiveHeading(viewName);
    });
  }

  function closeSubView() {
    if (!dialogEl || !dialogEl.open) return;
    playSfx('back');

    const finishClose = () => {
      dialogEl.close();
      activeSubView = null;
      document.body.setAttribute('data-active-view', 'home');
      if (window.location.hash) {
        history.replaceState(null, '', window.location.pathname + window.location.search);
      }
    };

    if (!document.startViewTransition || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      finishClose();
      return;
    }
    document.startViewTransition(finishClose);
  }

  // =========================================================================
  // Accessible Contact Form Validation (Modern Web Guidance)
  // =========================================================================
  function initContactValidation() {
    if (!contactForm) return;
    const fields = Array.from(contactForm.querySelectorAll('input, textarea'));
    const supportsUserInvalid = CSS.supports('selector(:user-invalid)');
    const dirtyState = new WeakMap();
    const flagged = new WeakSet();
    const announced = new WeakSet();
    let announceTimer = null;
    let announcedField = null;

    const linkError = (el, shown) => {
      const errorId = el.dataset.error;
      if (!errorId) return;
      const ids = (el.getAttribute('aria-describedby') || '')
        .split(/\s+/)
        .filter((id) => id && id !== errorId);
      if (shown) ids.push(errorId);
      if (ids.length) el.setAttribute('aria-describedby', ids.join(' '));
      else el.removeAttribute('aria-describedby');
    };

    const spokenText = (node) => {
      const copy = node.cloneNode(true);
      copy.querySelectorAll('[aria-hidden="true"]').forEach((n) => n.remove());
      copy.querySelectorAll('[role="img"][aria-label]').forEach((n) => {
        n.replaceWith(`${n.getAttribute('aria-label')}: `);
      });
      return copy.textContent.replace(/\s+/g, ' ').trim();
    };

    const announceError = (el) => {
      if (!srAnnouncer) return;
      const errNode = document.getElementById(el.dataset.error);
      if (!errNode) return;
      const label = el.labels?.[0] ? `${spokenText(el.labels[0])}: ` : '';
      clearTimeout(announceTimer);
      srAnnouncer.textContent = '';
      announcedField = el;
      announceTimer = setTimeout(() => {
        srAnnouncer.textContent = label + spokenText(errNode);
      }, 450);
    };

    const syncFieldAria = (el, announce = false) => {
      if (!el.matches?.('input, textarea')) return;
      const isInvalid = supportsUserInvalid
        ? el.matches(':user-invalid')
        : el.classList.contains('user-invalid-fallback');

      if (isInvalid) {
        if (announce && !announced.has(el)) {
          announceError(el);
          announced.add(el);
        }
        el.setAttribute('aria-invalid', 'true');
        linkError(el, true);
        flagged.add(el);
      } else if (flagged.has(el) || el.getAttribute('aria-invalid') !== 'true') {
        el.setAttribute('aria-invalid', 'false');
        linkError(el, false);
        flagged.delete(el);
        announced.delete(el);
        if (announcedField === el && srAnnouncer) {
          clearTimeout(announceTimer);
          srAnnouncer.textContent = '';
        }
      }
    };

    const updateFallback = (el) => {
      const valid = el.validity.valid;
      el.classList.toggle('user-invalid-fallback', !valid);
      el.classList.toggle('user-valid-fallback', valid);
      syncFieldAria(el, !valid);
    };

    // Start all fields cleanly at aria-invalid="false"
    fields.forEach((el) => el.setAttribute('aria-invalid', 'false'));

    contactForm.addEventListener('blur', (e) => {
      const el = e.target;
      if (!el.matches?.('input, textarea')) return;
      if (!supportsUserInvalid) {
        const state = dirtyState.get(el) || { interacted: false, blurred: false };
        state.blurred = true;
        dirtyState.set(el, state);
        if (state.interacted) updateFallback(el);
      } else {
        syncFieldAria(el, true);
      }
    }, true);

    contactForm.addEventListener('input', (e) => {
      const el = e.target;
      if (!el.matches?.('input, textarea')) return;
      if (!supportsUserInvalid) {
        const state = dirtyState.get(el) || { interacted: false, blurred: false };
        state.interacted = true;
        dirtyState.set(el, state);
        if (state.blurred) updateFallback(el);
      } else {
        syncFieldAria(el, false);
      }
    });

    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();

      // Validate all fields on submit attempt
      let firstInvalid = null;
      fields.forEach((el) => {
        if (!el.validity.valid) {
          if (!firstInvalid) firstInvalid = el;
          if (!supportsUserInvalid) {
            dirtyState.set(el, { interacted: true, blurred: true });
            updateFallback(el);
          } else {
            // Force native :user-invalid state via reportValidity or fallback sync
            el.classList.add('user-invalid-fallback');
            el.setAttribute('aria-invalid', 'true');
            linkError(el, true);
            flagged.add(el);
          }
        } else {
          el.classList.remove('user-invalid-fallback');
          syncFieldAria(el, false);
        }
      });

      if (firstInvalid) {
        playSfx('back');
        firstInvalid.focus();
        if (formStatusEl) {
          formStatusEl.textContent = 'Please fix the highlighted fields before dispatching.';
        }
        return;
      }

      const name = document.getElementById('p5-name').value.trim();
      const email = document.getElementById('p5-email').value.trim();
      const message = document.getElementById('p5-message').value.trim();

      playSfx('confirm');
      if (formStatusEl) {
        formStatusEl.textContent = `Calling card ready! Opening your email client to send to ${profile.email}...`;
      }
      showToast('DISPATCHING CALLING CARD');

      const subject = encodeURIComponent(`Portfolio Inquiry from ${name}`);
      const body = encodeURIComponent(`Hi Vedh,\n\n${message}\n\nFrom: ${name} (${email})`);
      window.location.href = `mailto:${profile.email}?subject=${subject}&body=${body}`;

      contactForm.reset();
      fields.forEach((el) => {
        dirtyState.delete(el);
        el.classList.remove('user-invalid-fallback', 'user-valid-fallback');
        el.setAttribute('aria-invalid', 'false');
        linkError(el, false);
      });
    });
  }

  // =========================================================================
  // Event Bindings & Keyboard Navigation
  // =========================================================================
  function initEvents() {
    // Main Menu Banners
    menuBtns.forEach((btn) => {
      btn.addEventListener('mouseenter', () => {
        if (!btn.classList.contains('is-focused')) {
          setFocusedMenu(btn.dataset.view, true);
        }
      });
      btn.addEventListener('focus', () => {
        setFocusedMenu(btn.dataset.view, false);
      });
      btn.addEventListener('click', () => {
        openSubView(btn.dataset.view);
      });
    });

    // Corner Badges
    cornerBadges.forEach((badge) => {
      badge.addEventListener('mouseenter', () => playSfx('hover'));
      badge.addEventListener('click', () => openSubView(badge.dataset.view));
    });

    // Back Button & Native <dialog> Close Event (handles Esc / back gesture cleanly)
    if (backBtn) {
      backBtn.addEventListener('click', closeSubView);
    }

    if (dialogEl) {
      dialogEl.addEventListener('close', () => {
        activeSubView = null;
        document.body.setAttribute('data-active-view', 'home');
        if (window.location.hash) {
          history.replaceState(null, '', window.location.pathname + window.location.search);
        }
      });
    }

    // Sub-Screen Quick Navigation Tabs
    subTabs.forEach((tab) => {
      tab.addEventListener('click', () => {
        const nextView = tab.dataset.subview;
        if (nextView && nextView !== activeSubView) {
          openSubView(nextView);
        }
      });
    });

    // Project Category Filters
    if (filterRow) {
      filterRow.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-filter]');
        if (!btn) return;
        const filter = btn.dataset.filter;
        if (filter === currentFilter) return;
        currentFilter = filter;
        playSfx('hover');
        filterRow.querySelectorAll('[data-filter]').forEach((b) => {
          const active = b.dataset.filter === filter;
          b.classList.toggle('is-active', active);
          b.setAttribute('aria-selected', active ? 'true' : 'false');
        });
        renderProjects(currentFilter);
      });
    }

    // About Portrait Toggle (Persona 5 Art <-> Real Clean-Shaven Photo)
    if (photoToggleBtn && aboutPhotoEl) {
      photoToggleBtn.addEventListener('click', () => {
        showingRealPhoto = !showingRealPhoto;
        playSfx('hover');
        aboutPhotoEl.src = showingRealPhoto ? profile.realPhoto : profile.avatar;
        photoToggleBtn.textContent = showingRealPhoto ? 'SHOW P5 ART' : 'SHOW REAL PHOTO';
      });
    }

    // Copy Email Button
    if (copyEmailBtn) {
      copyEmailBtn.addEventListener('click', async () => {
        playSfx('confirm');
        try {
          await navigator.clipboard.writeText(profile.email);
          showToast('EMAIL COPIED TO CLIPBOARD');
        } catch {
          showToast(profile.email);
        }
      });
    }

    // SFX Toggle
    if (sfxToggleBtn) {
      sfxToggleBtn.addEventListener('click', () => {
        sfxEnabled = !sfxEnabled;
        sfxToggleBtn.setAttribute('aria-pressed', sfxEnabled ? 'true' : 'false');
        sfxToggleBtn.querySelector('span').textContent = sfxEnabled ? 'SFX: ON' : 'SFX: OFF';
        if (sfxEnabled) playSfx('hover');
      });
    }

    // Persona 5 Main Menu Keyboard Arrow Navigation (Up/Down/Enter)
    document.addEventListener('keydown', (e) => {
      if (dialogEl && dialogEl.open) return;
      if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;

      e.preventDefault();
      const idx = menuBtns.findIndex((b) => b.classList.contains('is-focused'));
      const currentIdx = idx >= 0 ? idx : 2; // Default ABOUT
      const nextIdx = e.key === 'ArrowDown'
        ? (currentIdx + 1) % menuBtns.length
        : (currentIdx - 1 + menuBtns.length) % menuBtns.length;
      const nextBtn = menuBtns[nextIdx];
      setFocusedMenu(nextBtn.dataset.view, true);
      nextBtn.focus();
    });

    // Hash Navigation Support
    window.addEventListener('hashchange', () => {
      const hashView = window.location.hash.replace('#', '').toLowerCase();
      if (['projects', 'skills', 'about', 'contact'].includes(hashView)) {
        if (activeSubView !== hashView) openSubView(hashView, { silent: true });
      } else if (dialogEl && dialogEl.open) {
        closeSubView();
      }
    });
  }

  // =========================================================================
  // Boot
  // =========================================================================
  document.addEventListener('DOMContentLoaded', () => {
    renderProjects('all');
    renderSkills();
    renderAboutAndContact();
    initContactValidation();
    initEvents();

    // Default initial landing state matches reference image (ABOUT highlighted white)
    setFocusedMenu('about', false);

    // Open direct hash view if visitor arrived via #projects / #skills / #about / #contact
    const initialHash = window.location.hash.replace('#', '').toLowerCase();
    if (['projects', 'skills', 'about', 'contact'].includes(initialHash)) {
      openSubView(initialHash, { silent: true });
    }
  });
})();
