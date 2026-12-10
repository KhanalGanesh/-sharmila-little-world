/* SHARMILA'S LITTLE WORLD — UNIFIED MENU CONTROLLER */
(() => {
  "use strict";
  if (window.__YLW_MENU_CONTROLLER) return;
  window.__YLW_MENU_CONTROLLER = true;

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

  function updateBottomNavigation() {
    const activePage = $(".page.active")?.id || "home";
    $$("#ylwBottomNav [data-bottom-page]").forEach(button => {
      button.classList.toggle("active", button.dataset.bottomPage === activePage);
      button.setAttribute("aria-current", button.dataset.bottomPage === activePage ? "page" : "false");
    });
  }

  function init() {
    const nav = $("#mainNavigation");
    const toggle = $("#menuToggle");
    if (!nav || !toggle) return;

    // Remove any old desktop-page links from the hamburger; those live in the bottom bar.
    ["home", "fashion", "moments", "dating", "play"].forEach(id => {
      const oldButton = $('.nav-link[data-page="' + id + '"]', nav);
      if (oldButton) oldButton.remove();
    });

    toggle.addEventListener("click", event => {
      event.preventDefault();
      event.stopPropagation();
      const open = !nav.classList.contains("open");
      nav.classList.toggle("open", open);
      toggle.setAttribute("aria-expanded", String(open));
      toggle.setAttribute("aria-label", open ? "Close navigation menu" : "Open navigation menu");
    });

    document.addEventListener("pointerdown", event => {
      if (!nav.contains(event.target) && !toggle.contains(event.target)) {
        nav.classList.remove("open");
        toggle.setAttribute("aria-expanded", "false");
      }
    });

    document.addEventListener("keydown", event => {
      if (event.key === "Escape") {
        nav.classList.remove("open");
        toggle.setAttribute("aria-expanded", "false");
      }
    });

    nav.addEventListener("click", event => {
      const pageButton = event.target.closest(".nav-link[data-page]");
      if (pageButton) {
        nav.classList.remove("open");
        toggle.setAttribute("aria-expanded", "false");
      }
    });

    // Bottom tabs navigate using the existing site's page navigation.
    $$("#ylwBottomNav [data-bottom-page]").forEach(button => {
      button.addEventListener("click", () => {
        const id = button.dataset.bottomPage;
        if (!$("#" + id)) return;
        if (typeof window.navigate === "function") {
          window.navigate(id);
        } else {
          $(".page").forEach(page => page.classList.toggle("active", page.id === id));
          window.scrollTo({ top: 0, behavior: "smooth" });
        }
        updateBottomNavigation();
      });
    });

    // Settings accordion.
    const settingsButton = $("#settingsExpand");
    const settingsContent = $("#settingsContent");
    if (settingsButton && settingsContent) {
      settingsButton.addEventListener("click", () => {
        const expanded = settingsButton.getAttribute("aria-expanded") === "true";
        settingsButton.setAttribute("aria-expanded", String(!expanded));
        settingsContent.hidden = expanded;
      });
    }

    // Dating music/sound switch: move the existing control, don't create a second one.
    const moveMusicControl = () => {
      const soundButton = $("#soundToggle");
      const slot = $("#menuMusicSlot");
      if (soundButton && slot && !slot.contains(soundButton)) slot.appendChild(soundButton);
    };
    moveMusicControl();
    setTimeout(moveMusicControl, 400);
    setTimeout(moveMusicControl, 1400);

    // Theme control uses the existing appearance engine and existing storage key.
    const themeSelect = $("#siteTheme");
    if (themeSelect) {
      const themeKey = "sharmila_world_theme";
      themeSelect.value = localStorage.getItem(themeKey) || "romantic-pink";
      if (window.WorldAppearance) window.WorldAppearance.applyTheme(themeSelect.value, false);
      themeSelect.addEventListener("change", () => {
        if (window.WorldAppearance) window.WorldAppearance.applyTheme(themeSelect.value, true);
        else {
          document.body.dataset.theme = themeSelect.value;
          localStorage.setItem(themeKey, themeSelect.value);
        }
      });
    }

    // Sound effects are separate from the dating music switch.
    const effectsToggle = $("#menuEffectsToggle");
    if (effectsToggle) {
      const key = "sharmila_world_sound";
      effectsToggle.checked = localStorage.getItem(key) !== "false";
      effectsToggle.addEventListener("change", () => {
        localStorage.setItem(key, String(effectsToggle.checked));
        window.WorldAppearance?.setSoundEnabled?.(effectsToggle.checked);
        window.YLWSoundEffects?.setEnabled?.(effectsToggle.checked);
      });
      window.WorldAppearance?.setSoundEnabled?.(effectsToggle.checked);
    }

    // Volume uses the same 0–1 storage format as appearance.js.
    const volumeSlider = $("#siteVolume");
    if (volumeSlider) {
      const stored = Number(localStorage.getItem("sharmila_world_volume") || "0.25");
      volumeSlider.value = String(Math.round(Math.max(0, Math.min(1, stored)) * 100));
      const applyVolume = () => {
        const value = Number(volumeSlider.value) / 100;
        localStorage.setItem("sharmila_world_volume", String(value));
        window.WorldAppearance?.setVolume?.(value);
        window.YLWSoundEffects?.setVolume?.(value);
      };
      volumeSlider.addEventListener("input", applyVolume);
      applyVolume();
    }

    // Browser notification permission toggle. Actual reminders remain controlled below.
    const notificationToggle = $("#menuNotificationsToggle");
    if (notificationToggle) {
      notificationToggle.checked = localStorage.getItem("ylw_notifications_enabled") !== "false";
      notificationToggle.addEventListener("change", async () => {
        if (notificationToggle.checked && "Notification" in window && Notification.permission === "default") {
          try {
            const permission = await Notification.requestPermission();
            if (permission !== "granted") notificationToggle.checked = false;
          } catch (_) {
            notificationToggle.checked = false;
          }
        }
        localStorage.setItem("ylw_notifications_enabled", String(notificationToggle.checked));
      });
    }

    const backgroundMode = $("#siteBackgroundMode");
    if (backgroundMode) {
      backgroundMode.value = localStorage.getItem("ylw_background_mode") || "visit";
      backgroundMode.addEventListener("change", () => {
        localStorage.setItem("ylw_background_mode", backgroundMode.value);
        document.dispatchEvent(new CustomEvent("ylw:background-mode-change", {
          detail: { mode: backgroundMode.value }
        }));
      });
    }

    $("#homeShuffleBackgroundMenu")?.addEventListener("click", () => {
      $("#homeShuffleBackground")?.click();
    });

    // Move the real reminder panel into the hamburger settings area.
    const moveReminderPanel = () => {
      const panel = $("#grPanel");
      const slot = $("#menuReminderSlot");
      if (panel && slot && !slot.contains(panel)) slot.appendChild(panel);
    };
    moveReminderPanel();
    setTimeout(moveReminderPanel, 500);
    setTimeout(moveReminderPanel, 1500);

    // Existing access-lock.js handles this event and returns to the access screen.
    $("#menuLogoutButton")?.addEventListener("click", () => {
      if (window.confirm("Are you sure you want to log out?")) {
        nav.classList.remove("open");
        document.dispatchEvent(new CustomEvent("world:logout"));
      }
    });

    const pageObserver = new MutationObserver(updateBottomNavigation);
    $$(".page").forEach(page => {
      pageObserver.observe(page, { attributes: true, attributeFilter: ["class"] });
    });
    updateBottomNavigation();
    console.info("Unified hamburger menu ready.");
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init, { once: true });
  } else {
    init();
  }
})();