
(() => {
  "use strict";

  const STYLE_ID = "sharmila-original-social-logos";

  function addLogoStyles() {
    if (document.getElementById(STYLE_ID)) return;

    const style = document.createElement("style");
    style.id = STYLE_ID;

    style.textContent = `
      #surprise .ganesh-social-card {
        display: flex !important;
        align-items: center !important;
        gap: 13px !important;
      }

      #surprise .ganesh-social-card .social-brand-logo {
        width: 46px;
        height: 46px;
        min-width: 46px;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        border-radius: 14px;
        overflow: hidden;
        flex-shrink: 0;
      }

      #surprise .ganesh-social-card .social-brand-logo svg {
        display: block;
        width: 100%;
        height: 100%;
      }

      #surprise .ganesh-social-card .social-brand-logo.instagram,
      #surprise .ganesh-social-card .social-brand-logo.messenger {
        background: #fff;
      }
    `;

    document.head.appendChild(style);
  }

  const messengerSVG = `
    <svg viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="messengerBlue" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#00B2FF"/>
          <stop offset="100%" stop-color="#006AFF"/>
        </linearGradient>
      </defs>
      <circle cx="24" cy="24" r="23" fill="url(#messengerBlue)"/>
      <path fill="#fff"
        d="M24 9.5c-8.3 0-15 6.1-15 13.7 0 4.3 2.2 8.1 5.7 10.6v5.2l5.2-2.9c1.3.4 2.7.7 4.1.7 8.3 0 15-6.1 15-13.6S32.3 9.5 24 9.5z"/>
      <path fill="#0878EF"
        d="m15.5 26.5 6.7-7.1 4.1 4.2 6.2-4.2-6.7 7.1-4.1-4.2z"/>
    </svg>
  `;

  const instagramSVG = `
    <svg viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="instagramGradient"
          x1="5%" y1="95%" x2="95%" y2="5%">
          <stop offset="0%" stop-color="#FFB800"/>
          <stop offset="45%" stop-color="#FF315C"/>
          <stop offset="100%" stop-color="#A334D6"/>
        </linearGradient>
      </defs>
      <rect x="3" y="3" width="42" height="42" rx="12"
        fill="url(#instagramGradient)"/>
      <rect x="11" y="11" width="26" height="26" rx="8"
        fill="none" stroke="#fff" stroke-width="3"/>
      <circle cx="24" cy="24" r="6.5"
        fill="none" stroke="#fff" stroke-width="3"/>
      <circle cx="33" cy="15.5" r="2" fill="#fff"/>
    </svg>
  `;

  function updateSocialCards() {
    addLogoStyles();

    const cards = document.querySelectorAll(
      "#surprise .ganesh-social-card"
    );

    cards.forEach(card => {
      const href = (
        card.getAttribute("href") ||
        card.querySelector("a")?.getAttribute("href") ||
        ""
      ).toLowerCase();

      let type = "";

      if (href.includes("m.me") || href.includes("messenger")) {
        type = "messenger";
      } else if (href.includes("instagram.com")) {
        type = "instagram";
      }

      if (!type) return;

      // Remove old emoji and old decorative icons.
      card.querySelectorAll("span, i, img").forEach(element => {
        if (element.classList.contains("social-brand-logo")) return;

        // Keep text labels and descriptions.
        if (element.tagName === "SPAN") {
          const hasText = element.textContent.trim().length > 0;
          const hasSVG = element.querySelector("svg");

          if (!hasText || hasSVG || /^[\p{Extended_Pictographic}\s]+$/u.test(element.textContent)) {
            element.remove();
          }
        } else if (element.tagName === "I" || element.tagName === "IMG") {
          element.remove();
        }
      });

      // Add original-style logo only once.
      if (card.querySelector(".social-brand-logo")) return;

      const logo = document.createElement("span");
      logo.className = `social-brand-logo ${type}`;
      logo.setAttribute("aria-label", type);

      logo.innerHTML = type === "messenger"
        ? messengerSVG
        : instagramSVG;

      card.insertBefore(logo, card.firstChild);
    });
  }

  function initialize() {
    updateSocialCards();

    const observer = new MutationObserver(() => {
      updateSocialCards();
    });

    observer.observe(document.body, {
      childList: true,
      subtree: true
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initialize);
  } else {
    initialize();
  }
})();
