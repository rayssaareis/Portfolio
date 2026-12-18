(() => {
  'use strict';

  const root = document.documentElement;
  root.classList.add('js');

  const header = document.querySelector('.site-header');
  const toggle = document.querySelector('.menu-toggle');
  const nav = document.getElementById('nav-principal');
  const navLinks = Array.from(document.querySelectorAll('.nav-link'));
  const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');

  /* ---------- Menu mobile acessível ---------- */

  const setMenu = (open) => {
    if (!toggle || !nav) return;
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
    nav.classList.toggle('is-open', open);
  };

  if (toggle && nav) {
    toggle.addEventListener('click', () => {
      setMenu(toggle.getAttribute('aria-expanded') !== 'true');
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
        setMenu(false);
        toggle.focus();
      }
    });

    document.addEventListener('click', (event) => {
      if (toggle.getAttribute('aria-expanded') !== 'true') return;
      const target = event.target;
      if (target instanceof Element && (target.closest('.menu-toggle') || target.closest('#nav-principal'))) return;
      setMenu(false);
    });

    navLinks.forEach((link) => {
      link.addEventListener('click', () => setMenu(false));
    });

    const desktopQuery = window.matchMedia('(min-width: 861px)');
    desktopQuery.addEventListener('change', (event) => {
      if (event.matches) setMenu(false);
    });
  }

  /* ---------- Estado do cabeçalho ao rolar ---------- */

  const updateHeader = () => {
    if (!header) return;
    header.classList.toggle('is-scrolled', window.scrollY > 12);
  };

  updateHeader();
  window.addEventListener('scroll', updateHeader, { passive: true });

  /* ---------- Navegação ativa por seção ---------- */

  const sectionIds = ['sobre', 'projetos', 'stack', 'contato'];
  const sections = sectionIds.map((id) => document.getElementById(id)).filter(Boolean);

  const setActiveLink = (id) => {
    navLinks.forEach((link) => {
      const active = link.getAttribute('href') === `#${id}`;
      link.classList.toggle('is-active', active);
      if (active) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
  };

  if (sections.length && 'IntersectionObserver' in window) {
    const spy = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) setActiveLink(entry.target.id);
        });
      },
      { rootMargin: '-40% 0px -55% 0px', threshold: 0 }
    );
    sections.forEach((section) => spy.observe(section));
  }

  /* ---------- Revelação suave ao rolar ---------- */

  const revealItems = Array.from(document.querySelectorAll('[data-reveal]'));

  if (revealItems.length && 'IntersectionObserver' in window && !motionQuery.matches) {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const target = entry.target;
            target.classList.add('is-visible');
            observer.unobserve(target);
            /* Libera os hovers depois que a entrada termina (inclui atraso em cascata). */
            window.setTimeout(() => {
              target.classList.remove('reveal-pending');
            }, 1300);
          }
        });
      },
      { rootMargin: '0px 0px -6% 0px', threshold: 0.08 }
    );

    revealItems.forEach((item) => {
      const rect = item.getBoundingClientRect();
      if (rect.top > window.innerHeight * 0.98) {
        item.classList.add('reveal-pending');
        revealObserver.observe(item);
      }
    });

    motionQuery.addEventListener('change', (event) => {
      if (event.matches) {
        revealItems.forEach((item) => item.classList.add('is-visible'));
      }
    });
  }

  /* ---------- Copiar e-mail com feedback acessível ---------- */

  const copyButton = document.querySelector('[data-copy-email]');
  const copyStatus = document.getElementById('copy-status');
  let copyTimer;

  const legacyCopy = (text) => {
    const area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.className = 'visually-hidden';
    document.body.appendChild(area);
    area.select();
    let ok = false;
    try {
      ok = document.execCommand('copy');
    } catch (error) {
      ok = false;
    }
    area.remove();
    return ok;
  };

  if (copyButton && copyStatus) {
    copyButton.addEventListener('click', async () => {
      const email = copyButton.getAttribute('data-copy-email') || '';
      if (!email) return;
      let copied = false;

      try {
        if (navigator.clipboard && window.isSecureContext) {
          await navigator.clipboard.writeText(email);
          copied = true;
        } else {
          copied = legacyCopy(email);
        }
      } catch (error) {
        copied = legacyCopy(email);
      }

      window.clearTimeout(copyTimer);
      copyStatus.textContent = copied
        ? 'E-mail copiado para a área de transferência.'
        : 'Não foi possível copiar automaticamente. Selecione o endereço acima e copie manualmente.';
      copyTimer = window.setTimeout(() => {
        copyStatus.textContent = '';
      }, copied ? 3200 : 6000);
    });
  }

  /* ---------- Ano do rodapé ---------- */

  document.querySelectorAll('[data-current-year]').forEach((node) => {
    node.textContent = String(new Date().getFullYear());
  });

  /* ---------- Carrossel da seção Sobre ---------- */

  const carousel = document.querySelector('[data-carousel]');
  if (carousel) {
    const viewport = carousel.querySelector('[data-carousel-viewport]');
    const slides = Array.from(carousel.querySelectorAll('.carousel-slide'));
    const dots = Array.from(carousel.querySelectorAll('[data-carousel-dot]'));
    const prevBtn = carousel.querySelector('[data-carousel-prev]');
    const nextBtn = carousel.querySelector('[data-carousel-next]');
    const counterEl = carousel.querySelector('[data-carousel-counter]');
    const tagEl = carousel.querySelector('[data-carousel-tag]');
    const captionEl = carousel.querySelector('[data-carousel-caption]');

    const lightbox = document.getElementById('carousel-lightbox');
    const lbImg = document.getElementById('lightbox-img');
    const lbTag = document.getElementById('lightbox-tag');
    const lbCaption = document.getElementById('lightbox-caption');
    const lbPrev = lightbox ? lightbox.querySelector('[data-lightbox-prev]') : null;
    const lbNext = lightbox ? lightbox.querySelector('[data-lightbox-next]') : null;
    const lbClose = lightbox ? lightbox.querySelector('[data-lightbox-close]') : null;

    if (viewport && slides.length) {
      const DRIFT_SPEED = 22;
      const IDLE_DELAY = 2200;

      slides.forEach((slide, idx) => {
        slide.dataset.slideIndex = String(idx);
        const clone = slide.cloneNode(true);
        clone.setAttribute('aria-hidden', 'true');
        clone.dataset.slideIndex = String(idx);
        clone.querySelectorAll('button').forEach((btn) => {
          btn.tabIndex = -1;
          btn.setAttribute('aria-hidden', 'true');
        });
        viewport.appendChild(clone);
      });

      const formatNum = (n) => String(n).padStart(2, '0');
      const totalLabel = formatNum(slides.length);

      let current = 0;
      let lightboxIndex = 0;
      let loopWidth = 0;
      let slideOffsets = [];
      let scrollPos = 0;
      let lastAppliedScroll = 0;
      let inertiaVel = 0;
      let glideRemaining = 0;
      let autoBlend = 0;
      let idleUntil = performance.now() + 900;
      let inView = false;
      let rafId = 0;
      let lastFrameTime = 0;
      let touching = false;
      let expandHover = false;
      let keyboardPause = false;
      let lastTrigger = null;

      let dragActive = false;
      let dragId = -1;
      let dragLastX = 0;
      let dragLastTime = 0;
      let dragVelocity = 0;

      const wrapPos = (pos) => {
        if (loopWidth <= 0) return 0;
        const mod = pos % loopWidth;
        return mod < 0 ? mod + loopWidth : mod;
      };

      const measure = () => {
        const firstOffset = slides[0].offsetLeft;
        const firstClone = viewport.children[slides.length];
        loopWidth = firstClone ? firstClone.offsetLeft - firstOffset : 0;
        slideOffsets = slides.map((s) => s.offsetLeft - firstOffset);
        if (loopWidth > 0) {
          scrollPos = wrapPos(scrollPos);
          viewport.scrollLeft = scrollPos;
          lastAppliedScroll = viewport.scrollLeft;
        }
      };

      const pauseDrift = (delay = IDLE_DELAY) => {
        idleUntil = Math.max(idleUntil, performance.now() + delay);
        autoBlend = 0;
      };

      const syncLightbox = (idx) => {
        if (!lightbox || !lbImg) return;
        const slide = slides[idx];
        const img = slide.querySelector('.carousel-img');
        if (!img) return;
        lightboxIndex = idx;
        lbImg.src = img.currentSrc || img.getAttribute('src') || '';
        lbImg.alt = img.alt || '';
        if (lbTag) lbTag.textContent = slide.dataset.tag || '';
        if (lbCaption) lbCaption.textContent = slide.dataset.caption || img.alt || '';
      };

      const updateMeta = (idx) => {
        if (idx === current && counterEl && counterEl.textContent) return;
        current = idx;
        const slide = slides[idx];
        if (counterEl) counterEl.textContent = `${formatNum(idx + 1)} / ${totalLabel}`;
        if (tagEl) tagEl.textContent = slide.dataset.tag || '';
        if (captionEl) captionEl.textContent = slide.dataset.caption || '';

        dots.forEach((dot, i) => {
          const active = i === idx;
          dot.classList.toggle('is-active', active);
          if (active) dot.setAttribute('aria-current', 'true');
          else dot.removeAttribute('aria-current');
        });
      };

      const detectActiveSlide = () => {
        if (!slideOffsets.length || loopWidth <= 0) return;
        const probe = wrapPos(scrollPos + Math.min(56, viewport.clientWidth * 0.14));
        let active = 0;
        for (let i = 0; i < slideOffsets.length; i += 1) {
          if (probe >= slideOffsets[i]) active = i;
          else break;
        }
        updateMeta(active);
      };

      const glideToIndex = (index) => {
        const targetIdx = ((index % slides.length) + slides.length) % slides.length;
        updateMeta(targetIdx);
        if (loopWidth <= 0 || !slideOffsets.length) return;
        const targetOffset = slideOffsets[targetIdx];
        let delta = targetOffset - scrollPos;
        if (delta > loopWidth / 2) delta -= loopWidth;
        if (delta < -loopWidth / 2) delta += loopWidth;
        inertiaVel = 0;
        glideRemaining = motionQuery.matches ? 0 : delta;
        if (motionQuery.matches) {
          scrollPos = wrapPos(targetOffset);
          viewport.scrollLeft = scrollPos;
          lastAppliedScroll = viewport.scrollLeft;
        }
        pauseDrift();
      };

      const tick = (now) => {
        if (!inView || document.hidden) {
          rafId = 0;
          return;
        }

        const dt = lastFrameTime ? Math.min(0.05, Math.max(0.001, (now - lastFrameTime) / 1000)) : 0.016;
        lastFrameTime = now;

        if (!dragActive && !touching && loopWidth > 0) {
          let moved = false;

          if (Math.abs(glideRemaining) > 0.4) {
            const step = glideRemaining * (1 - Math.exp(-9 * dt));
            scrollPos = wrapPos(scrollPos + step);
            glideRemaining -= step;
            if (Math.abs(glideRemaining) <= 0.4) glideRemaining = 0;
            moved = true;
          } else if (Math.abs(inertiaVel) > 6) {
            scrollPos = wrapPos(scrollPos + inertiaVel * dt);
            inertiaVel *= Math.exp(-5.2 * dt);
            if (Math.abs(inertiaVel) <= 6) inertiaVel = 0;
            moved = true;
          } else if (
            !motionQuery.matches &&
            !expandHover &&
            !keyboardPause &&
            !(lightbox && lightbox.open) &&
            now >= idleUntil
          ) {
            autoBlend = Math.min(1, autoBlend + dt * 1.1);
            scrollPos = wrapPos(scrollPos + DRIFT_SPEED * autoBlend * dt);
            moved = true;
          } else {
            autoBlend = Math.max(0, autoBlend - dt * 3);
          }

          if (moved) {
            viewport.scrollLeft = scrollPos;
            lastAppliedScroll = viewport.scrollLeft;
            detectActiveSlide();
          }
        }

        rafId = window.requestAnimationFrame(tick);
      };

      const startLoop = () => {
        if (rafId || !inView || document.hidden) return;
        lastFrameTime = performance.now();
        rafId = window.requestAnimationFrame(tick);
      };

      const stopLoop = () => {
        if (!rafId) return;
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      };

      if (prevBtn) {
        prevBtn.addEventListener('click', () => glideToIndex(current - 1));
      }

      if (nextBtn) {
        nextBtn.addEventListener('click', () => glideToIndex(current + 1));
      }

      dots.forEach((dot, idx) => {
        dot.addEventListener('click', () => glideToIndex(idx));
      });

      viewport.addEventListener('scroll', () => {
        if (dragActive) return;
        if (Math.abs(viewport.scrollLeft - lastAppliedScroll) <= 2) return;
        scrollPos = wrapPos(viewport.scrollLeft);
        lastAppliedScroll = viewport.scrollLeft;
        glideRemaining = 0;
        inertiaVel = 0;
        pauseDrift();
        detectActiveSlide();
      }, { passive: true });

      viewport.addEventListener('touchstart', () => {
        touching = true;
        glideRemaining = 0;
        inertiaVel = 0;
        if (loopWidth > viewport.clientWidth && viewport.scrollLeft < 4) {
          const shifted = loopWidth + viewport.scrollLeft;
          viewport.scrollLeft = shifted;
          lastAppliedScroll = viewport.scrollLeft;
        }
        pauseDrift();
      }, { passive: true });

      const endTouch = () => {
        touching = false;
        scrollPos = wrapPos(viewport.scrollLeft);
        pauseDrift();
      };

      viewport.addEventListener('touchend', endTouch, { passive: true });
      viewport.addEventListener('touchcancel', endTouch, { passive: true });

      const finishDrag = (event) => {
        if (!dragActive || event.pointerId !== dragId) return;
        dragActive = false;
        viewport.classList.remove('is-dragging');
        if (viewport.hasPointerCapture(dragId)) {
          viewport.releasePointerCapture(dragId);
        }
        dragId = -1;

        if (performance.now() - dragLastTime < 90) {
          inertiaVel = Math.max(-1400, Math.min(1400, dragVelocity * 1000));
        } else {
          inertiaVel = 0;
        }
        pauseDrift();
      };

      viewport.addEventListener('pointerdown', (event) => {
        if (event.pointerType === 'touch') return;
        if (event.button !== 0) return;
        keyboardPause = false;
        if (event.target instanceof Element && event.target.closest('button')) return;

        dragActive = true;
        dragId = event.pointerId;
        dragLastX = event.clientX;
        dragLastTime = performance.now();
        dragVelocity = 0;
        inertiaVel = 0;
        glideRemaining = 0;

        viewport.classList.add('is-dragging');
        viewport.setPointerCapture(dragId);
        pauseDrift();
      });

      viewport.addEventListener('pointermove', (event) => {
        if (!dragActive || event.pointerId !== dragId) return;
        const now = performance.now();
        const dt = Math.max(1, now - dragLastTime);
        const dx = event.clientX - dragLastX;
        const instVel = -dx / dt;
        dragVelocity = dragVelocity * 0.65 + instVel * 0.35;
        dragLastX = event.clientX;
        dragLastTime = now;

        scrollPos = wrapPos(scrollPos - dx);
        viewport.scrollLeft = scrollPos;
        lastAppliedScroll = viewport.scrollLeft;
        detectActiveSlide();
      });

      viewport.addEventListener('pointerup', finishDrag);
      viewport.addEventListener('pointercancel', finishDrag);
      viewport.addEventListener('dragstart', (event) => event.preventDefault());

      viewport.addEventListener('keydown', (event) => {
        keyboardPause = true;
        if (event.key === 'ArrowLeft') {
          event.preventDefault();
          glideToIndex(current - 1);
        } else if (event.key === 'ArrowRight') {
          event.preventDefault();
          glideToIndex(current + 1);
        }
      });

      carousel.querySelectorAll('.carousel-expand').forEach((btn) => {
        btn.addEventListener('pointerenter', () => {
          expandHover = true;
        });
        btn.addEventListener('pointerleave', () => {
          expandHover = false;
          pauseDrift(900);
        });
      });

      carousel.addEventListener('pointerdown', () => {
        keyboardPause = false;
      });

      carousel.addEventListener('focusin', (event) => {
        if (event.target instanceof Element && event.target.matches(':focus-visible')) {
          keyboardPause = true;
        }
        pauseDrift();
      });

      carousel.addEventListener('focusout', (event) => {
        const next = event.relatedTarget;
        if (!(next instanceof Node) || !carousel.contains(next)) {
          keyboardPause = false;
        }
        pauseDrift(900);
      });

      window.addEventListener('resize', measure);
      viewport.querySelectorAll('.carousel-img').forEach((img) => {
        if (!img.complete) img.addEventListener('load', measure, { once: true });
      });

      document.addEventListener('visibilitychange', () => {
        if (document.hidden) stopLoop();
        else startLoop();
      });

      if ('IntersectionObserver' in window) {
        const observer = new IntersectionObserver(
          (entries) => {
            inView = entries.some((entry) => entry.isIntersecting);
            if (inView) startLoop();
            else stopLoop();
          },
          { threshold: 0.1 }
        );
        observer.observe(carousel);
      } else {
        inView = true;
        startLoop();
      }

      if (lightbox && typeof lightbox.showModal === 'function') {
        viewport.addEventListener('click', (event) => {
          const target = event.target;
          if (!(target instanceof Element)) return;
          const trigger = target.closest('[data-carousel-zoom]');
          if (!trigger) return;
          const slide = trigger.closest('.carousel-slide');
          const idx = slide ? Number(slide.dataset.slideIndex || 0) : 0;
          lastTrigger = trigger;
          syncLightbox(idx);
          pauseDrift();
          lightbox.showModal();
        });

        if (lbPrev) {
          lbPrev.addEventListener('click', () => {
            const next = (lightboxIndex - 1 + slides.length) % slides.length;
            syncLightbox(next);
            glideToIndex(next);
          });
        }

        if (lbNext) {
          lbNext.addEventListener('click', () => {
            const next = (lightboxIndex + 1) % slides.length;
            syncLightbox(next);
            glideToIndex(next);
          });
        }

        if (lbClose) {
          lbClose.addEventListener('click', () => lightbox.close());
        }

        lightbox.addEventListener('click', (event) => {
          if (event.target === lightbox) lightbox.close();
        });

        lightbox.addEventListener('keydown', (event) => {
          if (event.key === 'ArrowLeft') {
            event.preventDefault();
            const next = (lightboxIndex - 1 + slides.length) % slides.length;
            syncLightbox(next);
            glideToIndex(next);
          } else if (event.key === 'ArrowRight') {
            event.preventDefault();
            const next = (lightboxIndex + 1) % slides.length;
            syncLightbox(next);
            glideToIndex(next);
          }
        });

        lightbox.addEventListener('close', () => {
          if (lastTrigger instanceof HTMLElement) lastTrigger.focus();
          pauseDrift(1200);
        });
      }

      measure();
      updateMeta(0);
    }
  }

  /* ---------- Desintegração do retrato: Simplex Noise ---------- */

  const fxStage = document.querySelector('.hero-stage');
  const fxFigure = document.querySelector('.hero-figure');
  const fxCanvas = document.querySelector('.fx-dis');
  const fxBase = document.querySelector('.hero-figure > picture img');
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
  const fxContext = fxCanvas ? fxCanvas.getContext('2d') : null;

  const FX_PAD = 44;
  const FX_DPR_CAP = 2;
  const MAX_PARTICLES = 1400;

  const K_TILE = 0;
  const K_CHIP = 1;
  const K_GLOW = 4;

  /* Dispersão orgânica guiada por um campo de fluxo Simplex Noise 3D. */
  const FX_MODE = {
    cols: 104,
    radius: 0.3,
    density: 0.58,
    falloff: 0.86,
    scanScale: 1.1,
    pulse: 0.075,
    maxPerScan: 12,
    delay: 0.12,
    life: [1.8, 3.1],
    speed: [18, 42],
    lift: 6,
    drift: 5,
    drag: 1.15,
    turb: 0,
    shrink: 0.42,
    sizeVar: 0.9,
    spin: 2.2,
    heal: 0.82,
    dust: 0.5,
    dustLife: [0.9, 2],
    depths: true,
    aspect: [0.8, 1.45],
    glow: 0.2,
    glowAlpha: 0.5,
    pointerPush: 0.1,
    flow: { freq: 0.0075, speed: 46, resp: 2.6, time: 0.42 },
  };

  const fx = {
    active: false,
    cfg: FX_MODE,
    hover: false,
    pointer: { x: 0, y: 0, vx: 0, vy: 0, last: 0, has: false },
    queue: [],
    lastPulse: 0,
    W: 0,
    dpr: 1,
    cw: 0,
    ch: 0,
    cols: 0,
    cell: 0,
    samples: null,
    srcCanvas: null,
    stillCanvas: null,
    particles: [],
    pool: [],
    holes: new Set(),
    holeFrom: null,
    holeUntil: null,
    glows: [],
    running: false,
    frame: 0,
    lastTick: 0,
  };

  const rand = (a, b) => a + Math.random() * (b - a);
  const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
  const smooth = (v) => {
    const c = clamp01(v);
    return c * c * (3 - 2 * c);
  };
  const hash2 = (ix, iy) => {
    let h = (ix * 374761393 + iy * 668265263) | 0;
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  };
  const vnoise = (x, y) => {
    const ix = Math.floor(x);
    const iy = Math.floor(y);
    const fxr = x - ix;
    const fyr = y - iy;
    const ux = fxr * fxr * (3 - 2 * fxr);
    const uy = fyr * fyr * (3 - 2 * fyr);
    const a = hash2(ix, iy);
    const b = hash2(ix + 1, iy);
    const c = hash2(ix, iy + 1);
    const d = hash2(ix + 1, iy + 1);
    return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy;
  };

  /* ---------- Simplex Noise 3D (Gustavson) para o fluxo orgânico ---------- */

  const SIMPLEX = (() => {
    const p = new Uint8Array(256);
    for (let i = 0; i < 256; i += 1) p[i] = i;
    let state = 0x9e3779b9;
    const rnd = () => {
      state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
      return state / 4294967296;
    };
    for (let i = 255; i > 0; i -= 1) {
      const j = Math.floor(rnd() * (i + 1));
      const tmp = p[i];
      p[i] = p[j];
      p[j] = tmp;
    }
    const perm = new Uint8Array(512);
    const permMod12 = new Uint8Array(512);
    for (let i = 0; i < 512; i += 1) {
      perm[i] = p[i & 255];
      permMod12[i] = perm[i] % 12;
    }
    return { perm, permMod12 };
  })();

  const GRAD3 = new Float32Array([
    1, 1, 0, -1, 1, 0, 1, -1, 0, -1, -1, 0,
    1, 0, 1, -1, 0, 1, 1, 0, -1, -1, 0, -1,
    0, 1, 1, 0, -1, 1, 0, 1, -1, 0, -1, -1,
  ]);
  const F3 = 1 / 3;
  const G3 = 1 / 6;

  const snoise3 = (xin, yin, zin) => {
    const perm = SIMPLEX.perm;
    const permMod12 = SIMPLEX.permMod12;
    const s = (xin + yin + zin) * F3;
    const i = Math.floor(xin + s);
    const j = Math.floor(yin + s);
    const k = Math.floor(zin + s);
    const t = (i + j + k) * G3;
    const x0 = xin - (i - t);
    const y0 = yin - (j - t);
    const z0 = zin - (k - t);
    let i1;
    let j1;
    let k1;
    let i2;
    let j2;
    let k2;
    if (x0 >= y0) {
      if (y0 >= z0) {
        i1 = 1; j1 = 0; k1 = 0; i2 = 1; j2 = 1; k2 = 0;
      } else if (x0 >= z0) {
        i1 = 1; j1 = 0; k1 = 0; i2 = 1; j2 = 0; k2 = 1;
      } else {
        i1 = 0; j1 = 0; k1 = 1; i2 = 1; j2 = 0; k2 = 1;
      }
    } else if (y0 < z0) {
      i1 = 0; j1 = 0; k1 = 1; i2 = 0; j2 = 1; k2 = 1;
    } else if (x0 < z0) {
      i1 = 0; j1 = 1; k1 = 0; i2 = 0; j2 = 1; k2 = 1;
    } else {
      i1 = 0; j1 = 1; k1 = 0; i2 = 1; j2 = 1; k2 = 0;
    }
    const x1 = x0 - i1 + G3;
    const y1 = y0 - j1 + G3;
    const z1 = z0 - k1 + G3;
    const x2 = x0 - i2 + 2 * G3;
    const y2 = y0 - j2 + 2 * G3;
    const z2 = z0 - k2 + 2 * G3;
    const x3 = x0 - 1 + 3 * G3;
    const y3 = y0 - 1 + 3 * G3;
    const z3 = z0 - 1 + 3 * G3;
    const ii = i & 255;
    const jj = j & 255;
    const kk = k & 255;
    let n0 = 0;
    let n1 = 0;
    let n2 = 0;
    let n3 = 0;
    let t0 = 0.6 - x0 * x0 - y0 * y0 - z0 * z0;
    if (t0 > 0) {
      const gi0 = permMod12[ii + perm[jj + perm[kk]]] * 3;
      t0 *= t0;
      n0 = t0 * t0 * (GRAD3[gi0] * x0 + GRAD3[gi0 + 1] * y0 + GRAD3[gi0 + 2] * z0);
    }
    let t1 = 0.6 - x1 * x1 - y1 * y1 - z1 * z1;
    if (t1 > 0) {
      const gi1 = permMod12[ii + i1 + perm[jj + j1 + perm[kk + k1]]] * 3;
      t1 *= t1;
      n1 = t1 * t1 * (GRAD3[gi1] * x1 + GRAD3[gi1 + 1] * y1 + GRAD3[gi1 + 2] * z1);
    }
    let t2 = 0.6 - x2 * x2 - y2 * y2 - z2 * z2;
    if (t2 > 0) {
      const gi2 = permMod12[ii + i2 + perm[jj + j2 + perm[kk + k2]]] * 3;
      t2 *= t2;
      n2 = t2 * t2 * (GRAD3[gi2] * x2 + GRAD3[gi2 + 1] * y2 + GRAD3[gi2 + 2] * z2);
    }
    let t3 = 0.6 - x3 * x3 - y3 * y3 - z3 * z3;
    if (t3 > 0) {
      const gi3 = permMod12[ii + 1 + perm[jj + 1 + perm[kk + 1]]] * 3;
      t3 *= t3;
      n3 = t3 * t3 * (GRAD3[gi3] * x3 + GRAD3[gi3 + 1] * y3 + GRAD3[gi3 + 2] * z3);
    }
    return 32 * (n0 + n1 + n2 + n3);
  };

  /* curl noise 2D amostrado de um potencial 3D (fluxo contínuo e orgânico) */
  const curlAt = (x, y, time, seed, freq) => {
    const e = 1.4;
    const nx = x * freq;
    const ny = y * freq;
    const nz = time + seed * 0.55;
    const px1 = snoise3(nx + e * freq, ny, nz);
    const px0 = snoise3(nx - e * freq, ny, nz);
    const py1 = snoise3(nx, ny + e * freq, nz);
    const py0 = snoise3(nx, ny - e * freq, nz);
    return [(py1 - py0) / (2 * e * freq), -(px1 - px0) / (2 * e * freq)];
  };

  const buildGlows = () => {
    if (fx.glows.length) return;
    const colors = ['221,214,254', '196,181,253', '167,139,250', '245,243,255', '124,58,237'];
    colors.forEach((rgb) => {
      const c = document.createElement('canvas');
      c.width = 32;
      c.height = 32;
      const g = c.getContext('2d');
      const grd = g.createRadialGradient(16, 16, 0, 16, 16, 16);
      grd.addColorStop(0, `rgba(${rgb}, 0.95)`);
      grd.addColorStop(0.35, `rgba(${rgb}, 0.5)`);
      grd.addColorStop(1, `rgba(${rgb}, 0)`);
      g.fillStyle = grd;
      g.fillRect(0, 0, 32, 32);
      fx.glows.push(c);
    });
  };

  const clearParticles = () => {
    fx.particles.length = 0;
    fx.pool.length = 0;
    fx.holes.clear();
    fx.queue.length = 0;
  };

  const acquire = () => (fx.pool.length ? fx.pool.pop() : {});

  const releaseParticle = (index) => {
    const p = fx.particles[index];
    const last = fx.particles.pop();
    if (index < fx.particles.length) fx.particles[index] = last;
    fx.pool.push(p);
  };

  /* ---------- Camadas de imagem e amostragem ---------- */

  const buildSamples = () => {
    const cols = fx.cfg.cols;
    fx.cols = cols;
    fx.cell = fx.W / cols;
    const cv = document.createElement('canvas');
    cv.width = cols;
    cv.height = cols;
    const cx = cv.getContext('2d', { willReadFrequently: true });
    cx.imageSmoothingEnabled = true;
    cx.imageSmoothingQuality = 'high';
    cx.drawImage(fxBase, 0, 0, cols, cols);
    const data = cx.getImageData(0, 0, cols, cols).data;
    const n = cols * cols;
    const R = new Float32Array(n);
    const G = new Float32Array(n);
    const B = new Float32Array(n);
    const A = new Float32Array(n);
    const L = new Float32Array(n);
    for (let i = 0; i < n; i += 1) {
      const o = i * 4;
      const a = data[o + 3] / 255;
      const r = data[o];
      const g = data[o + 1];
      const b = data[o + 2];
      R[i] = r;
      G[i] = g;
      B[i] = b;
      A[i] = a;
      L[i] = ((0.2126 * r + 0.7152 * g + 0.0722 * b) / 255) * a;
    }
    fx.samples = { R, G, B, A, L };
    fx.holeFrom = new Float64Array(n);
    fx.holeUntil = new Float64Array(n);
  };

  const buildAll = () => {
    if (!fxStage || !fxFigure || !fxCanvas || !fxContext || !fxBase || !fxBase.naturalWidth) return false;
    const W = fxFigure.offsetWidth || fxFigure.getBoundingClientRect().width;
    if (!W) return false;
    fx.W = W;
    fx.dpr = Math.min(window.devicePixelRatio || 1, FX_DPR_CAP);
    fx.cw = Math.round((W + FX_PAD * 2) * fx.dpr);
    fx.ch = fx.cw;
    fxCanvas.width = fx.cw;
    fxCanvas.height = fx.ch;

    /* retrato sem sombra (fonte dos fragmentos) */
    const src = document.createElement('canvas');
    src.width = fx.cw;
    src.height = fx.ch;
    const sctx = src.getContext('2d');
    sctx.setTransform(fx.dpr, 0, 0, fx.dpr, 0, 0);
    sctx.drawImage(fxBase, FX_PAD, FX_PAD, W, W);
    fx.srcCanvas = src;

    /* silhueta para as sombras projetadas */
    const mask = document.createElement('canvas');
    mask.width = fx.cw;
    mask.height = fx.ch;
    const mctx = mask.getContext('2d');
    mctx.drawImage(src, 0, 0);
    mctx.globalCompositeOperation = 'source-in';
    mctx.fillStyle = '#000';
    mctx.fillRect(0, 0, fx.cw, fx.ch);

    /* retrato + sombra (camada estática) */
    const still = document.createElement('canvas');
    still.width = fx.cw;
    still.height = fx.ch;
    const st = still.getContext('2d');
    st.shadowColor = 'rgba(2, 4, 12, 0.276)';
    st.shadowBlur = 10 * fx.dpr;
    st.shadowOffsetX = -8 * fx.dpr;
    st.shadowOffsetY = 10 * fx.dpr;
    st.drawImage(mask, 0, 0);
    st.shadowColor = 'rgba(2, 4, 12, 0.156)';
    st.shadowBlur = 32 * fx.dpr;
    st.shadowOffsetX = -18 * fx.dpr;
    st.shadowOffsetY = 24 * fx.dpr;
    st.drawImage(mask, 0, 0);
    st.shadowColor = 'transparent';
    st.shadowBlur = 0;
    st.shadowOffsetX = 0;
    st.shadowOffsetY = 0;
    st.drawImage(src, 0, 0);
    fx.stillCanvas = still;

    buildSamples();
    clearParticles();
    render(performance.now() / 1000);
    return true;
  };

  /* ---------- Partículas ---------- */

  const spawnChip = (x, y, ang, sp, rgb, birth, life, z) => {
    if (fx.particles.length >= MAX_PARTICLES) return;
    const p = acquire();
    p.kind = K_CHIP;
    p.birth = birth;
    p.life = life;
    p.age = 0;
    const a = ang + rand(-0.9, 0.9);
    p.vx = Math.cos(a) * sp + rand(-14, 14);
    p.vy = Math.sin(a) * sp + rand(-14, 14) - rand(2, 10);
    p.x = x;
    p.y = y;
    p.ox = x;
    p.oy = y;
    p.z = z;
    p.size = rand(1.3, 3.2) * (0.7 + 0.5 * z);
    p.fill = `rgb(${rgb})`;
    p.rot = 0;
    p.vr = 0;
    p.seed = Math.random();
    p.alpha = rand(0.55, 0.95) * (0.55 + 0.45 * z);
    p.shrink = 0.45;
    p.aspect = 1;
    p.glow = 0;
    p.holeIdx = -1;
    p.broke = true;
    p.trail = 0;
    p.rgb = rgb;
    fx.particles.push(p);
  };

  const spawnGlow = (x, y, ang, sp, birth, life, z) => {
    if (fx.particles.length >= MAX_PARTICLES) return;
    const p = acquire();
    p.kind = K_GLOW;
    p.birth = birth;
    p.life = life;
    p.age = 0;
    p.vx = Math.cos(ang) * sp + rand(-6, 6);
    p.vy = Math.sin(ang) * sp - rand(2, 12);
    p.x = x;
    p.y = y;
    p.ox = x;
    p.oy = y;
    p.z = z;
    p.size = rand(4, 11) * (0.6 + 0.6 * z);
    const roll = Math.random();
    p.glow = roll < 0.45 ? 1 : roll < 0.7 ? 0 : roll < 0.86 ? 3 : 2;
    p.rot = 0;
    p.vr = 0;
    p.seed = Math.random();
    p.alpha = rand(0.24, 0.52) * (fx.cfg && fx.cfg.glowAlpha ? fx.cfg.glowAlpha : 1);
    p.shrink = 0;
    p.aspect = 1;
    p.holeIdx = -1;
    p.broke = true;
    p.trail = 0;
    p.rgb = '196,181,253';
    fx.particles.push(p);
  };

  const emitTile = (i, j, cx, cy, dx, dy, d, pvx, pvy, now) => {
    const cfg = fx.cfg;
    const cell = fx.cell;
    const dpr = fx.dpr;
    const s = fx.samples;
    const idx = j * fx.cols + i;
    const n = vnoise(i * 0.23 + 1.7, j * 0.23 + 4.9);
    const R = cfg.radius * fx.W;
    const rel = Math.min(1, d / R);
    const delay = cfg.delay * (0.2 + 0.8 * rel) * (0.3 + 1.2 * n) * rand(0.65, 1.25);
    const birth = now + delay;
    const z = cfg.depths ? 0.25 + 0.75 * Math.pow(Math.random(), 0.9) : 1;
    const life = rand(cfg.life[0], cfg.life[1]) * (cfg.depths ? 0.72 + 0.4 * z : 1);

    fx.holeFrom[idx] = birth;
    fx.holeUntil[idx] = birth + life * cfg.heal;
    fx.holes.add(idx);

    const rgb = `${Math.round(s.R[idx])},${Math.round(s.G[idx])},${Math.round(s.B[idx])}`;
    const p = acquire();
    p.kind = K_TILE;
    p.birth = birth;
    p.life = life;
    p.age = 0;
    p.z = z;
    const depthSize = cfg.depths ? 0.58 + 0.72 * z : 1;
    const sizeMul = rand(1 - cfg.sizeVar * 0.32, 1 + cfg.sizeVar * 0.5) * depthSize;
    p.size = cell * sizeMul;
    p.aspect = cfg.aspect ? rand(cfg.aspect[0], cfg.aspect[1]) : 1;
    const inner = rand(0, 0.28);
    p.sx = (FX_PAD + (i + inner * 0.5) * cell) * dpr;
    p.sy = (FX_PAD + (j + inner * 0.5) * cell) * dpr;
    p.sw = Math.max(2, cell * (1 - inner) * dpr);
    p.sh = p.sw;
    p.ox = cx;
    p.oy = cy;
    p.x = cx + rand(-0.8, 0.8);
    p.y = cy + rand(-0.8, 0.8);
    const ang = Math.atan2(dy, dx) + rand(-0.55, 0.55);
    const sp = rand(cfg.speed[0], cfg.speed[1]) * (cfg.depths ? 0.5 + 0.62 * z : 1);
    const push = cfg.pointerPush || 0;
    const pvxC = Math.max(-1200, Math.min(1200, pvx || 0));
    const pvyC = Math.max(-1200, Math.min(1200, pvy || 0));
    const seed = Math.random();
    p.vx = Math.cos(ang) * sp + pvxC * push * rand(0.4, 1) + rand(-10, 10);
    p.vy = Math.sin(ang) * sp * 0.82 - rand(4, cfg.lift || 16) + pvyC * push * 0.7 + rand(-10, 10);
    if (cfg.flow) {
      const fl = curlAt(cx, cy, birth * cfg.flow.time, seed, cfg.flow.freq);
      const fm = cfg.flow.speed * (0.45 + 0.55 * z);
      p.vx += fl[0] * fm;
      p.vy += fl[1] * fm;
    }
    p.rot = rand(0, Math.PI * 2);
    p.vr = rand(-1, 1) * cfg.spin * (0.45 + 0.75 * z);
    p.seed = seed;
    p.alpha = (cfg.depths ? 0.5 + 0.5 * z : 1) * rand(0.82, 1);
    p.shrink = cfg.shrink * rand(0.82, 1.15);
    p.glow = 0;
    p.holeIdx = idx;
    p.broke = false;
    p.trail = 0;
    p.rgb = rgb;
    fx.particles.push(p);

    if (cfg.dust && Math.random() < cfg.dust) {
      const count = 1 + (Math.random() < 0.35 ? 1 : 0);
      for (let k = 0; k < count; k += 1) {
        spawnChip(
          cx + rand(-cell / 2, cell / 2),
          cy + rand(-cell / 2, cell / 2),
          ang,
          sp * rand(0.8, 1.5),
          rgb,
          birth + rand(0, 0.05),
          rand(cfg.dustLife[0], cfg.dustLife[1]) * (cfg.depths ? 0.6 + 0.5 * z : 1),
          z
        );
      }
    }
    if (cfg.glow && Math.random() < cfg.glow) {
      spawnGlow(cx, cy, ang, sp * rand(0.25, 0.6), birth + delay * rand(0.3, 1), rand(cfg.dustLife[0], cfg.dustLife[1]) * 1.15, z);
    }
  };

  /* ---------- Varredura orgânica ao redor do ponteiro ---------- */

  const releaseScan = (px, py, pvx, pvy, now, strengthMul) => {
    const cfg = fx.cfg;
    if (!fx.samples || !fx.cols) return;
    const cols = fx.cols;
    const cell = fx.cell;
    const W = fx.W;
    const R = cfg.radius * W;
    const maxR = R * 1.18;
    const i0 = Math.max(0, Math.floor((px - maxR) / cell));
    const i1 = Math.min(cols - 1, Math.ceil((px + maxR) / cell));
    const j0 = Math.max(0, Math.floor((py - maxR) / cell));
    const j1 = Math.min(cols - 1, Math.ceil((py + maxR) / cell));
    if (i1 < i0 || j1 < j0) return;
    const samples = fx.samples;
    const cand = [];
    for (let j = j0; j <= j1; j += 1) {
      for (let i = i0; i <= i1; i += 1) {
        const idx = j * cols + i;
        const cx = (i + 0.5) * cell;
        const cy = (j + 0.5) * cell;
        const dx = cx - px;
        const dy = cy - py;
        const d2 = dx * dx + dy * dy;
        if (d2 > maxR * maxR) continue;
        if (samples.A[idx] < 0.14) continue;
        if (fx.holeUntil[idx] > now) continue;
        const d = Math.sqrt(d2);
        const n = vnoise(i * 0.16 + 13.1, j * 0.16 + 5.7);
        const reach = R * (0.42 + 0.82 * n);
        if (d > reach) continue;
        const fall = 1 - d / reach;
        const cluster = vnoise(i * 0.31 + 3.3, j * 0.31 + 9.1);
        const prob = cfg.density * Math.pow(fall, cfg.falloff) * (0.25 + 0.9 * cluster) * strengthMul * cfg.scanScale;
        if (Math.random() > prob) continue;
        cand.push(idx, i, j, cx, cy, dx, dy, d);
      }
    }
    if (!cand.length) return;
    const count = cand.length / 8;
    const order = [];
    for (let k = 0; k < count; k += 1) order.push(k);
    let budget = cfg.maxPerScan;
    for (let k = 0; k < count && budget > 0; k += 1) {
      const r = k + Math.floor(Math.random() * (count - k));
      const tmp = order[k];
      order[k] = order[r];
      order[r] = tmp;
      const g = order[k] * 8;
      emitTile(cand[g + 1], cand[g + 2], cand[g + 3], cand[g + 4], cand[g + 5], cand[g + 6], cand[g + 7], pvx, pvy, now);
      budget -= 1;
    }
  };

  /* ---------- Renderização ---------- */

  const render = (now) => {
    if (!fxContext || !fx.stillCanvas) return;
    const ctx = fxContext;
    const dpr = fx.dpr;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';
    ctx.clearRect(0, 0, fx.cw, fx.ch);
    ctx.drawImage(fx.stillCanvas, 0, 0);

    if (fx.holes.size) {
      const cols = fx.cols;
      const cell = fx.cell;
      ctx.save();
      ctx.globalCompositeOperation = 'destination-out';
      ctx.fillStyle = '#000';
      ctx.beginPath();
      for (const idx of fx.holes) {
        const from = fx.holeFrom[idx];
        const until = fx.holeUntil[idx];
        if (now < from || now >= until) continue;
        const i = idx % cols;
        const j = (idx / cols) | 0;
        const hv = hash2(i + 11, j + 53);
        const inset = (0.03 + 0.11 * hv) * cell;
        const jx = (hash2(i + 3, j + 9) - 0.5) * inset;
        const jy = (hash2(i + 29, j + 2) - 0.5) * inset;
        ctx.rect(
          (FX_PAD + i * cell + inset + jx) * dpr,
          (FX_PAD + j * cell + inset + jy) * dpr,
          (cell - inset * 2) * dpr,
          (cell - inset * 2) * dpr
        );
      }
      ctx.fill();
      ctx.restore();
    }

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const list = fx.particles;
    if (!list.length) return;
    const glow = fx.glows;

    /* poeira, fragmentos minúsculos e brilhos primeiro */
    for (let n = 0; n < list.length; n += 1) {
      const p = list[n];
      if (now < p.birth) continue;
      const prog = p.age / p.life;
      if (p.kind === K_CHIP) {
        const alpha = p.alpha * smooth(prog / 0.06) * (1 - smooth((prog - 0.55) / 0.45));
        if (alpha <= 0.004) continue;
        const side = p.size * (1 - p.shrink * smooth(prog));
        ctx.globalAlpha = alpha;
        ctx.fillStyle = p.fill;
        ctx.fillRect(FX_PAD + p.x - side / 2, FX_PAD + p.y - side / 2, side, side);
      } else if (p.kind === K_GLOW) {
        const alpha = p.alpha * smooth(prog / 0.12) * (1 - smooth((prog - 0.4) / 0.6));
        if (alpha <= 0.004) continue;
        const r = p.size * (0.65 + 0.75 * smooth(prog));
        ctx.globalAlpha = alpha;
        ctx.drawImage(glow[p.glow], FX_PAD + p.x - r, FX_PAD + p.y - r, r * 2, r * 2);
      }
    }

    /* fragmentos da imagem e glifos */
    for (let n = 0; n < list.length; n += 1) {
      const p = list[n];
      if (now < p.birth) continue;
      const prog = p.age / p.life;
      if (p.kind === K_TILE) {
        const scale = 1 - p.shrink * smooth(prog);
        if (scale <= 0.02) continue;
        const alpha = p.alpha * smooth(prog / 0.06) * (1 - smooth((prog - 0.55) / 0.45));
        if (alpha <= 0.004) continue;
        const dw = p.size * scale * p.aspect;
        const dh = p.size * scale;
        ctx.save();
        ctx.translate(FX_PAD + p.x, FX_PAD + p.y);
        ctx.rotate(p.rot);
        ctx.globalAlpha = alpha;
        ctx.drawImage(fx.srcCanvas, p.sx, p.sy, p.sw, p.sh, -dw / 2, -dh / 2, dw, dh);
        ctx.restore();
      }
    }
    ctx.globalAlpha = 1;
  };

  /* ---------- Atualização e laço ---------- */

  const tick = (now) => {
    if (!fx.active) {
      fx.running = false;
      fx.frame = 0;
      return;
    }
    const cfg = fx.cfg;
    const dt = Math.min(0.05, Math.max(0.001, now - fx.lastTick));
    fx.lastTick = now;

    for (let k = 0; k < fx.queue.length; k += 1) {
      const q = fx.queue[k];
      releaseScan(q.x, q.y, q.vx, q.vy, now, 1);
    }
    fx.queue.length = 0;
    if (fx.hover && fx.pointer.has && now - fx.lastPulse >= cfg.pulse) {
      fx.lastPulse = now;
      releaseScan(fx.pointer.x, fx.pointer.y, fx.pointer.vx, fx.pointer.vy, now, 0.62);
    }

    const list = fx.particles;
    const turb = cfg.turb || 0;
    const dragCfg = cfg.drag || 2;
    for (let i = list.length - 1; i >= 0; i -= 1) {
      const p = list[i];
      if (now < p.birth) continue;
      const age = now - p.birth;
      if (age >= p.life) {
        if (p.holeIdx >= 0) fx.holes.delete(p.holeIdx);
        releaseParticle(i);
        continue;
      }
      p.age = age;
      const prog = age / p.life;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.rot += p.vr * dt;
      const drag = Math.exp(-dragCfg * dt);
      p.vx *= drag;
      p.vy *= drag;
      if (turb) {
        const s = p.seed;
        const zz = p.z || 1;
        const ax = Math.sin(p.y * 0.019 + 0.9 * now + s * 6.283) + Math.cos(p.x * 0.0165 - 0.7 * now + s * 3.1);
        const ay = Math.cos(p.x * 0.019 + 0.85 * now + s * 4.7) + Math.sin(p.y * 0.022 - 0.6 * now + s * 2.3);
        const amp = turb * (p.kind === K_TILE ? 32 : 20) * zz;
        p.vx += ax * amp * dt;
        p.vy += ay * amp * dt;
      }
      if (cfg.flow) {
        const fl = curlAt(p.x, p.y, now * cfg.flow.time, p.seed, cfg.flow.freq);
        const boost = (p.kind === K_TILE ? 1 : 0.6) * (0.55 + 0.45 * (p.z || 1));
        const k = 1 - Math.exp(-cfg.flow.resp * dt);
        p.vx += (fl[0] * cfg.flow.speed * boost - p.vx) * k;
        p.vy += (fl[1] * cfg.flow.speed * boost - p.vy) * k;
      }
      if (cfg.drift) p.vy -= cfg.drift * (p.kind === K_TILE ? 1 : 0.65) * (p.z || 1) * dt;

      if (cfg.breakup && p.kind === K_TILE && !p.broke && prog > 0.24 + p.seed * 0.16) {
        p.broke = true;
        const count = 2 + Math.floor(Math.random() * 3);
        const ox = Math.atan2(p.y - p.oy, p.x - p.ox);
        for (let k = 0; k < count; k += 1) {
          spawnChip(
            p.x + rand(-p.size * 0.4, p.size * 0.4),
            p.y + rand(-p.size * 0.4, p.size * 0.4),
            ox + rand(-1.1, 1.1),
            rand(10, 34),
            p.rgb,
            now + rand(0, 0.04),
            rand(0.45, 1.0),
            p.z * rand(0.6, 1)
          );
        }
      }
      if (cfg.trail && p.kind === K_TILE && prog > 0.12 && Math.random() < cfg.trail * dt * 3) {
        spawnChip(
          p.x + rand(-2, 2),
          p.y + rand(-2, 2),
          Math.atan2(p.vy, p.vx) + rand(-0.6, 0.6),
          rand(3, 12),
          p.rgb,
          now,
          rand(0.35, 0.8),
          p.z * rand(0.5, 1)
        );
      }
    }

    if (fx.holes.size) {
      for (const idx of fx.holes) {
        if (now >= fx.holeUntil[idx]) fx.holes.delete(idx);
      }
    }

    render(now);

    if (fx.particles.length || fx.holes.size || fx.queue.length || fx.hover) {
      fx.frame = window.requestAnimationFrame(loop);
    } else {
      fx.running = false;
      fx.frame = 0;
    }
  };

  const loop = (ms) => {
    if (!fx.active) {
      fx.running = false;
      fx.frame = 0;
      return;
    }
    tick(ms / 1000);
  };

  const startLoop = () => {
    if (!fx.active) return;
    if (fx.running) return;
    fx.running = true;
    fx.lastTick = performance.now() / 1000;
    fx.frame = window.requestAnimationFrame(loop);
  };

  /* ---------- Ciclo de vida do motor ---------- */

  const startEngine = () => {
    if (!fx.active) return;
    if (!buildAll()) return;
    buildGlows();
    root.classList.add('fx-on');
    if (fx.hover && fx.pointer.has) startLoop();
  };

  const stopEngine = () => {
    root.classList.remove('fx-on');
    if (fx.frame) window.cancelAnimationFrame(fx.frame);
    fx.frame = 0;
    fx.running = false;
    fx.hover = false;
    clearParticles();
    if (fxContext) {
      fxContext.setTransform(1, 0, 0, 1, 0, 0);
      fxContext.globalAlpha = 1;
      fxContext.clearRect(0, 0, fx.cw, fx.ch);
    }
  };

  const syncEngine = () => {
    const should = !!(finePointer.matches && !motionQuery.matches && fxCanvas && fxContext && fxFigure && fxStage && fxBase);
    if (should === fx.active) return;
    fx.active = should;
    if (should) {
      if (fxBase.complete && fxBase.naturalWidth) startEngine();
      else fxBase.addEventListener('load', startEngine, { once: true });
    } else {
      stopEngine();
    }
  };

  let fxResizeFrame = 0;
  const queueResize = () => {
    if (!fx.active || fxResizeFrame) return;
    fxResizeFrame = window.requestAnimationFrame(() => {
      fxResizeFrame = 0;
      if (!fx.active) return;
      startEngine();
    });
  };

  const initEngine = () => {
    if (!fxStage || !fxFigure || !fxCanvas || !fxContext) return;

    fxStage.addEventListener('pointerenter', () => {
      if (!fx.active) return;
      fx.hover = true;
      if (fx.pointer.has) startLoop();
    });

    fxStage.addEventListener('pointermove', (event) => {
      if (!fx.active) return;
      if (event.pointerType && event.pointerType !== 'mouse' && event.pointerType !== 'pen') return;
      const rect = fxFigure.getBoundingClientRect();
      if (!rect.width) return;
      const now = performance.now() / 1000;
      const x = event.clientX - rect.left;
      const y = event.clientY - rect.top;
      let vx = 0;
      let vy = 0;
      if (fx.pointer.last) {
        const dtP = Math.max(0.006, Math.min(0.12, now - fx.pointer.last));
        vx = (x - fx.pointer.x) / dtP;
        vy = (y - fx.pointer.y) / dtP;
      }
      vx = Math.max(-1600, Math.min(1600, vx));
      vy = Math.max(-1600, Math.min(1600, vy));
      fx.pointer.x = x;
      fx.pointer.y = y;
      fx.pointer.vx = vx;
      fx.pointer.vy = vy;
      fx.pointer.last = now;
      fx.pointer.has = true;
      fx.hover = true;
      fx.queue.push({ x, y, vx, vy });
      if (fx.queue.length > 6) fx.queue.shift();
      startLoop();
    });

    const leave = () => {
      fx.hover = false;
    };
    fxStage.addEventListener('pointerleave', leave);
    fxStage.addEventListener('pointercancel', leave);
    window.addEventListener('blur', leave);
    finePointer.addEventListener('change', syncEngine);
    motionQuery.addEventListener('change', syncEngine);
    window.addEventListener('resize', queueResize);
    if ('ResizeObserver' in window) {
      new ResizeObserver(queueResize).observe(fxFigure);
    }

    if (fxBase.complete && fxBase.naturalWidth) syncEngine();
    else if (fxBase) {
      fxBase.addEventListener(
        'load',
        () => {
          if (fx.active) startEngine();
          else syncEngine();
        },
        { once: true }
      );
    }
  };

  /* ---------- Inicialização ---------- */

  if (fxStage && fxFigure && fxCanvas && fxContext) initEngine();
})();
