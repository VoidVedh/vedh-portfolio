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
  const bgThemeBtn = document.getElementById('p5-bg-theme-btn');
  const bgMotionBtn = document.getElementById('p5-bg-motion-btn');
  const bgmPlayBtn = document.getElementById('p5-bgm-play-btn');
  const bgmIconEl = document.getElementById('p5-bgm-icon');
  const bgmTrackEl = document.getElementById('p5-bgm-track');
  const bgmNextBtn = document.getElementById('p5-bgm-next-btn');
  const subBgmBtn = document.getElementById('p5-sub-bgm-btn');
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
  const certListEl = document.getElementById('p5-cert-list');
  const certLightbox = document.getElementById('p5-cert-lightbox');
  const certLightboxTitle = document.getElementById('p5-cert-lightbox-title');
  const certLightboxWebp = document.getElementById('p5-cert-lightbox-webp');
  const certLightboxImg = document.getElementById('p5-cert-lightbox-img');
  const certLightboxMeta = document.getElementById('p5-cert-lightbox-meta');
  const certOpenRaw = document.getElementById('p5-cert-open-raw');
  const certCloseBtn = document.getElementById('p5-cert-close-btn');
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
  let isBgPaused = false;
  let isBgmPlaying = false;
  let currentTrackIndex = 0;
  let bgmTimer = null;
  let bgmStep = 0;
  let bgmMasterGain = null;
  let noiseBuffer = null;
  let audioCtx = null;
  let toastTimer = null;

  const BG_THEMES = [
    { id: 'p5', label: 'BG: P5 RED' },
    { id: 'p3', label: 'BG: P3 BLUE' },
    { id: 'p4', label: 'BG: P4 GOLD' }
  ];
  let currentBgThemeIdx = 0;

  // =========================================================================
  // Shared Web Audio Context & Synthesized Persona 5-Style UI SFX
  // =========================================================================
  function getAudioCtx() {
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
      const linkParts = [];
      if (p.links && p.links.length) {
        p.links.forEach((l) => {
          linkParts.push(`
            <a href="${esc(l.url)}" class="p5-card-link" target="_blank" rel="noopener noreferrer">
              <span>${esc(l.label)}</span>
              <span aria-hidden="true">↗</span>
            </a>
          `);
        });
      }
      if (p.certificate) {
        linkParts.push(`
          <button
            type="button"
            class="p5-card-link p5-cert-trigger"
            data-cert-title="${esc(p.certificate.title)}"
            data-cert-meta="${esc(`${p.certificate.issuer} · ${p.certificate.date}`)}"
            data-cert-webp="${esc(p.certificate.webp)}"
            data-cert-jpg="${esc(p.certificate.jpg)}"
          >
            <span>VIEW CERTIFICATE</span>
            <span aria-hidden="true">↗</span>
          </button>
        `);
      }
      const linksHtml = linkParts.length
        ? linkParts.join('')
        : '<span class="p5-card-no-link">ACADEMIC / LAB ARCHIVE</span>';

      return `
        <article class="p5-project-card${p.ongoing ? ' is-ongoing-card' : ''}">
          <div>
            <div class="p5-card-badges">
              <span class="p5-role-tag">${esc(p.role)}</span>
              <span class="p5-status-tag${p.ongoing ? ' is-ongoing' : ''}">${esc(p.badge)}</span>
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

    if (certListEl && profile.achievements) {
      certListEl.innerHTML = profile.achievements.map((ach) => `
        <article class="p5-cert-card">
          <button
            type="button"
            class="p5-cert-thumb-btn p5-cert-trigger"
            data-cert-title="${esc(ach.title)}"
            data-cert-meta="${esc(`${ach.issuer} · ${ach.date}`)}"
            data-cert-webp="${esc(ach.webp)}"
            data-cert-jpg="${esc(ach.jpg)}"
            aria-label="Inspect full-size certificate: ${esc(ach.title)}"
          >
            <picture>
              <source srcset="${esc(ach.webp)}" type="image/webp">
              <img src="${esc(ach.jpg)}" alt="${esc(ach.title)} Certificate" width="1600" height="1131" loading="lazy">
            </picture>
            <span class="p5-cert-zoom-tag">VIEW FULL SCAN ↗</span>
          </button>
          <div class="p5-cert-info">
            <div class="p5-edu-head">
              <h3 class="p5-edu-degree">${esc(ach.title)}</h3>
              <span class="p5-edu-period">${esc(ach.date)}</span>
            </div>
            <div class="p5-edu-school">${esc(ach.issuer)}</div>
            <p class="p5-edu-notes">${esc(ach.summary)}</p>
          </div>
        </article>
      `).join('');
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

    // Certificate Lightbox (Delegated across Projects & About)
    document.addEventListener('click', (e) => {
      const trigger = e.target.closest('.p5-cert-trigger');
      if (!trigger || !certLightbox) return;
      playSfx('confirm');
      const title = trigger.dataset.certTitle || 'CERTIFICATE';
      const meta = trigger.dataset.certMeta || '';
      const webp = trigger.dataset.certWebp || '';
      const jpg = trigger.dataset.certJpg || '';
      if (certLightboxTitle) certLightboxTitle.textContent = title.toUpperCase();
      if (certLightboxMeta) certLightboxMeta.textContent = meta;
      if (certLightboxWebp) certLightboxWebp.setAttribute('srcset', webp);
      if (certLightboxImg) {
        certLightboxImg.src = jpg;
        certLightboxImg.alt = `${title} Certificate`;
      }
      if (certOpenRaw) certOpenRaw.href = jpg;
      if (!certLightbox.open) certLightbox.showModal();
    });

    if (certCloseBtn && certLightbox) {
      certCloseBtn.addEventListener('click', () => {
        playSfx('back');
        certLightbox.close();
      });
    }

    // Progressive enhancement light-dismiss fallback for browsers without closedby="any"
    if (certLightbox && !('closedBy' in HTMLDialogElement.prototype)) {
      const isOutside = (e, dlg) => {
        const r = dlg.getBoundingClientRect();
        return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
      };
      let pressedOutside = false;
      certLightbox.addEventListener('pointerdown', (e) => {
        pressedOutside = isOutside(e, certLightbox);
      });
      certLightbox.addEventListener('pointerup', (e) => {
        if (pressedOutside && isOutside(e, certLightbox)) {
          playSfx('back');
          certLightbox.close();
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

    // BG Theme Palette Cycler (P5 RED -> P3 BLUE -> P4 GOLD)
    if (bgThemeBtn) {
      bgThemeBtn.addEventListener('click', () => {
        currentBgThemeIdx = (currentBgThemeIdx + 1) % BG_THEMES.length;
        applyBgTheme(BG_THEMES[currentBgThemeIdx].id);
        playSfx('confirm');
        showToast(`THEME: ${BG_THEMES[currentBgThemeIdx].label.replace('BG: ', '')}`);
      });
    }

    // BG Motion Pause/Resume Control (WCAG 2.2.2)
    if (bgMotionBtn) {
      bgMotionBtn.addEventListener('click', () => {
        isBgPaused = !isBgPaused;
        document.body.classList.toggle('is-bg-paused', isBgPaused);
        bgMotionBtn.querySelector('span').textContent = isBgPaused ? 'PLAY BG' : 'PAUSE BG';
        if (isBgPaused) {
          document.documentElement.style.setProperty('--px', '0px');
          document.documentElement.style.setProperty('--py', '0px');
        }
        playSfx('hover');
      });
    }

    // Theme Song Deck Controls (Main Menu + Sub-Screen Synced)
    if (bgmPlayBtn) {
      bgmPlayBtn.addEventListener('click', toggleBgm);
    }
    if (subBgmBtn) {
      subBgmBtn.addEventListener('click', toggleBgm);
    }
    if (bgmNextBtn) {
      bgmNextBtn.addEventListener('click', nextBgmTrack);
    }

    // Subtle 2D Kinetic Background Pointer Parallax (Desktop, Compositor-Only)
    let rafPending = false;
    let targetPx = 0;
    let targetPy = 0;
    window.addEventListener('pointermove', (e) => {
      if (isBgPaused || (dialogEl && dialogEl.open)) return;
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      const nx = (e.clientX / window.innerWidth) - 0.5;
      const ny = (e.clientY / window.innerHeight) - 0.5;
      targetPx = nx * 18;
      targetPy = ny * 14;
      if (!rafPending) {
        rafPending = true;
        requestAnimationFrame(() => {
          document.documentElement.style.setProperty('--px', `${targetPx.toFixed(1)}px`);
          document.documentElement.style.setProperty('--py', `${targetPy.toFixed(1)}px`);
          rafPending = false;
        });
      }
    }, { passive: true });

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
  // Persona 5 Acid-Jazz / Funk Theme Song Synthesizer (Web Audio API)
  // Zero external MP3 dependencies · 3 Original Switchable Loops
  // =========================================================================
  const BGM_TRACKS = [
    {
      name: 'PHANTOM GROOVE · ACID JAZZ',
      bpm: 116,
      swing: 0.14,
      chords: [
        [293.66, 349.23, 440.00, 523.25, 659.25], // Dm9
        [196.00, 293.66, 349.23, 440.00, 587.33], // G13
        [233.08, 293.66, 349.23, 440.00, 523.25], // Bbmaj9
        [220.00, 277.18, 392.00, 523.25, 659.25]  // A7#9
      ],
      chordSteps: [0, 6, 10, 14],
      bass: [
        73.42, 0, 73.42, 110.00, 0, 130.81, 146.83, 0, 130.81, 0, 110.00, 0, 98.00, 0, 87.31, 98.00,
        98.00, 0, 98.00, 146.83, 0, 174.61, 196.00, 0, 174.61, 0, 146.83, 0, 130.81, 0, 110.00, 116.54,
        116.54, 0, 116.54, 174.61, 0, 220.00, 174.61, 0, 146.83, 0, 130.81, 0, 116.54, 0, 110.00, 0,
        110.00, 0, 130.81, 0, 146.83, 0, 164.81, 196.00, 220.00, 0, 196.00, 164.81, 130.81, 0, 98.00, 82.41
      ],
      lead: [
        0, 0, 587.33, 0, 659.25, 0, 698.46, 0, 659.25, 587.33, 523.25, 0, 440.00, 0, 0, 0,
        0, 0, 523.25, 0, 587.33, 0, 659.25, 0, 783.99, 0, 698.46, 0, 659.25, 0, 587.33, 0,
        0, 0, 587.33, 0, 698.46, 0, 880.00, 0, 783.99, 698.46, 659.25, 0, 587.33, 0, 0, 0,
        0, 0, 523.25, 587.33, 659.25, 0, 783.99, 0, 880.00, 0, 783.99, 659.25, 587.33, 0, 523.25, 0
      ],
      leadType: 'triangle',
      energy: 'funk'
    },
    {
      name: 'BENEATH THE CODE · LO-FI JAZZ',
      bpm: 84,
      swing: 0.18,
      chords: [
        [329.63, 392.00, 493.88, 587.33, 739.99], // Em9
        [220.00, 329.63, 392.00, 493.88, 659.25], // A13
        [261.63, 329.63, 392.00, 493.88, 587.33], // Cmaj9
        [246.94, 311.13, 440.00, 523.25, 659.25]  // B7b9
      ],
      chordSteps: [0, 7, 12],
      bass: [
        82.41, 0, 0, 0, 123.47, 0, 0, 98.00, 0, 0, 110.00, 0, 123.47, 0, 98.00, 0,
        110.00, 0, 0, 0, 164.81, 0, 0, 146.83, 0, 0, 130.81, 0, 110.00, 0, 123.47, 0,
        130.81, 0, 0, 0, 164.81, 0, 0, 196.00, 0, 0, 164.81, 0, 146.83, 0, 130.81, 0,
        123.47, 0, 0, 0, 146.83, 0, 0, 164.81, 0, 0, 146.83, 0, 123.47, 0, 98.00, 0
      ],
      lead: [
        0, 0, 0, 0, 659.25, 0, 587.33, 0, 493.88, 0, 0, 0, 587.33, 0, 0, 0,
        0, 0, 0, 0, 739.99, 0, 659.25, 0, 587.33, 0, 0, 0, 493.88, 0, 0, 0,
        0, 0, 0, 0, 587.33, 0, 659.25, 0, 783.99, 0, 0, 0, 659.25, 0, 0, 0,
        0, 0, 0, 0, 587.33, 0, 493.88, 0, 440.00, 0, 0, 0, 493.88, 0, 0, 0
      ],
      leadType: 'sine',
      energy: 'chill'
    },
    {
      name: 'VELVET OVERDRIVE · BATTLE FUNK',
      bpm: 130,
      swing: 0.08,
      chords: [
        [261.63, 311.13, 392.00, 466.16, 587.33], // Cm9
        [349.23, 415.30, 523.25, 622.25, 783.99], // Fm9
        [207.65, 261.63, 311.13, 392.00, 466.16], // Abmaj7
        [196.00, 246.94, 349.23, 466.16, 587.33]  // G7#9
      ],
      chordSteps: [0, 3, 6, 10, 14],
      bass: [
        65.41, 130.81, 65.41, 0, 77.78, 0, 98.00, 116.54, 130.81, 0, 116.54, 98.00, 77.78, 0, 98.00, 0,
        87.31, 174.61, 87.31, 0, 103.83, 0, 130.81, 155.56, 174.61, 0, 155.56, 130.81, 103.83, 0, 98.00, 0,
        103.83, 207.65, 103.83, 0, 130.81, 0, 155.56, 0, 130.81, 0, 116.54, 0, 103.83, 0, 98.00, 0,
        98.00, 196.00, 98.00, 0, 116.54, 0, 123.47, 0, 146.83, 0, 174.61, 146.83, 123.47, 0, 98.00, 73.42
      ],
      lead: [
        523.25, 0, 622.25, 0, 698.46, 0, 783.99, 0, 698.46, 622.25, 587.33, 0, 523.25, 0, 466.16, 0,
        698.46, 0, 783.99, 0, 830.61, 0, 783.99, 0, 698.46, 0, 622.25, 0, 587.33, 0, 523.25, 0,
        622.25, 0, 698.46, 0, 783.99, 0, 932.33, 0, 783.99, 698.46, 622.25, 0, 523.25, 0, 0, 0,
        587.33, 0, 698.46, 0, 783.99, 0, 932.33, 987.77, 1046.5, 0, 932.33, 783.99, 698.46, 0, 587.33, 0
      ],
      leadType: 'sawtooth',
      energy: 'battle'
    }
  ];

  function ensureNoiseBuffer(ctx) {
    if (noiseBuffer && noiseBuffer.sampleRate === ctx.sampleRate) return noiseBuffer;
    const len = Math.floor(ctx.sampleRate * 0.25);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    noiseBuffer = buf;
    return buf;
  }

  function synthKick(ctx, dest, t, vol = 0.28) {
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(140, t);
    osc.frequency.exponentialRampToValueAtTime(42, t + 0.11);
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.18);
    osc.connect(g);
    g.connect(dest);
    osc.start(t);
    osc.stop(t + 0.2);
  }

  function synthSnare(ctx, dest, t, chill = false) {
    const src = ctx.createBufferSource();
    src.buffer = ensureNoiseBuffer(ctx);
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(chill ? 1600 : 2200, t);
    filter.Q.setValueAtTime(1.1, t);
    const g = ctx.createGain();
    g.gain.setValueAtTime(chill ? 0.08 : 0.13, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + (chill ? 0.11 : 0.14));
    src.connect(filter);
    filter.connect(g);
    g.connect(dest);
    src.start(t);
    src.stop(t + 0.16);

    const body = ctx.createOscillator();
    const bg = ctx.createGain();
    body.type = 'triangle';
    body.frequency.setValueAtTime(195, t);
    body.frequency.exponentialRampToValueAtTime(110, t + 0.06);
    bg.gain.setValueAtTime(chill ? 0.06 : 0.11, t);
    bg.gain.exponentialRampToValueAtTime(0.001, t + 0.08);
    body.connect(bg);
    bg.connect(dest);
    body.start(t);
    body.stop(t + 0.09);
  }

  function synthHat(ctx, dest, t, open = false, vol = 0.045) {
    const src = ctx.createBufferSource();
    src.buffer = ensureNoiseBuffer(ctx);
    const filter = ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.setValueAtTime(6800, t);
    const g = ctx.createGain();
    const dur = open ? 0.13 : 0.04;
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    src.connect(filter);
    filter.connect(g);
    g.connect(dest);
    src.start(t);
    src.stop(t + dur + 0.02);
  }

  function synthRhodesChord(ctx, dest, freqs, t, dur, chill = false) {
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(chill ? 1450 : 2100, t);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.001, t);
    g.gain.linearRampToValueAtTime(chill ? 0.065 : 0.055, t + 0.02);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    filter.connect(g);
    g.connect(dest);

    freqs.forEach((f) => {
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, t);
      osc.connect(filter);
      osc.start(t);
      osc.stop(t + dur + 0.03);

      // Electric piano tine harmonic shimmer
      const tine = ctx.createOscillator();
      const tg = ctx.createGain();
      tine.type = 'triangle';
      tine.frequency.setValueAtTime(f * 2, t);
      tg.gain.setValueAtTime(0.18, t);
      tg.gain.exponentialRampToValueAtTime(0.001, t + 0.14);
      tine.connect(tg);
      tg.connect(filter);
      tine.start(t);
      tine.stop(t + 0.16);
    });
  }

  function synthFunkBass(ctx, dest, freq, t, dur, chill = false) {
    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const g = ctx.createGain();
    osc.type = chill ? 'sine' : 'sawtooth';
    osc.frequency.setValueAtTime(freq, t);
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(chill ? 360 : 720, t);
    filter.frequency.exponentialRampToValueAtTime(chill ? 220 : 260, t + dur);
    g.gain.setValueAtTime(0.001, t);
    g.gain.linearRampToValueAtTime(chill ? 0.2 : 0.15, t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    osc.connect(filter);
    filter.connect(g);
    g.connect(dest);
    osc.start(t);
    osc.stop(t + dur + 0.02);
  }

  function synthLeadNote(ctx, dest, freq, t, dur, waveType) {
    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const g = ctx.createGain();
    osc.type = waveType;
    osc.frequency.setValueAtTime(freq, t);
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(waveType === 'sawtooth' ? 1900 : 2400, t);
    g.gain.setValueAtTime(0.001, t);
    g.gain.linearRampToValueAtTime(waveType === 'sawtooth' ? 0.048 : 0.065, t + 0.015);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    osc.connect(filter);
    filter.connect(g);
    g.connect(dest);
    osc.start(t);
    osc.stop(t + dur + 0.02);
  }

  function playBgmStep() {
    if (!isBgmPlaying) return;
    const ctx = getAudioCtx();
    if (!ctx || !bgmMasterGain) return;

    const track = BGM_TRACKS[currentTrackIndex];
    const stepDur = (60 / track.bpm) / 4; // 16th-note duration
    const bar = Math.floor((bgmStep % 64) / 16);
    const inBar = bgmStep % 16;
    const isOff16th = inBar % 2 === 1;
    const swingOffset = isOff16th ? stepDur * track.swing : 0;
    const t = ctx.currentTime + 0.02 + swingOffset;
    const chill = track.energy === 'chill';

    // Drums
    if (track.energy === 'battle') {
      if (inBar === 0 || inBar === 4 || inBar === 8 || inBar === 12 || inBar === 14) synthKick(ctx, bgmMasterGain, t, 0.28);
      if (inBar === 4 || inBar === 12) synthSnare(ctx, bgmMasterGain, t, false);
      if (inBar % 2 === 0) synthHat(ctx, bgmMasterGain, t, inBar === 10, 0.048);
    } else if (track.energy === 'chill') {
      if (inBar === 0 || inBar === 10) synthKick(ctx, bgmMasterGain, t, 0.2);
      if (inBar === 4 || inBar === 12) synthSnare(ctx, bgmMasterGain, t, true);
      if (inBar % 2 === 0) synthHat(ctx, bgmMasterGain, t, inBar === 14, 0.026);
    } else {
      // Classic Persona 5 acid-jazz funk groove
      if (inBar === 0 || inBar === 7 || inBar === 10) synthKick(ctx, bgmMasterGain, t, 0.25);
      if (inBar === 4 || inBar === 12) synthSnare(ctx, bgmMasterGain, t, false);
      if (inBar % 2 === 0 || inBar === 15) synthHat(ctx, bgmMasterGain, t, inBar === 6 || inBar === 14, 0.04);
    }

    // Rhodes Jazz Chords
    if (track.chordSteps.includes(inBar)) {
      synthRhodesChord(ctx, bgmMasterGain, track.chords[bar], t, stepDur * (chill ? 5.5 : 3.2), chill);
    }

    // Bassline
    const bassFreq = track.bass[bgmStep % 64];
    if (bassFreq > 0) {
      synthFunkBass(ctx, bgmMasterGain, bassFreq, t, stepDur * (chill ? 2.6 : 1.7), chill);
    }

    // Melodic Riff
    const leadFreq = track.lead[bgmStep % 64];
    if (leadFreq > 0) {
      synthLeadNote(ctx, bgmMasterGain, leadFreq, t, stepDur * (chill ? 2.4 : 1.8), track.leadType);
    }

    bgmStep = (bgmStep + 1) % 64;
    bgmTimer = setTimeout(playBgmStep, stepDur * 1000);
  }

  function updateBgmUI() {
    const track = BGM_TRACKS[currentTrackIndex];
    document.body.classList.toggle('is-bgm-playing', isBgmPlaying);
    if (bgmTrackEl) bgmTrackEl.textContent = track.name;
    if (bgmIconEl) bgmIconEl.textContent = isBgmPlaying ? '❚❚' : '▶';
    if (bgmPlayBtn) {
      bgmPlayBtn.setAttribute('aria-label', isBgmPlaying ? 'Pause Theme Song' : 'Play Theme Song');
    }
    if (subBgmBtn) {
      subBgmBtn.setAttribute('aria-label', isBgmPlaying ? 'Pause Theme Song' : 'Play Theme Song');
      subBgmBtn.querySelector('span').textContent = isBgmPlaying ? '♪ PAUSE BGM' : '♪ PLAY BGM';
    }
  }

  function startBgm() {
    const ctx = getAudioCtx();
    if (!ctx) return;
    if (!bgmMasterGain) {
      bgmMasterGain = ctx.createGain();
      bgmMasterGain.gain.setValueAtTime(0.65, ctx.currentTime);
      bgmMasterGain.connect(ctx.destination);
    }
    isBgmPlaying = true;
    bgmStep = 0;
    clearTimeout(bgmTimer);
    updateBgmUI();
    playBgmStep();
  }

  function stopBgm() {
    isBgmPlaying = false;
    clearTimeout(bgmTimer);
    bgmTimer = null;
    updateBgmUI();
  }

  function toggleBgm() {
    if (isBgmPlaying) {
      stopBgm();
      playSfx('back');
    } else {
      startBgm();
      showToast(`NOW PLAYING: ${BGM_TRACKS[currentTrackIndex].name.split(' · ')[0]}`);
    }
  }

  function nextBgmTrack() {
    currentTrackIndex = (currentTrackIndex + 1) % BGM_TRACKS.length;
    playSfx('confirm');
    if (isBgmPlaying) {
      clearTimeout(bgmTimer);
      bgmStep = 0;
      updateBgmUI();
      playBgmStep();
    } else {
      startBgm();
    }
    showToast(`TRACK: ${BGM_TRACKS[currentTrackIndex].name.split(' · ')[0]}`);
  }

  function applyBgTheme(themeId) {
    const idx = BG_THEMES.findIndex((t) => t.id === themeId);
    currentBgThemeIdx = idx >= 0 ? idx : 0;
    const theme = BG_THEMES[currentBgThemeIdx];
    document.body.setAttribute('data-bg-theme', theme.id);
    if (bgThemeBtn) bgThemeBtn.querySelector('span').textContent = theme.label;
    try {
      localStorage.setItem('p5_bg_theme', theme.id);
    } catch {}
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

    // Restore saved Persona BG theme (defaults to exact Persona 5 Crimson #E60012)
    let savedBg = 'p5';
    try {
      savedBg = localStorage.getItem('p5_bg_theme') || 'p5';
    } catch {}
    applyBgTheme(savedBg);
    updateBgmUI();

    // Default initial landing state matches reference image (ABOUT highlighted white)
    setFocusedMenu('about', false);

    // Open direct hash view if visitor arrived via #projects / #skills / #about / #contact
    const initialHash = window.location.hash.replace('#', '').toLowerCase();
    if (['projects', 'skills', 'about', 'contact'].includes(initialHash)) {
      openSubView(initialHash, { silent: true });
    }
  });
})();
