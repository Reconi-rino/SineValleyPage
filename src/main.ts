import {initRouteMotion, initTabRail, observeSignal, tabOrder} from './ui/routeMotion';
import { initOem } from './gemfx/oem';
import { initWorkbench } from './sn1/workbench';
import './styles/main.css';
import { SineValleyGraphicCanvas, type GraphicDspMode } from './graphics/sineValleyCanvas';
import { FullStackPipelineCanvas } from './graphics/pipelineCanvas';
import { AudioAppStudioView } from './ui/appStudioPage';
import { TRANSLATIONS, type Lang, type TabId } from './i18n/translations';

type Theme = 'light' | 'dark';

function initApp(): void {
  const oem = initOem(document.getElementById('gemfx-oem')!);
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
  const rail = initTabRail(tabButtons);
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
  let heroVisible = false;
  let paintedHero = false;
  let graphicsRunning = false;
  let homeFrame = 0, prevMs = performance.now();
  const startMs = prevMs;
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
      syncHomeLoop();
    },
    { rootMargin: '0px' }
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
    appStudioView.setTheme(!isLight);
    heroGraphic.setTheme(isLight);
    pipelineGraphic.setTheme(isLight);
    const navStr = TRANSLATIONS[currentLang].nav;
    themeBtn.textContent = isLight ? navStr.themeToDark : navStr.themeToLight;
  };

  themeBtn.addEventListener('click', () => {
    const next = currentTheme === 'light' ? 'dark' : 'light';
    applyTheme(next);
    try { localStorage.setItem('sinevalley.theme', next); } catch {}
  });

  // =========================================================
  // 2. BILINGUAL I18N RENDERER (中文 泛音谷 <-> EN SineValley)
  // =========================================================
  const renderSubPageContent = () => {
    const hardware = currentTab === 'hardware';
    oem.show(hardware, currentLang);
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
    rail.align();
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

  const routeView = (tab:TabId) => tab === 'home' ? homeView : tab === 'app' ? appStudioEl : subpageView;
  const transition = initRouteMotion(running => {
    graphicsRunning = running;
    syncHomeLoop();
    appStudioView.setRunning(running);
    oem.setRunning(running);
  });
  let requested: TabId | undefined;
  let contactRequested = false;

  function switchTab(tab:TabId, scrollToContact=false) {
    const initial = requested === undefined;
    const hash = scrollToContact ? '#contact' : tab === 'home' ? '#/' : '#/' + tab;
    if (!initial && requested === tab && (currentTab === tab || contactRequested === scrollToContact)) {
      if (tab === currentTab) {
        contactRequested = scrollToContact;
        if (location.hash !== hash) history.replaceState(null, '', hash);
        positionPage();
      }
      return;
    }
    const dir = Math.sign(tabOrder.indexOf(tab) - tabOrder.indexOf(currentTab)) || 1;
    requested = tab;
    contactRequested = scrollToContact;
    rail.select(tab, !initial);
    void transition(tab, dir, initial, routeView(currentTab), () => {
      currentTab = tab;
      const mount = document.getElementById(tab === 'sn1' ? 'sn1-detail-mount' : 'sn1-home-mount')!;
      if (sn1Workbench.parentElement !== mount) mount.append(sn1Workbench);
      homeView.hidden = tab !== 'home';
      subpageView.hidden = tab === 'home' || tab === 'app';
      if (tab === 'home' && !paintedHero && !scrollToContact && !document.hidden) {
        heroGraphic.render(0, 0, null, .28);
        paintedHero = true;
      }
      if (tab === 'app') appStudioView.show(); else appStudioView.hide();
      if (subpageView.hidden) oem.show(false,currentLang); else renderSubPageContent();
      if (!initial || !location.hash || location.hash.startsWith('#/')) history.replaceState(null,'',hash);
      if (!initial || location.hash.startsWith('#/')) positionPage();
      return routeView(tab);
    });

    function positionPage() {
      if (scrollToContact) document.getElementById('contact')?.scrollIntoView({behavior:'instant'});
      else window.scrollTo({top:0,behavior:'instant'});
    }
  }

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
    if (requested !== 'home' || currentTab !== 'home') {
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
    if (graphicsRunning && !document.hidden && currentTab === 'home' && consoleVisible) {
      pipelineGraphic.firePacket(1, 'SIGNAL FLOW');
    }
  }, 3400);

  // Boot Defaults: Chinese (泛音谷) + Teenage Engineering Daylight Mode
  applyLanguage('zh');
  applyTheme(document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light');
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', event => {
    try { if (localStorage.getItem('sinevalley.theme')) return; } catch {}
    applyTheme(event.matches ? 'dark' : 'light');
  });
  const followTabHash = () => {
    const tab = window.location.hash.slice(2) as TabId;
    if (location.hash.startsWith('#/') && tabOrder.includes(tab)) switchTab(tab);
    else if (location.hash === '#/' || requested === undefined || location.hash === '#contact') {
      switchTab('home', location.hash === '#contact');
    }
  };
  observeSignal(document.getElementById('latency-ruler')!);
  followTabHash();
  window.addEventListener('hashchange', followTabHash);
  document.addEventListener('visibilitychange', syncHomeLoop);

  function syncHomeLoop() {
    const active = graphicsRunning && currentTab==='home' && !document.hidden && (heroVisible || consoleVisible);
    if (active && !homeFrame) {
      prevMs = performance.now();
      homeFrame = requestAnimationFrame(loop);
    } else if (!active && homeFrame) {
      cancelAnimationFrame(homeFrame);
      homeFrame = 0;
    }
  }

  function loop(now:number) {
    homeFrame=0;
    const dt=Math.min(.05,(now-prevMs)*.001);
    prevMs=now;
    const t=(now-startMs)*.001;
    const energy=.28+.12*Math.sin(t*1.9);
    if (heroVisible) heroGraphic.render(t,dt,null,energy);
    if (consoleVisible) pipelineGraphic.render(t,dt,null,energy);
    if (graphicsRunning && currentTab==='home' && !document.hidden && (heroVisible || consoleVisible)) {
      homeFrame=requestAnimationFrame(loop);
    }
  }
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initApp);
} else {
  initApp();
}
