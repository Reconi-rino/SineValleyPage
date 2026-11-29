import { initOem } from './gemfx/oem';
import { initWorkbench } from './sn1/workbench';
import './styles/main.css';
import { SineValleyGraphicCanvas, type GraphicDspMode } from './graphics/sineValleyCanvas';
import { FullStackPipelineCanvas } from './graphics/pipelineCanvas';
import { AudioAppStudioView } from './ui/appStudioPage';
import { TRANSLATIONS, type Lang, type TabId } from './i18n/translations';

type Theme = 'light' | 'dark';

function initApp(): void {
  const showOem = initOem(document.getElementById('gemfx-oem')!);
  const heroSection = document.getElementById('hero')!;
  const consoleSection = document.getElementById('console')!;
  const sn1Workbench = document.getElementById('sn1-workbench')!;
  const heroCanvas = document.getElementById('sine-valley-canvas') as HTMLCanvasElement;
  const pipeCanvas = document.getElementById('pipeline-canvas') as HTMLCanvasElement;

  const homeView = document.getElementById('home-view')!;
  const subpageView = document.getElementById('subpage-view')!;
  const appStudioEl = document.getElementById('app-studio-view')!;

  const themeBtn = document.getElementById('theme-toggle') as HTMLButtonElement;
  const langBtn = document.getElementById('lang-toggle') as HTMLButtonElement;
  const navContactLink = document.getElementById('nav-contact-link') as HTMLAnchorElement;

  const tabButtons = Array.from(document.querySelectorAll<HTMLButtonElement>('.tab-btn'));
  const modeButtons = Array.from(document.querySelectorAll<HTMLButtonElement>('.mode-pill'));
  const driveSlider = document.getElementById('ctrl-drive') as HTMLInputElement;
  const spaceSlider = document.getElementById('ctrl-space') as HTMLInputElement;
  const valDrive = document.getElementById('val-drive')!;
  const valSpace = document.getElementById('val-space')!;
  const consoleHex = document.getElementById('console-hex-status')!;
  const linkMiniLog = document.getElementById('link-mini-log')!;

  const heroGraphic = new SineValleyGraphicCanvas(heroCanvas);
  const pipelineGraphic = new FullStackPipelineCanvas(pipeCanvas);

  let currentTheme: Theme = 'light';
  let currentLang: Lang = 'zh';
  let currentTab: TabId = 'home';
  let activeMode: GraphicDspMode = 1;
  let drive = 0.65;
  let space = 0.42;
  let lastPacketFire = 0;

  // Visibility-gated rendering (0% offscreen CPU/GPU cost)
  let heroVisible = true;
  let consoleVisible = false;
  const setWorkbenchLanguage = initWorkbench(sn1Workbench);

  const visObserver = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.target === heroSection) {
          heroVisible = entry.isIntersecting;
        } else if (entry.target === consoleSection) {
          consoleVisible = entry.isIntersecting;

        }
      }
    },
    { rootMargin: '80px 0px' }
  );
  visObserver.observe(heroSection);
  visObserver.observe(consoleSection);

  const setText = (id: string, text: string) => {
    const el = document.getElementById(id);
    if (el) el.textContent = text;
  };

  // =========================================================
  // 1. DAYLIGHT / NIGHT THEME CONTROLLER (Daylight Default)
  // =========================================================
  const applyTheme = (theme: Theme) => {
    currentTheme = theme;
    const isLight = theme === 'light';
    if (isLight) {
      document.documentElement.removeAttribute('data-theme');
    } else {
      document.documentElement.setAttribute('data-theme', 'dark');
    }
    heroGraphic.setTheme(isLight);
    pipelineGraphic.setTheme(isLight);
    const navStr = TRANSLATIONS[currentLang].nav;
    themeBtn.textContent = isLight ? navStr.themeToDark : navStr.themeToLight;
  };

  themeBtn.addEventListener('click', () => {
    applyTheme(currentTheme === 'light' ? 'dark' : 'light');
  });

  // =========================================================
  // 2. BILINGUAL I18N RENDERER (中文 泛音谷 <-> EN SineValley)
  // =========================================================
  const renderSubPageContent = () => {
    const hardware = currentTab === 'hardware';
    showOem(hardware, currentLang);
    document.querySelector<HTMLElement>('.subpage-card')!.hidden = hardware;
    document.getElementById('subpage-tbd-pill')!.hidden = hardware;
    if (currentTab === 'home' || hardware) {
      if (hardware) setText('subpage-back-btn', TRANSLATIONS[currentLang].subpage.backHome);
      return;
    }
    const t = TRANSLATIONS[currentLang].subpage;
    const page = t.pages[currentTab];

    setText('subpage-back-btn', t.backHome);
    setText('subpage-home-btn', t.backHome);
    setText('subpage-contact-btn', t.jumpContact);
    setText('subpage-tbd-pill', t.tbdBanner);
    setText('sub-code', page.code);
    setText('sub-title', page.title);
    setText('sub-subtitle', page.subtitle);
    setText('sub-status', page.statusTag);
    setText('sub-desc', page.desc);
    setText('sub-scope-title', t.scopeTitle);

    const ul = document.getElementById('sub-bullets')!;
    ul.innerHTML = page.bullets.map((b) => `<li>${b}</li>`).join('');
  };

  const applyLanguage = (lang: Lang) => {
    currentLang = lang;
    const s = TRANSLATIONS[lang];
    document.documentElement.lang = lang === 'zh' ? 'zh-CN' : 'en';
    document.title = s.docTitle;

    setText('brand-text', s.brandName);
    setText('tab-home', s.nav.home);
    setText('tab-hardware', s.nav.hardware);
    setText('tab-dsp', s.nav.dsp);
    setText('tab-app', s.nav.app);
    setText('tab-sn1', s.nav.sn1);
    setText('nav-contact-link', s.nav.contact);
    setText('lang-toggle', s.nav.langToggle);
    themeBtn.textContent = currentTheme === 'light' ? s.nav.themeToDark : s.nav.themeToLight;

    // Hero
    setText('hero-eyebrow', s.hero.eyebrow);
    setText('hero-title-1', s.hero.titleLine1);
    setText('hero-title-2', s.hero.titleLine2);
    setText('hero-desc', s.hero.desc);
    setText('hero-m1', s.hero.metric1Label);
    setText('hero-m2', s.hero.metric2Label);
    setText('hero-m3', s.hero.metric3Label);
    setText('hero-cta-console', s.hero.ctaConsole);
    setText('hero-cta-contact', s.hero.ctaContact);
    s.hero.modes.forEach((m, i) => setText(`mode-${i}`, m));
    setText('hero-hint', s.hero.hint);

    // Tech & Latency Ruler & Interactive Architecture Demo
    setText('tech-tag', s.tech.tag);
    setText('tech-title', s.tech.title);
    setText('tech-lead', s.tech.lead);
    setText('ruler-head-left', s.tech.rulerHeadLeft);
    setText('ruler-head-right', s.tech.rulerHeadRight);
    setText('r1-name', s.tech.r1Name);
    setText('r1-note', s.tech.r1Note);
    setText('r2-name', s.tech.r2Name);
    setText('r2-note', s.tech.r2Note);
    setText('r3-name', s.tech.r3Name);
    setText('r3-note', s.tech.r3Note);

    setText('console-head', s.tech.consoleHead);
    setText('n1-idx', s.tech.n1Idx);
    setText('n1-title', s.tech.n1Title);
    setText('n1-desc', s.tech.n1Desc);
    setText('n2-idx', s.tech.n2Idx);
    setText('n2-title', s.tech.n2Title);
    setText('n2-desc', s.tech.n2Desc);
    setText('n3-idx', s.tech.n3Idx);
    setText('n3-title', s.tech.n3Title);
    linkMiniLog.textContent = s.tech.n3Desc;
    setText('n4-idx', s.tech.n4Idx);
    setText('lbl-drive', s.tech.sliderDrive);
    setText('lbl-space', s.tech.sliderSpace);

    const pillarsGrid = document.getElementById('pillars-grid')!;
    pillarsGrid.innerHTML = s.tech.pillars
      .map(
        (p, idx) => `
        <article class="pillar-item ${idx === 3 ? 'pillar-highlight' : ''}">
          <span class="mono-label pillar-num ${idx === 3 ? 'accent' : ''}">${p.num}</span>
          <h3>${p.title}</h3>
          <p>${p.desc}</p>
          <button type="button" class="pillar-link mono-label" data-tab-jump="${p.tab}">
            ${p.cta}
          </button>
        </article>`
      )
      .join('');

    pillarsGrid.querySelectorAll<HTMLButtonElement>('[data-tab-jump]').forEach((btn) => {
      btn.addEventListener('click', () => {
        switchTab(btn.dataset.tabJump as TabId);
      });
    });

    const odmMatrix = document.getElementById('odm-matrix')!;
    odmMatrix.innerHTML = s.tech.odm
      .map(
        (o) => `
        <div class="odm-item">
          <span class="mono-label odm-code">${o.code}</span>
          <h4>${o.title}</h4>
          <p>${o.desc}</p>
        </div>`
      )
      .join('');

    // SN-1 Fluent Auto-Flow Magnetic Section
    setText('sn1-tag', s.sn1.tag);
    setText('sn1-title', s.sn1.title);
    setText('sn1-desc', s.sn1.desc);
    const sn1Meta = document.getElementById('sn1-meta')!;
    sn1Meta.innerHTML = `<span>${s.sn1.meta[0]}</span><span>·</span><span>${s.sn1.meta[1]}</span><span>·</span><span>${s.sn1.meta[2]}</span>`;
    setText('sn1-notify-btn', s.sn1.ctaNotify);
    setText('sn1-detail-btn', s.sn1.ctaDetail);
    setWorkbenchLanguage(lang);

    // Contact & Footer
    setText('contact-tag', s.contact.tag);
    setText('contact-title', s.contact.title);
    setText('contact-sub', s.contact.sub);
    setText('c-email-label', s.contact.emailLabel);
    setText('c-email-action', s.contact.emailAction);
    setText('c-wechat-label', s.contact.wechatLabel);
    setText('c-wechat-action', s.contact.wechatAction);
    setText('c-phone-label', s.contact.phoneLabel);
    setText('c-phone-action', s.contact.phoneAction);
    setText('footer-left', s.contact.footerLeft);
    setText('footer-right', s.contact.footerRight);

    renderSubPageContent();
    appStudioView.setLanguage(lang);
  };

  // =========================================================
  // 3. BUSINESS VERTICAL TAB ROUTER (App Studio + To Be Done)
  // =========================================================
  const appStudioView = new AudioAppStudioView(
    appStudioEl,
    () => switchTab('home'),
    () => switchTab('home', true)
  );

  const switchTab = (tab: TabId, scrollToContact = false) => {
    currentTab = tab;
    document.getElementById(tab === 'sn1' ? 'sn1-detail-mount' : 'sn1-home-mount')!.append(sn1Workbench);
    tabButtons.forEach((b) => {
      const isActive = b.dataset.tab === tab;
      b.classList.toggle('active', isActive);
      b.setAttribute('aria-selected', String(isActive));
    });

    if (tab === 'home') {
      homeView.hidden = false;
      subpageView.hidden = true;
      appStudioView.hide();
      window.history.replaceState(null, '', scrollToContact ? '#contact' : '#/');
      if (scrollToContact) {
        requestAnimationFrame(() => {
          document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' });
        });
      } else {
        window.scrollTo({ top: 0, behavior: 'auto' });
      }
    } else if (tab === 'app') {
      homeView.hidden = true;
      subpageView.hidden = true;
      appStudioView.setLanguage(currentLang);
      appStudioView.show();
      window.history.replaceState(null, '', '#/app');
      window.scrollTo({ top: 0, behavior: 'auto' });
    } else {
      homeView.hidden = true;
      appStudioView.hide();
      subpageView.hidden = false;
      renderSubPageContent();
      window.history.replaceState(null, '', `#/${tab}`);
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  };

  tabButtons.forEach((btn) => {
    btn.addEventListener('click', () => switchTab(btn.dataset.tab as TabId));
  });

  document.querySelectorAll<HTMLElement>('[data-tab-jump]').forEach((el) => {
    el.addEventListener('click', (e) => {
      e.preventDefault();
      switchTab(el.dataset.tabJump as TabId);
    });
  });

  document.getElementById('subpage-back-btn')?.addEventListener('click', () => switchTab('home'));
  document.getElementById('subpage-home-btn')?.addEventListener('click', () => switchTab('home'));
  document.getElementById('subpage-contact-btn')?.addEventListener('click', () => switchTab('home', true));

  document.getElementById('gemfx-contact')!.addEventListener('click', () => switchTab('home', true));

  navContactLink.addEventListener('click', (e) => {
    if (currentTab !== 'home') {
      e.preventDefault();
      switchTab('home', true);
    }
  });

  langBtn.addEventListener('click', () => {
    applyLanguage(currentLang === 'zh' ? 'en' : 'zh');
  });

  // =========================================================
  // 4. SILENT INTERACTIVE GRAPHICS & CONTROLS
  // =========================================================
  const syncGraphics = () => {
    heroGraphic.setMode(activeMode);
    pipelineGraphic.setParams(drive, space);
  };
  syncGraphics();

  heroCanvas.addEventListener('pointerdown', (e) => {
    const rect = heroCanvas.getBoundingClientRect();
    const xNorm = (e.clientX - rect.left) / Math.max(1, rect.width);
    const yNorm = (e.clientY - rect.top) / Math.max(1, rect.height);
    heroGraphic.triggerShockwave(xNorm, yNorm);
  });

  modeButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const m = Number(btn.dataset.mode) as GraphicDspMode;
      activeMode = m;
      modeButtons.forEach((b) => b.classList.toggle('active', b === btn));
      heroGraphic.triggerShockwave(0.76, 0.47);
      syncGraphics();

      const modeHex = ['0x10 BYPASS', '0x4A DRIVE.ON', '0x51 IR.2048', '0x70 SPACE.WET'][m];
      pipelineGraphic.firePacket(-1, modeHex);
      consoleHex.textContent = `SIM TX: ${modeHex}`;
    });
  });

  const handleSliderInput = (param: 'DRIVE' | 'SPACE') => {
    drive = Number(driveSlider.value) / 100;
    space = Number(spaceSlider.value) / 100;
    valDrive.textContent = `${driveSlider.value}%`;
    valSpace.textContent = `${spaceSlider.value}%`;
    syncGraphics();

    const now = performance.now();
    if (now - lastPacketFire > 90) {
      lastPacketFire = now;
      const hexCmd =
        param === 'DRIVE'
          ? `0x4A DRIVE=${drive.toFixed(2)}`
          : `0x70 SPACE=${space.toFixed(2)}`;
      pipelineGraphic.firePacket(-1, hexCmd);
      consoleHex.textContent = `SIM TX: ${hexCmd}`;
      linkMiniLog.textContent = `SIM ${hexCmd}`;

      window.setTimeout(() => {
        pipelineGraphic.firePacket(1, 'SIM ACK');
      }, 220);
    }
  };

  driveSlider.addEventListener('input', () => handleSliderInput('DRIVE'));
  spaceSlider.addEventListener('input', () => handleSliderInput('SPACE'));

  const sn1Btn = document.getElementById('sn1-notify-btn') as HTMLButtonElement | null;
  if (sn1Btn) {
    sn1Btn.addEventListener('click', () => {
      sn1Btn.textContent = TRANSLATIONS[currentLang].sn1.ctaNotified;
      setTimeout(() => {
        sn1Btn.textContent = TRANSLATIONS[currentLang].sn1.ctaNotify;
      }, 2600);
    });
  }

  document.querySelectorAll<HTMLButtonElement>('.contact-item').forEach((item) => {
    const val = item.dataset.copy || '';
    const key = item.dataset.key as 'email' | 'wechat' | 'phone';
    const actionEl = item.querySelector<HTMLElement>('.contact-action');
    item.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(val);
      } catch {
        // Fallback
      }
      const cStr = TRANSLATIONS[currentLang].contact;
      item.classList.add('is-copied');
      if (actionEl) actionEl.textContent = `${cStr.copiedPrefix}${val} ✓`;
      setTimeout(() => {
        item.classList.remove('is-copied');
        const restored =
          key === 'email'
            ? TRANSLATIONS[currentLang].contact.emailAction
            : key === 'wechat'
            ? TRANSLATIONS[currentLang].contact.wechatAction
            : TRANSLATIONS[currentLang].contact.phoneAction;
        if (actionEl) actionEl.textContent = restored;
      }, 2200);
    });
  });

  window.setInterval(() => {
    if (currentTab === 'home' && consoleVisible) {
      pipelineGraphic.firePacket(1, 'SIGNAL FLOW');
    }
  }, 3400);

  // Boot Defaults: Chinese (泛音谷) + Teenage Engineering Daylight Mode
  applyLanguage('zh');
  applyTheme('light');
  const followTabHash = () => {
    const hashTab = window.location.hash.replace('#/', '') as TabId;
    if (['hardware', 'dsp', 'app', 'sn1'].includes(hashTab)) {
      switchTab(hashTab);
    } else if (window.location.hash === '#/' && currentTab !== 'home') {
      switchTab('home');
    }
  };
  followTabHash();
  window.addEventListener('hashchange', followTabHash);

  // =========================================================
  // 6. SILENT VISIBILITY-GATED 60FPS RENDER LOOP
  // =========================================================
  let prevMs = performance.now();
  const startMs = prevMs;

  const loop = (nowMs: number) => {
    const dt = Math.min(0.05, (nowMs - prevMs) * 0.001);
    prevMs = nowMs;

    if (currentTab === 'home') {
      const timeSec = (nowMs - startMs) * 0.001;
      const energy = 0.28 + 0.12 * Math.sin(timeSec * 1.9);

      if (heroVisible) {
        heroGraphic.render(timeSec, dt, null, energy);
      }
      if (consoleVisible) {
        pipelineGraphic.render(timeSec, dt, null, energy);
      }


    }

    requestAnimationFrame(loop);
  };

  requestAnimationFrame(loop);
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initApp);
} else {
  initApp();
}
