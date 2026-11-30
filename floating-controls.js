
/* =========================================
   SHARMILA'S LITTLE WORLD
   FLOATING CONTROLS
   AUTO FADE + COMPACT CHAT + TOP REMINDER ♡
========================================= */

(() => {
  "use strict";

  if (window.__sharmilaFloatingControlsLoaded) return;
  window.__sharmilaFloatingControlsLoaded = true;

  const THEMES = [
    { id:"romantic-pink", color:"#d77c9e" },
    { id:"calm-sage", color:"#83a98c" },
    { id:"dreamy-lavender", color:"#a995d5" },
    { id:"midnight-dark", color:"#7885a8" },
    { id:"soft-beige", color:"#c4a77d" },
    { id:"sky-blue", color:"#72a9d8" }
  ];

  const SOUND_LEVELS = [0.25,0.50,0.75,1,0];

  const FADE_DELAY = 10000;

  let themeIndex = 0;
  let soundIndex = 0;
  let hideTimer = null;
  let stack = null;
  let menu = null;
  let reminderBox = null;
  let navObserver = null;
  let chatObserver = null;

  const $ = (selector,parent=document) => parent.querySelector(selector);

  function makeButton(id,icon,label) {
    const button = document.createElement("button");
    button.type = "button";
    button.id = id;
    button.className = "world-float-button";
    button.textContent = icon;
    button.title = label;
    button.setAttribute("aria-label",label);
    return button;
  }

  /* =====================================
     STYLES
  ===================================== */

  function addStyles() {
    if ($("#worldFloatingStyles")) return;

    const style = document.createElement("style");
    style.id = "worldFloatingStyles";

    style.textContent = `
      #pinkIconStack {
        position:fixed!important;
        right:12px!important;
        top:50%!important;
        bottom:auto!important;
        transform:translateY(-50%)!important;
        z-index:99990!important;
        display:flex!important;
        flex-direction:column!important;
        align-items:center!important;
        gap:9px!important;

        opacity:1;
        transition:opacity .7s ease!important;
      }

      #pinkIconStack.world-icons-faded {
        opacity:.12!important;
      }

      #pinkIconStack:hover,
      #pinkIconStack:focus-within,
      #pinkIconStack.world-icons-active {
        opacity:1!important;
      }

      .world-float-button {
        width:43px!important;
        height:43px!important;
        min-width:43px!important;
        min-height:43px!important;
        padding:0!important;
        border:1px solid rgba(215,124,158,.35)!important;
        border-radius:50%!important;
        background:#fff8fb!important;
        color:#b9577d!important;
        box-shadow:0 3px 12px rgba(100,50,70,.13)!important;
        display:flex!important;
        align-items:center!important;
        justify-content:center!important;
        font-size:19px!important;
        cursor:pointer!important;
        transition:transform .2s,background .2s!important;
      }

      .world-float-button:hover {
        transform:scale(1.08);
      }

      #pinkIconStack #ganeshFloatingChat {
        position:relative!important;
        inset:auto!important;
        right:auto!important;
        top:auto!important;
        bottom:auto!important;
        transform:none!important;
        width:43px!important;
        height:43px!important;
        min-width:43px!important;
        min-height:43px!important;
        margin:0!important;
        border-radius:50%!important;
        display:flex!important;
        align-items:center!important;
        justify-content:center!important;
        z-index:auto!important;
      }

      #worldSettingsMenu {
        display:none;
        flex-direction:column;
        align-items:center;
        gap:9px;
      }

      #worldSettingsMenu.open {
        display:flex;
        animation:worldIconsIn .22s ease;
      }

      @keyframes worldIconsIn {
        from {opacity:0;transform:translateY(-8px)}
        to {opacity:1;transform:translateY(0)}
      }

      #soundToggle,#navMusicToggle {
        display:none!important;
      }

      #worldSettingsLogout,
      #worldSettingsMenu .world-settings-divider {
        display:none!important;
      }

      /* HAMBURGER MENU */

      @media(max-width:650px) {
        .topbar {
          position:sticky!important;
          overflow:visible!important;
        }

        .topbar .nav {
          position:absolute!important;
          top:100%!important;
          left:0!important;
          right:0!important;
          bottom:auto!important;
          display:none!important;
          width:100%!important;
          min-width:0!important;
          max-width:100%!important;
          height:auto!important;
          max-height:calc(100vh - 75px)!important;
          max-height:calc(100dvh - 75px)!important;
          box-sizing:border-box!important;
          flex:none!important;
          flex-direction:column!important;
          flex-wrap:nowrap!important;
          align-items:stretch!important;
          justify-content:flex-start!important;
          gap:5px!important;
          overflow-x:hidden!important;
          overflow-y:auto!important;
          padding:12px 5% 20px!important;
          background:var(--surface)!important;
          border-top:1px solid var(--border)!important;
          border-bottom:1px solid var(--border)!important;
          box-shadow:0 12px 20px rgba(0,0,0,.08)!important;
          transform:none!important;
          translate:none!important;
          z-index:10001!important;
          -webkit-overflow-scrolling:touch!important;
          overscroll-behavior:contain!important;
        }

        .topbar .nav.open {
          display:flex!important;
        }

        .topbar .nav > * {
          position:static!important;
          display:block!important;
          width:100%!important;
          min-width:0!important;
          max-width:100%!important;
          flex:0 0 auto!important;
          align-self:stretch!important;
          box-sizing:border-box!important;
          float:none!important;
          clear:both!important;
          transform:none!important;
          white-space:normal!important;
          text-align:left!important;
        }

        .topbar .nav > .nav-link {
          padding:13px 15px!important;
          min-height:44px!important;
          border-radius:10px!important;
        }

        #mobileMenuLogout {
          display:block!important;
          position:static!important;
          order:999999!important;
          width:100%!important;
          min-width:0!important;
          max-width:100%!important;
          height:auto!important;
          min-height:46px!important;
          flex:0 0 auto!important;
          align-self:stretch!important;
          box-sizing:border-box!important;
          margin:12px 0 0!important;
          padding:13px 16px!important;
          border:1px solid #f0c9d7!important;
          border-radius:12px!important;
          background:#fff0f5!important;
          color:#bd6485!important;
          font-family:inherit!important;
          font-size:14px!important;
          font-weight:700!important;
          text-align:left!important;
          cursor:pointer!important;
        }

        #mobileMenuLogout:hover {
          background:#d77e9e!important;
          color:white!important;
        }

        #pinkIconStack {
          right:10px!important;
          top:50%!important;
          bottom:auto!important;
          transform:translateY(-50%)!important;
          gap:8px!important;
        }

        .world-float-button {
          width:40px!important;
          height:40px!important;
          min-width:40px!important;
          min-height:40px!important;
          font-size:18px!important;
        }

        #pinkIconStack #ganeshFloatingChat {
          width:40px!important;
          height:40px!important;
          min-width:40px!important;
          min-height:40px!important;
        }
      }

      /* =================================
         COMPACT REMINDER - TOP OF SCREEN
      ================================= */

      #worldReminderBox {
        display:none;
        position:fixed!important;
        top:7px!important;
        left:50%!important;
        right:auto!important;
        bottom:auto!important;
        transform:translateX(-50%)!important;
        width:min(260px,calc(100vw - 28px))!important;
        max-width:260px!important;
        height:auto!important;
        max-height:35vh!important;
        max-height:35dvh!important;
        overflow-x:hidden!important;
        overflow-y:auto!important;
        z-index:99995!important;
        box-sizing:border-box!important;
        padding:6px 8px 8px!important;
        border-radius:11px!important;
        background:#fff8fb!important;
        border:1px solid #f0d2df!important;
        box-shadow:0 4px 15px rgba(70,35,50,.14)!important;
        color:#493640!important;
        font-size:10px!important;
        line-height:1.3!important;
        scrollbar-width:thin!important;
      }

      #worldReminderBox.open {
        display:block!important;
        animation:reminderTopIn .2s ease;
      }

      @keyframes reminderTopIn {
        from {opacity:0;transform:translate(-50%,-6px)}
        to {opacity:1;transform:translate(-50%,0)}
      }

      #worldReminderBox #grPanel {
        display:block!important;
        position:static!important;
        inset:auto!important;
        width:100%!important;
        max-width:100%!important;
        height:auto!important;
        max-height:none!important;
        overflow:visible!important;
        box-shadow:none!important;
        border:0!important;
        padding:0!important;
        margin:0!important;
        background:transparent!important;
        font-size:10px!important;
        line-height:1.3!important;
      }

      #worldReminderBox #grPanel[hidden] {
        display:block!important;
      }

      #worldReminderBox #grPanel h1,
      #worldReminderBox #grPanel h2 {
        font-size:13px!important;
        line-height:1.2!important;
        margin:2px 0 5px!important;
      }

      #worldReminderBox #grPanel h3,
      #worldReminderBox #grPanel h4 {
        font-size:11px!important;
        line-height:1.2!important;
        margin:4px 0!important;
      }

      #worldReminderBox #grPanel p,
      #worldReminderBox #grPanel label,
      #worldReminderBox #grPanel span {
        font-size:10px!important;
        line-height:1.3!important;
      }

      #worldReminderBox #grPanel p {
        margin:3px 0!important;
      }

      #worldReminderBox #grPanel input,
      #worldReminderBox #grPanel select,
      #worldReminderBox #grPanel textarea {
        max-width:100%!important;
        min-height:27px!important;
        box-sizing:border-box!important;
        padding:4px 6px!important;
        border-radius:7px!important;
        font-size:10px!important;
      }

      #worldReminderBox #grPanel textarea {
        min-height:42px!important;
      }

      #worldReminderBox #grPanel button {
        max-width:100%!important;
        min-height:26px!important;
        padding:4px 7px!important;
        border-radius:7px!important;
        font-size:10px!important;
        line-height:1.2!important;
      }

      #worldReminderBox #grPanel > * {
        margin-top:3px!important;
        margin-bottom:3px!important;
      }

      #worldReminderBox #grPanel .reminder-list,
      #worldReminderBox #grPanel .reminder-items {
        gap:4px!important;
      }

      #worldReminderClose {
        display:block!important;
        width:20px!important;
        height:20px!important;
        min-width:20px!important;
        min-height:20px!important;
        margin:0 0 2px auto!important;
        padding:0!important;
        border:0!important;
        border-radius:50%!important;
        background:transparent!important;
        color:#b9577d!important;
        font-size:13px!important;
        line-height:20px!important;
        text-align:center!important;
        cursor:pointer!important;
      }

      #worldReminderClose:hover {
        background:#fce8ef!important;
      }

      #ganeshReminder #grBell {
        display:none!important;
      }

      #ganeshReminder {
        position:static!important;
      }

      @media(max-width:650px) {
        #worldReminderBox {
          top:6px!important;
          width:calc(100vw - 24px)!important;
          max-width:250px!important;
          max-height:32vh!important;
          max-height:32dvh!important;
          padding:6px 7px!important;
          border-radius:10px!important;
        }

        #worldReminderBox #grPanel h1,
        #worldReminderBox #grPanel h2 {
          font-size:12px!important;
        }

        #worldReminderBox #grPanel h3,
        #worldReminderBox #grPanel h4 {
          font-size:10px!important;
        }

        #worldReminderBox #grPanel p,
        #worldReminderBox #grPanel label,
        #worldReminderBox #grPanel span {
          font-size:9.5px!important;
        }
      }

      @media(prefers-reduced-motion:reduce) {
        #pinkIconStack {
          transition:none!important;
        }
      }
    `;

    document.head.appendChild(style);
  }

  /* =====================================
     AUTO FADE
  ===================================== */

  function showFloatingIcons() {
    if (!stack) return;

    stack.classList.remove("world-icons-faded");
    stack.classList.add("world-icons-active");

    clearTimeout(hideTimer);

    hideTimer = setTimeout(() => {
      if (!stack) return;

      stack.classList.remove("world-icons-active");
      stack.classList.add("world-icons-faded");
    },FADE_DELAY);
  }

  function setupAutoFade() {
    if (!stack) return;

    stack.addEventListener("pointerenter",() => {
      clearTimeout(hideTimer);
      stack.classList.remove("world-icons-faded");
      stack.classList.add("world-icons-active");
    });

    stack.addEventListener("pointerleave",() => {
      showFloatingIcons();
    });

    stack.addEventListener("click",() => {
      showFloatingIcons();
    });

    stack.addEventListener("touchstart",() => {
      showFloatingIcons();
    },{passive:true});

    document.addEventListener("pointerdown",event => {
      if (stack && stack.contains(event.target)) {
        showFloatingIcons();
      }
    });

    showFloatingIcons();
  }

  /* =====================================
     LOGOUT
  ===================================== */

  function logout() {
    closeMenu();
    document.dispatchEvent(new CustomEvent("world:logout"));
  }

  function setupMobileLogout() {
    const nav = $(".topbar .nav") || $(".nav");
    if (!nav) return;

    const oldLogout = $("#accessLogout",nav);
    if (oldLogout) oldLogout.remove();

    let button = $("#mobileMenuLogout",nav);

    if (!button) {
      button = document.createElement("button");
      button.type = "button";
      button.id = "mobileMenuLogout";
      button.textContent = "♡ Logout";
      button.setAttribute("aria-label","Logout");

      button.addEventListener("click",event => {
        event.preventDefault();
        event.stopPropagation();

        nav.classList.remove("open");

        const menuToggle = $("#menuToggle");
        if (menuToggle) {
          menuToggle.setAttribute("aria-expanded","false");
          menuToggle.setAttribute("aria-label","Open navigation menu");
        }

        logout();
      });
    }

    if (nav.lastElementChild !== button) nav.appendChild(button);
  }

  function watchNavigation() {
    const nav = $(".topbar .nav") || $(".nav");
    if (!nav || navObserver) return;

    navObserver = new MutationObserver(() => setupMobileLogout());
    navObserver.observe(nav,{childList:true});
    setupMobileLogout();
  }

  /* =====================================
     SETTINGS MENU
  ===================================== */

  function resetHideTimer() {
    clearTimeout(hideTimer);

    hideTimer = setTimeout(() => {
      if (menu) menu.classList.remove("open");
      if (reminderBox) reminderBox.classList.remove("open");
      updateSettingsButton(false);
    },5000);
  }

  function updateSettingsButton(open) {
    const button = $("#settingsToggle");
    if (!button) return;

    button.textContent = open ? "✕" : "⚙";
    button.setAttribute("aria-label",open ? "Close settings" : "Open settings");
  }

  function openMenu() {
    menu.classList.add("open");
    updateSettingsButton(true);
    resetHideTimer();
  }

  function closeMenu() {
    if (menu) menu.classList.remove("open");
    if (reminderBox) reminderBox.classList.remove("open");
    updateSettingsButton(false);
    clearTimeout(hideTimer);
  }

  /* =====================================
     MUSIC
  ===================================== */

  function setupMusic(button) {
    button.addEventListener("click",() => {
      const original = $("#soundToggle");

      if (original) {
        original.click();

        setTimeout(() => {
          const isOn = /ON/i.test(original.textContent);
          button.textContent = isOn ? "🎵" : "🎼";
          button.style.opacity = isOn ? "1" : ".55";
        },50);
      }

      resetHideTimer();
    });
  }

  /* =====================================
     THEME
  ===================================== */

  function setupTheme(button) {
    const saved = localStorage.getItem("sharmila_world_theme");
    const savedIndex = THEMES.findIndex(theme => theme.id === saved);
    themeIndex = savedIndex >= 0 ? savedIndex : 0;

    function paintIcon() {
      const theme = THEMES[themeIndex];
      button.style.background = theme.color;
      button.style.color = "#fff";
      button.style.borderColor = theme.color;
    }

    paintIcon();

    button.addEventListener("click",() => {
      themeIndex = (themeIndex + 1) % THEMES.length;
      const theme = THEMES[themeIndex];

      if (window.WorldAppearance) {
        window.WorldAppearance.applyTheme(theme.id);
      } else {
        document.body.dataset.theme = theme.id;
        localStorage.setItem("sharmila_world_theme",theme.id);
      }

      paintIcon();
      resetHideTimer();
    });
  }

  /* =====================================
     SOUND VOLUME
  ===================================== */

  function setupSound(button) {
    function readCurrentLevel() {
      const toggle = $("#worldSoundToggle");
      const slider = $("#worldVolumeSlider");

      if (toggle && !toggle.checked) return 4;

      const current = slider ? Number(slider.value) : 0.25;
      let nearest = 0;
      let difference = Infinity;

      SOUND_LEVELS.slice(0,4).forEach((level,index) => {
        const diff = Math.abs(level-current);
        if (diff < difference) {
          difference = diff;
          nearest = index;
        }
      });

      return nearest;
    }

    soundIndex = readCurrentLevel();

    function updateIcon() {
      const icons = ["🔈","🔉","🔊","🔊","🔇"];
      button.textContent = icons[soundIndex];
      button.style.opacity = soundIndex === 4 ? ".55" : "1";
      button.title = soundIndex === 4
        ? "Sound OFF"
        : `Sound ${SOUND_LEVELS[soundIndex]*100}%`;
    }

    updateIcon();

    button.addEventListener("click",() => {
      soundIndex = (soundIndex+1) % SOUND_LEVELS.length;
      const level = SOUND_LEVELS[soundIndex];

      const currentToggle = $("#worldSoundToggle");
      const currentSlider = $("#worldVolumeSlider");

      if (currentToggle) {
        currentToggle.checked = soundIndex !== 4;
        currentToggle.dispatchEvent(new Event("change",{bubbles:true}));
      }

      if (currentSlider) {
        currentSlider.value = String(level);
        currentSlider.dispatchEvent(new Event("input",{bubbles:true}));
      }

      updateIcon();
      resetHideTimer();
    });
  }

  /* =====================================
     REMINDER
  ===================================== */

  function setupReminder(button) {
    const panel = $("#grPanel");

    if (!panel) {
      console.warn("Reminder panel #grPanel was not found.");
      button.addEventListener("click",resetHideTimer);
      return;
    }

    reminderBox = document.createElement("div");
    reminderBox.id = "worldReminderBox";

    const close = document.createElement("button");
    close.id = "worldReminderClose";
    close.type = "button";
    close.textContent = "✕";
    close.setAttribute("aria-label","Close reminder settings");

    close.addEventListener("click",() => {
      reminderBox.classList.remove("open");
      resetHideTimer();
    });

    reminderBox.appendChild(close);
    document.body.appendChild(reminderBox);
    reminderBox.appendChild(panel);

    button.addEventListener("click",() => {
      reminderBox.classList.toggle("open");
      resetHideTimer();
    });

    reminderBox.addEventListener("click",resetHideTimer);
    reminderBox.addEventListener("input",resetHideTimer);
    reminderBox.addEventListener("change",resetHideTimer);
  }

  /* =====================================
     CHAT BUTTON ATTACHMENT
  ===================================== */

  function attachChatButton() {
    if (!stack) return;

    const chat = $("#ganeshFloatingChat");
    if (!chat) return;

    if (chat.parentElement !== stack) {
      stack.insertBefore(chat,stack.firstChild);
    }
  }

  function watchChatButton() {
    attachChatButton();
    if (chatObserver) return;

    chatObserver = new MutationObserver(() => attachChatButton());

    chatObserver.observe(document.body,{
      childList:true,
      subtree:true
    });
  }

  /* =====================================
     INITIALIZE
  ===================================== */

  function initialize() {
    if ($("#pinkIconStack")) return;

    addStyles();

    stack = document.createElement("div");
    stack.id = "pinkIconStack";

    const settingsButton = makeButton(
      "settingsToggle","⚙","Settings"
    );

    menu = document.createElement("div");
    menu.id = "worldSettingsMenu";

    const musicButton = makeButton(
      "worldMusicIcon","🎵","Music ON/OFF"
    );

    const themeButton = makeButton(
      "worldThemeIcon","🎨","Change theme"
    );

    const reminderButton = makeButton(
      "worldReminderIcon","🔔","Reminder settings"
    );

    const soundButton = makeButton(
      "worldSoundIcon","🔈","Change sound volume"
    );

    menu.append(
      musicButton,
      themeButton,
      reminderButton,
      soundButton
    );

    stack.appendChild(settingsButton);
    stack.appendChild(menu);
    document.body.appendChild(stack);

    setupMusic(musicButton);
    setupTheme(themeButton);
    setupReminder(reminderButton);
    setupSound(soundButton);

    watchNavigation();
    watchChatButton();
    setupAutoFade();

    settingsButton.addEventListener("click",() => {
      if (menu.classList.contains("open")) {
        closeMenu();
      } else {
        openMenu();
      }
    });

    menu.addEventListener("click",resetHideTimer);
    menu.addEventListener("pointerdown",resetHideTimer);

    document.addEventListener("pointerdown",event => {
      const clickedInsideStack = stack.contains(event.target);
      const clickedReminder = reminderBox && reminderBox.contains(event.target);

      if (!clickedInsideStack && !clickedReminder) closeMenu();
    });

    console.log("Floating settings ready. Auto fade enabled ♡");
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded",initialize,{once:true});
  } else {
    initialize();
  }
})();
