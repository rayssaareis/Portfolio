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
})();
