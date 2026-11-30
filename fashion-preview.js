
/* =========================================================
   SHARMILA'S LITTLE WORLD
   FASHION WHEEL PICKER + LIVE IMAGE PREVIEW
   - Three visible options
   - Centre option is bold and selected
   - Top and bottom options fade
   - Mouse wheel + mobile swipe
   - One selection per category
   - Keeps original checkbox inputs synced
========================================================= */

(() => {
  "use strict";

  if (window.__sharmilaFashionWheelLoaded) return;
  window.__sharmilaFashionWheelLoaded = true;

  const ROOT_ID = "fashionFields";
  const ROW_HEIGHT = 48;

  const PHOTO_SETS = {
    mood: [
      7540228, 30479365, 20029552, 34346694,
      21837380, 12324554, 1957154, 40818930
    ],
    colour: [
      27949874, 20029552, 12324554, 34346694,
      30479365, 21837380, 27008317, 6833806
    ],
    clothing: [
      7540228, 31094911, 34346694, 30479365,
      20029552, 27949874, 40605377, 21837380,
      12324554, 1957154, 40818930
    ],
    shoes: [
      8412738, 36868180, 37137762, 27035625,
      27081017, 27008317, 27127412, 4254146
    ],
    beauty: [
      6833806, 15530610, 12324554, 21837380
    ]
  };

  const CATEGORY_TYPES = [
    "mood",
    "colour",
    "clothing",
    "shoes",
    "beauty"
  ];

  function imageURL(id) {
    return `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=700`;
  }

  function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, char => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#039;"
    })[char]);
  }

  function getCategoryType(title, index) {
    const value = title.toLowerCase();

    if (/colour|color/.test(value)) return "colour";
    if (/clothing|dress|outfit|wear/.test(value)) return "clothing";
    if (/shoe|accessor/.test(value)) return "shoes";
    if (/beauty|makeup|skin|hair/.test(value)) return "beauty";

    return CATEGORY_TYPES[index] || "mood";
  }

  function getPhoto(category, option, index) {
    const photos = PHOTO_SETS[category] || PHOTO_SETS.mood;
    const value = option.toLowerCase();

    let photoIndex = index;

    if (category === "shoes") {
      if (/sneaker|sport/.test(value)) photoIndex = 0;
      else if (/heel/.test(value)) photoIndex = 1;
      else if (/boot/.test(value)) photoIndex = 2;
      else if (/flat/.test(value)) photoIndex = 3;
      else if (/bag|handbag/.test(value)) photoIndex = 6;
    }

    if (category === "beauty") {
      if (/makeup|glam|lip|nail/.test(value)) photoIndex = 0;
      else if (/skin|hair|perfume/.test(value)) photoIndex = 1;
    }

    if (category === "clothing") {
      if (/jean|street|oversized/.test(value)) photoIndex = 9;
      else if (/dress|jumpsuit/.test(value)) photoIndex = 7;
      else if (/blazer/.test(value)) photoIndex = 3;
      else if (/skirt/.test(value)) photoIndex = 0;
    }

    if (category === "colour") {
      if (/pink|red|lavender/.test(value)) photoIndex = 5;
      else if (/white|beige/.test(value)) photoIndex = 1;
      else if (/black/.test(value)) photoIndex = 2;
      else if (/blue|green/.test(value)) photoIndex = 3;
      else if (/earth|brown/.test(value)) photoIndex = 6;
    }

    if (category === "mood") {
      if (/minimal|classic|quiet/.test(value)) photoIndex = 0;
      else if (/elegance|romantic|soft/.test(value)) photoIndex = 2;
      else if (/street/.test(value)) photoIndex = 6;
      else if (/vintage|bohemian/.test(value)) photoIndex = 5;
      else if (/cute|playful/.test(value)) photoIndex = 7;
      else if (/korean/.test(value)) photoIndex = 4;
      else if (/old money/.test(value)) photoIndex = 1;
    }

    return imageURL(photos[photoIndex % photos.length]);
  }

  function addStyles() {
    if (document.getElementById("sharmilaFashionWheelStyles")) return;

    const style = document.createElement("style");
    style.id = "sharmilaFashionWheelStyles";

    style.textContent = `
      /* MAIN CATEGORY CARD */
      #${ROOT_ID} .fashion-wheel-card {
        display: grid;
        grid-template-columns: minmax(0, 1.05fr) minmax(0, .95fr);
        gap: 17px;
        align-items: center;
        width: 100%;
        min-width: 0;
        padding: 17px;
        margin: 0 0 16px;
        border: 1px solid rgba(215,124,158,.23);
        border-radius: 18px;
        background: var(--surface, #fffafd);
        box-sizing: border-box;
      }

      #${ROOT_ID} .fashion-wheel-left {
        min-width: 0;
      }

      #${ROOT_ID} .fashion-wheel-heading {
        margin: 0 0 12px;
        color: var(--text, #49323d);
        font-size: 14px;
        font-weight: 700;
        line-height: 1.4;
      }

      /* FIXED SMALL PICKER WINDOW */
      #${ROOT_ID} .fashion-wheel-window {
        position: relative;
        height: 144px;
        width: 100%;
        overflow: hidden;
        border: 1px solid rgba(215,124,158,.25);
        border-radius: 14px;
        background: var(--surface-soft, #fff5f8);
        touch-action: pan-y;
        user-select: none;
        -webkit-user-select: none;
        overscroll-behavior: contain;
        cursor: grab;
      }

      #${ROOT_ID} .fashion-wheel-window:active {
        cursor: grabbing;
      }

      #${ROOT_ID} .fashion-wheel-window::before {
        content: "";
        position: absolute;
        z-index: 2;
        left: 5px;
        right: 5px;
        top: 48px;
        height: 48px;
        border-top: 1px solid rgba(215,124,158,.35);
        border-bottom: 1px solid rgba(215,124,158,.35);
        border-radius: 9px;
        background: rgba(238,153,183,.10);
        pointer-events: none;
      }

      #${ROOT_ID} .fashion-wheel-track {
        position: absolute;
        top: 0;
        left: 0;
        width: 100%;
        will-change: transform;
        transition: transform .22s cubic-bezier(.2,.75,.25,1);
      }

      #${ROOT_ID} .fashion-wheel-option {
        display: flex;
        align-items: center;
        justify-content: center;
        width: 100%;
        height: ${ROW_HEIGHT}px;
        padding: 0 10px;
        border: 0;
        border-radius: 8px;
        background: transparent;
        color: var(--text, #49323d);
        font-family: inherit;
        font-size: 12px;
        font-weight: 500;
        text-align: center;
        line-height: 1.3;
        opacity: .32;
        filter: blur(.45px);
        transform: scale(.94);
        transition:
          opacity .2s ease,
          filter .2s ease,
          transform .2s ease,
          color .2s ease;
        cursor: pointer;
        box-sizing: border-box;
      }

      #${ROOT_ID} .fashion-wheel-option.is-current {
        color: var(--primary-dark, #9e496c);
        font-size: 13px;
        font-weight: 800;
        opacity: 1;
        filter: none;
        transform: scale(1);
      }

      #${ROOT_ID} .fashion-wheel-option.is-near {
        opacity: .58;
        filter: blur(.15px);
        transform: scale(.97);
      }

      /* FADE TOP AND BOTTOM */
      #${ROOT_ID} .fashion-wheel-window::after {
        content: "";
        position: absolute;
        z-index: 3;
        inset: 0;
        pointer-events: none;
        background: linear-gradient(
          to bottom,
          var(--surface-soft, #fff5f8) 0%,
          transparent 25%,
          transparent 75%,
          var(--surface-soft, #fff5f8) 100%
        );
        opacity: .55;
      }

      /* PREVIEW */
      #${ROOT_ID} .fashion-wheel-preview {
        min-width: 0;
        padding: 9px;
        border: 1px solid rgba(215,124,158,.22);
        border-radius: 14px;
        background: var(--bg, #fffafd);
        text-align: center;
      }

      #${ROOT_ID} .fashion-wheel-preview-title {
        margin: 0 0 8px;
        color: var(--muted, #967b88);
        font-size: 10px;
        font-weight: 700;
        letter-spacing: .5px;
        text-transform: uppercase;
      }

      #${ROOT_ID} .fashion-wheel-preview img {
        display: block;
        width: 100%;
        height: 155px;
        object-fit: cover;
        border-radius: 10px;
        background: #f7e8ee;
      }

      #${ROOT_ID} .fashion-wheel-preview-name {
        margin: 9px 0 1px;
        color: var(--primary-dark, #9e496c);
        font-size: 12px;
        font-weight: 700;
        line-height: 1.4;
        overflow-wrap: anywhere;
      }

      #${ROOT_ID} .fashion-wheel-hint {
        margin: 8px 0 0;
        color: var(--muted, #967b88);
        font-size: 10px;
        text-align: center;
      }

      /* HIDE ORIGINAL OPTIONS BUT KEEP INPUTS IN DOM */
      #${ROOT_ID} .fashion-wheel-original-options {
        display: none !important;
      }

      /* MOBILE */
      @media (max-width: 650px) {
        #${ROOT_ID} .fashion-wheel-card {
          grid-template-columns: minmax(0, 1fr) minmax(0, .88fr);
          gap: 9px;
          padding: 10px;
          border-radius: 14px;
        }

        #${ROOT_ID} .fashion-wheel-heading {
          font-size: 12px;
          margin-bottom: 9px;
        }

        #${ROOT_ID} .fashion-wheel-window {
          height: 126px;
        }

        #${ROOT_ID} .fashion-wheel-window::before {
          top: 42px;
          height: 42px;
        }

        #${ROOT_ID} .fashion-wheel-option {
          height: 42px;
          padding: 0 5px;
          font-size: 10px;
        }

        #${ROOT_ID} .fashion-wheel-option.is-current {
          font-size: 11px;
        }

        #${ROOT_ID} .fashion-wheel-preview {
          padding: 7px;
        }

        #${ROOT_ID} .fashion-wheel-preview img {
          height: 132px;
        }

        #${ROOT_ID} .fashion-wheel-preview-title {
          font-size: 9px;
        }

        #${ROOT_ID} .fashion-wheel-preview-name {
          font-size: 10px;
        }

        #${ROOT_ID} .fashion-wheel-hint {
          font-size: 9px;
        }
      }

      @media (max-width: 360px) {
        #${ROOT_ID} .fashion-wheel-card {
          gap: 7px;
          padding: 8px;
        }

        #${ROOT_ID} .fashion-wheel-preview img {
          height: 115px;
        }
      }

      @media (prefers-reduced-motion: reduce) {
        #${ROOT_ID} .fashion-wheel-track,
        #${ROOT_ID} .fashion-wheel-option {
          transition: none !important;
        }
      }
    `;

    document.head.appendChild(style);
  }

  function getOptionText(input) {
    const label = input.closest("label");

    if (label) {
      const clone = label.cloneNode(true);
      clone.querySelectorAll("input").forEach(node => node.remove());
      return clone.textContent.trim();
    }

    const parent = input.parentElement;
    return parent ? parent.textContent.trim() : input.value;
  }

  function getInputs(group) {
    return Array.from(
      group.querySelectorAll('input[type="checkbox"], input[type="radio"]')
    ).filter(input => input.value && input.value.trim());
  }

  function createWheel(group, groupIndex) {
    if (group.dataset.fashionWheelReady === "true") return;

    const heading = group.querySelector("h3, h2, legend, .field-title");
    if (!heading) return;

    const inputs = getInputs(group);
    if (!inputs.length) return;

    group.dataset.fashionWheelReady = "true";

    const title = heading.textContent.trim();
    const category = getCategoryType(title, groupIndex);

    let selectedIndex = inputs.findIndex(input => input.checked);
    if (selectedIndex < 0) selectedIndex = 0;

    // Keep only one selected value per category.
    inputs.forEach((input, index) => {
      input.checked = index === selectedIndex;
    });

    const originalParents = new Set();

    inputs.forEach(input => {
      const label = input.closest("label");
      if (label) {
        originalParents.add(label);
      } else if (input.parentElement) {
        originalParents.add(input.parentElement);
      }
    });

    originalParents.forEach(node => {
      node.classList.add("fashion-wheel-original-options");
    });

    const card = document.createElement("div");
    card.className = "fashion-wheel-card";

    const left = document.createElement("div");
    left.className = "fashion-wheel-left";

    const headingText = document.createElement("h3");
    headingText.className = "fashion-wheel-heading";
    headingText.textContent = title;

    const windowBox = document.createElement("div");
    windowBox.className = "fashion-wheel-window";
    windowBox.setAttribute("role", "listbox");
    windowBox.setAttribute("aria-label", title);

    const track = document.createElement("div");
    track.className = "fashion-wheel-track";

    const preview = document.createElement("div");
    preview.className = "fashion-wheel-preview";

    const previewTitle = document.createElement("p");
    previewTitle.className = "fashion-wheel-preview-title";
    previewTitle.textContent = "Selected preview ♡";

    const previewImage = document.createElement("img");
    previewImage.alt = "Fashion preview";
    previewImage.loading = "lazy";

    const previewName = document.createElement("p");
    previewName.className = "fashion-wheel-preview-name";

    preview.append(previewTitle, previewImage, previewName);
    windowBox.appendChild(track);
    left.append(headingText, windowBox);

    const hint = document.createElement("p");
    hint.className = "fashion-wheel-hint";
    hint.textContent = "Swipe or scroll to explore";

    left.appendChild(hint);
    card.append(left, preview);

    heading.insertAdjacentElement("afterend", card);

    // Keep original group heading, but hide its old option list.
    let oldNode = card.nextElementSibling;
    while (oldNode) {
      const next = oldNode.nextElementSibling;

      if (
        oldNode.matches("label") ||
        oldNode.querySelector?.('input[type="checkbox"], input[type="radio"]')
      ) {
        oldNode.classList.add("fashion-wheel-original-options");
      }

      oldNode = next;
    }

    const buttons = inputs.map((input, index) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "fashion-wheel-option";
      button.textContent = getOptionText(input) || input.value;
      button.setAttribute("role", "option");
      button.setAttribute("aria-selected", "false");
      button.dataset.index = String(index);

      button.addEventListener("click", () => {
        setSelected(index);
      });

      track.appendChild(button);
      return button;
    });

    function updatePreview() {
      const input = inputs[selectedIndex];
      const name = getOptionText(input) || input.value;

      previewName.textContent = name;
      previewImage.src = getPhoto(category, name, selectedIndex);
      previewImage.alt = `${name} fashion inspiration`;
    }

    function paintWheel() {
      const offset = 48 - selectedIndex * ROW_HEIGHT;
      track.style.transform = `translateY(${offset}px)`;

      buttons.forEach((button, index) => {
        button.classList.toggle("is-current", index === selectedIndex);
        button.classList.toggle(
          "is-near",
          Math.abs(index - selectedIndex) === 1
        );

        button.setAttribute(
          "aria-selected",
          index === selectedIndex ? "true" : "false"
        );
      });

      updatePreview();
    }

    function setSelected(index) {
      selectedIndex = Math.max(0, Math.min(inputs.length - 1, index));

      inputs.forEach((input, inputIndex) => {
        input.checked = inputIndex === selectedIndex;
      });

      paintWheel();

      // Keep existing script.js listeners and answer collection working.
      inputs[selectedIndex].dispatchEvent(
        new Event("change", { bubbles: true })
      );
    }

    // Mouse wheel: move one option at a time inside this picker.
    let wheelLock = false;

    windowBox.addEventListener("wheel", event => {
      event.preventDefault();

      if (wheelLock) return;
      wheelLock = true;

      setSelected(
        selectedIndex + (event.deltaY > 0 ? 1 : -1)
      );

      setTimeout(() => {
        wheelLock = false;
      }, 100);
    }, { passive: false });

    // Touch swipe support for phones and tablets.
    let touchStartY = 0;
    let touchStartX = 0;

    windowBox.addEventListener("touchstart", event => {
      const touch = event.touches[0];
      touchStartY = touch.clientY;
      touchStartX = touch.clientX;
    }, { passive: true });

    windowBox.addEventListener("touchend", event => {
      const touch = event.changedTouches[0];
      const differenceY = touchStartY - touch.clientY;
      const differenceX = touchStartX - touch.clientX;

      if (Math.abs(differenceY) < 12) return;
      if (Math.abs(differenceY) < Math.abs(differenceX)) return;

      const steps = Math.max(
        1,
        Math.min(3, Math.round(Math.abs(differenceY) / 45))
      );

      setSelected(
        selectedIndex + (differenceY > 0 ? steps : -steps)
      );
    }, { passive: true });

    // Keyboard support.
    windowBox.addEventListener("keydown", event => {
      if (event.key === "ArrowDown") {
        event.preventDefault();
        setSelected(selectedIndex + 1);
      }

      if (event.key === "ArrowUp") {
        event.preventDefault();
        setSelected(selectedIndex - 1);
      }
    });

    paintWheel();
  }

  function initialize() {
    const root = document.getElementById(ROOT_ID);
    if (!root) return;

    addStyles();

    root.querySelectorAll(".field-group").forEach((group, index) => {
      createWheel(group, index);
    });

    // Watch for script.js re-rendering fields after Reset.
    if (!root.dataset.fashionWheelObserver) {
      root.dataset.fashionWheelObserver = "true";

      const observer = new MutationObserver(() => {
        root.querySelectorAll(".field-group").forEach((group, index) => {
          if (group.dataset.fashionWheelReady !== "true") {
            createWheel(group, index);
          }
        });
      });

      observer.observe(root, {
        childList: true,
        subtree: true
      });
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initialize);
  } else {
    initialize();
  }

})();
