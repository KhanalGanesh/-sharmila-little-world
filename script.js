
const STORE_KEY = "sharmilaLittleWorld_v2";

const sections = {
  fashion: [
    ["Your style mood", ["Quiet minimal","Soft elegance","Modern street","Soft romantic","Classic chic","Cute & playful","Vintage","Streetwear","Korean style","Old money","Bohemian"]],
    ["Favourite colours", ["Pink","White","Black","Beige","Blue","Pastel shades","Earth tones","Lavender","Red","Green","Brown"]],
    ["Clothing you love", ["Dresses","Jeans","Skirts","Wide-leg trousers","Oversized tops","Traditional outfits","Crop tops","Cardigans","Blazers","Jumpsuits"]],
    ["Shoes & accessories", ["Sneakers","Heels","Flats","Boots","Handbags","Minimal jewellery","Hair accessories","Sunglasses","Watches","Cute bags"]],
    ["Beauty interests", ["Natural makeup","Bold makeup","Skincare","Haircare","Perfume","Simple everyday look","Lip gloss","Nail art","Soft glam"]],
    ["Your choice", ["Sexy","Hot","Casual","Stylish","Elegant","Classy","Cute & playful","Chic","Street style","Party wear","Formal","Sporty","Feminine","Edgy","Minimal","Trendy","Romantic","Glamorous","Old money","Confident look"]]
  ],

  hobbies: [
    ["Music", ["Pop","K-pop","Hindi songs","Nepali songs","English songs","Classical","Lo-fi","Rock","R&B","Jazz","EDM"]],
    ["Screen & stories", ["K-drama","Movies","Anime","Romance","Comedy","Thriller","Documentaries","Reality shows","Fantasy","Mystery"]],
    ["Creative hobbies", ["Photography","Drawing","Dancing","Singing","Writing","Crafts","Cooking","Painting","Fashion design","Making videos"]],
    ["Free-time mood", ["Reading","Shopping","Travel","Cafes","Nature walks","Gaming","Fitness","Trying new things","Gardening","Baking","Yoga"]]
  ],

  dreams: [
    ["Places to explore", ["Japan","South Korea","Switzerland","Italy","France","Maldives","Nepal","Australia","London","Dubai","Somewhere new"]],
    ["Dream lifestyle", ["Cozy home","Travel often","Own business","Creative career","Financial freedom","Peaceful slow life","City lifestyle","Life near the sea","Beautiful apartment"]],
    ["Personal goals", ["Learn a new skill","Build confidence","Career growth","Save money","Stay healthy","Help my family","Learn languages","Become independent"]],
    ["Dream experiences", ["See the northern lights","Live near the sea","Road trip","Favourite artist concert","Solo trip","Beautiful home studio","Hot air balloon ride","World tour"]]
  ],

  dating: [
    ["Your ideal first date", ["Cute cafe","Dinner date","Picnic","Beach or sunset walk","Movie night","Adventure date","Amusement park","Bookstore date","Shopping date"]],
    ["Your date atmosphere", ["Romantic","Funny & playful","Calm & cozy","Spontaneous","Elegant","Simple & genuine","A little adventurous"]],
    ["What matters most", ["Honesty","Respect","Good communication","Kindness","Loyalty","Sense of humour","Trust","Emotional support"]],
    ["Little things you love", ["Thoughtful messages","Remembering details","Quality time","Small surprises","Deep conversations","Laughing together","Flowers","Handwritten notes"]]
  ],

  play: [
    ["Choose your perfect day", ["Beach day","Mountain escape"]],
    ["Pick a little treat", ["Coffee date","Dessert date"]],
    ["Your evening mood", ["Movie & blanket","Night drive"]],
    ["Choose a getaway", ["Busy city","Quiet countryside"]],
    ["Your happy place", ["Bookstore","Flower shop"]]
  ]
};


/* =========================================
   STORAGE
========================================= */

function loadState() {
  try {
    return JSON.parse(localStorage.getItem(STORE_KEY)) || {
      answers: {},
      results: {},
      shares: {},
      memories: [],
      diary: [],
      mood: ""
    };
  } catch (e) {
    return {
      answers: {},
      results: {},
      shares: {},
      memories: [],
      diary: [],
      mood: ""
    };
  }
}

const state = loadState();

state.answers ||= {};
state.results ||= {};
state.shares ||= {};
state.memories ||= [];
state.diary ||= [];

function saveState() {
  localStorage.setItem(STORE_KEY, JSON.stringify(state));
}

function esc(value) {
  return String(value ?? "").replace(/[&<>"']/g, c => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  }[c]));
}


/* =========================================
   NAVIGATION
========================================= */

function navigate(id) {
  document.querySelectorAll(".page").forEach(page => {
    page.classList.toggle("active", page.id === id);
  });

  document.querySelectorAll(".nav-link").forEach(btn => {
    btn.classList.toggle("active", btn.dataset.page === id);
  });

  document.querySelector(".nav")?.classList.remove("open");

  window.scrollTo({ top: 0, behavior: "smooth" });

  if (id === "share") renderShare();
}

document.querySelectorAll("[data-page]").forEach(el => {
  el.addEventListener("click", () => navigate(el.dataset.page));
});

document.querySelectorAll("[data-go]").forEach(el => {
  el.addEventListener("click", () => navigate(el.dataset.go));
});

document.getElementById("openShare")?.addEventListener("click", () => {
  navigate("share");
});


/* =========================================
   SMART FASHION IMAGE SEARCH
   Category + Selected Style + Preferences
========================================= */

const usedFashionImages = new Set();


/* Get selected fashion preferences as TEXT */

function getFashionSelections() {
  return sections.fashion.map((group, index) => {
    const saved = state.answers.fashion?.[index];

    if (Array.isArray(saved) && saved.length) {
      return saved[0];
    }

    return group[1][0];
  });
}


/* Create search terms based on category */

function buildFashionSearchTerms(groupIndex, option, selections) {
  const category = sections.fashion[groupIndex][0];

  const style = selections[0] || "";
  const colour = selections[1] || "";
  const clothing = selections[2] || "";
  const beauty = selections[4] || "";

  const terms = [];

  if (category === "Your style mood") {
    terms.push(
      `${option} fashion outfit women`,
      `${option} women's fashion editorial`,
      `${option} outfit inspiration`,
      `${option} aesthetic clothing women`
    );
  }

  else if (category === "Favourite colours") {
    terms.push(
      `${option} colour fashion outfit women`,
      `${option} aesthetic clothing`,
      `${option} ${style} outfit women`,
      `${option} fashion editorial`
    );
  }

  else if (category === "Clothing you love") {
    terms.push(
      `${option} outfit women`,
      `${option} fashion editorial`,
      `${option} ${style} outfit`,
      `${colour} ${option} outfit women`
    );
  }

  else if (category === "Shoes & accessories") {
    terms.push(
      `${option} fashion accessories`,
      `${option} women's fashion editorial`,
      `${option} outfit accessories`,
      `${option} fashion photography`
    );
  }

  else if (category === "Beauty interests") {
    terms.push(
      `${option} beauty look`,
      `${option} makeup editorial`,
      `${option} beauty inspiration`,
      `${option} beauty photography`
    );
  }

  else if (category === "Your choice") {
    const styleQueries = {
      "Sexy": [
        "sexy women's fashion outfit editorial",
        "glamorous sexy outfit women",
        "fashion model sexy style outfit"
      ],
      "Hot": [
        "hot fashion outfit women editorial",
        "bold glamorous women's fashion",
        "statement outfit women fashion"
      ],
      "Casual": [
        "casual everyday outfit women",
        "casual street fashion women",
        "relaxed casual outfit inspiration"
      ],
      "Stylish": [
        "stylish modern women's outfits",
        "fashion forward women outfit",
        "trendy stylish fashion editorial"
      ],
      "Elegant": [
        "elegant women's fashion outfit",
        "elegant classy dress women",
        "elegant fashion editorial"
      ],
      "Classy": [
        "classy women's outfit inspiration",
        "classy chic fashion women",
        "timeless classy fashion editorial"
      ],
      "Cute & playful": [
        "cute playful women's outfit",
        "cute fashion aesthetic women",
        "playful girly outfit inspiration"
      ],
      "Chic": [
        "chic women's fashion outfit",
        "modern chic outfit inspiration",
        "chic fashion editorial women"
      ],
      "Street style": [
        "women street style fashion",
        "urban streetwear women outfit",
        "street fashion editorial"
      ],
      "Party wear": [
        "women party wear outfit",
        "glam party dress fashion",
        "party outfit fashion editorial"
      ],
      "Formal": [
        "formal women's fashion outfit",
        "women office formal fashion",
        "formal elegant outfit inspiration"
      ],
      "Sporty": [
        "sporty women's fashion outfit",
        "athleisure women fashion",
        "sporty casual outfit inspiration"
      ],
      "Feminine": [
        "feminine women's fashion outfit",
        "soft feminine style editorial",
        "romantic feminine outfit inspiration"
      ],
      "Edgy": [
        "edgy women's fashion outfit",
        "edgy street style women",
        "bold alternative fashion editorial"
      ],
      "Minimal": [
        "minimalist women's fashion outfit",
        "minimal clean outfit women",
        "minimal fashion editorial"
      ],
      "Trendy": [
        "trendy women's fashion outfit",
        "latest fashion trends women outfit",
        "trendy street style editorial"
      ],
      "Romantic": [
        "romantic women's fashion outfit",
        "romantic soft style editorial",
        "romantic dress outfit women"
      ],
      "Glamorous": [
        "glamorous women's fashion outfit",
        "luxury glamorous fashion editorial",
        "glam evening dress women"
      ],
      "Old money": [
        "old money women's fashion outfit",
        "quiet luxury women style",
        "old money aesthetic outfit"
      ],
      "Confident look": [
        "confident powerful women's fashion outfit",
        "statement fashion women editorial",
        "power dressing women outfit"
      ]
    };

    if (styleQueries[option]) {
      terms.push(...styleQueries[option]);
    } else {
      terms.push(
        `${option} women's fashion outfit`,
        `${option} fashion editorial`,
        `${option} outfit inspiration`
      );
    }
  }

  // Personal preference combinations.
  if (style && colour) {
    terms.push(`${style} ${colour} women's fashion outfit`);
  }

  if (colour && clothing) {
    terms.push(`${colour} ${clothing} outfit women`);
  }

  if (style && clothing) {
    terms.push(`${style} ${clothing} fashion outfit`);
  }

  if (beauty && category === "Your choice") {
    terms.push(`${option} outfit ${beauty} makeup look`);
  }

  // General fallback searches.
  terms.push(
    `${option} fashion photography`,
    `${option} fashion aesthetic`,
    `${option} outfit women`
  );

  return [...new Set(terms)];
}


/* Search Wikimedia Commons */

async function searchWikimediaFashionImages(searchTerm) {
  const params = new URLSearchParams({
    action: "query",
    generator: "search",
    gsrsearch: searchTerm,
    gsrnamespace: "6",
    gsrlimit: "30",
    prop: "imageinfo",
    iiprop: "url|size|mime",
    iiurlwidth: "1000",
    format: "json",
    origin: "*"
  });

  const response = await fetch(
    `https://commons.wikimedia.org/w/api.php?${params.toString()}`
  );

  if (!response.ok) {
    throw new Error("Image search failed");
  }

  const data = await response.json();
  const pages = Object.values(data.query?.pages || {});

  return pages.map(page => {
    const info = page.imageinfo?.[0];

    if (!info) return null;

    const mime = info.mime || "";

    if (!["image/jpeg", "image/png", "image/webp"].includes(mime)) {
      return null;
    }

    const width = Number(info.width || 0);
    const height = Number(info.height || 0);

    const imageUrl = info.thumburl || info.url;

    if (!imageUrl || width < 350 || height < 250) {
      return null;
    }

    return {
      url: imageUrl,
      original: info.url || imageUrl,
      width,
      height,
      title: page.title || ""
    };
  }).filter(Boolean);
}


/* Choose a different image */

function chooseDifferentFashionImage(images) {
  if (!images.length) return null;

  const sorted = [...images].sort((a, b) => {
    return (b.width * b.height) - (a.width * a.height);
  });

  const candidates = sorted.slice(0, Math.min(25, sorted.length));

  let available = candidates.filter(image => {
    return !usedFashionImages.has(image.original || image.url);
  });

  if (!available.length) {
    candidates.forEach(image => {
      usedFashionImages.delete(image.original || image.url);
    });

    available = candidates;
  }

  const chosen = available[
    Math.floor(Math.random() * available.length)
  ];

  usedFashionImages.add(chosen.original || chosen.url);

  return chosen;
}


/* Search several keywords until image is found */

async function getFashionPreview(groupIndex, option, selections) {
  const searchTerms = buildFashionSearchTerms(
    groupIndex,
    option,
    selections
  );

  for (const term of searchTerms) {
    try {
      const images = await searchWikimediaFashionImages(term);

      if (images.length) {
        const image = chooseDifferentFashionImage(images);

        if (image) return image;
      }
    } catch (error) {
      console.warn("Fashion image search:", error);
    }
  }

  return null;
}


/* Update each preview independently */

function updateFashionPreview(groupIndex, option, selections) {
  const preview = document.querySelector(
    `[data-fashion-preview="${groupIndex}"]`
  );

  if (!preview) return;

  const requestNumber = Number(preview.dataset.request || 0) + 1;
  preview.dataset.request = String(requestNumber);

  preview.innerHTML = `
    <p class="fashion-wheel-preview-label">YOUR STYLE PREVIEW ♡</p>
    <div class="fashion-wheel-loading">
      <span>♡</span>
      <small>Finding your look...</small>
    </div>
  `;

  getFashionPreview(groupIndex, option, selections).then(image => {
    if (!preview.isConnected) return;

    if (preview.dataset.request !== String(requestNumber)) return;

    if (!image) {
      preview.innerHTML = `
        <p class="fashion-wheel-preview-label">YOUR STYLE PREVIEW ♡</p>
        <div class="fashion-wheel-loading">
          <span>♡</span>
          <small>No matching image found</small>
        </div>
        <p class="fashion-wheel-preview-name">${esc(option)}</p>
      `;
      return;
    }

    preview.innerHTML = `
      <p class="fashion-wheel-preview-label">YOUR STYLE PREVIEW ♡</p>
      <img
        src="${esc(image.url)}"
        alt="${esc(option)} fashion preview"
        loading="lazy"
        referrerpolicy="no-referrer"
      >
      <p class="fashion-wheel-preview-name">${esc(option)}</p>
    `;

    const img = preview.querySelector("img");

    img.addEventListener("error", () => {
      if (preview.dataset.request !== String(requestNumber)) return;

      preview.innerHTML = `
        <p class="fashion-wheel-preview-label">YOUR STYLE PREVIEW ♡</p>
        <div class="fashion-wheel-loading">
          <span>♡</span>
          <small>Image could not load</small>
        </div>
        <p class="fashion-wheel-preview-name">${esc(option)}</p>
      `;
    }, { once: true });
  });
}


/* =========================================
   FASHION PICKER DESIGN
========================================= */

function addFashionWheelStyles() {
  if (document.getElementById("fashionWheelStyles")) return;

  const style = document.createElement("style");
  style.id = "fashionWheelStyles";

  style.textContent = `
    #fashionFields .fashion-wheel-card {
      display: grid;
      grid-template-columns: minmax(0, 1fr) minmax(0, .9fr);
      gap: 14px;
      align-items: center;
      width: 100%;
      padding: 14px;
      margin: 0 0 16px;
      border: 1px solid rgba(215,124,158,.25);
      border-radius: 17px;
      box-sizing: border-box;
      background: var(--surface, #fffafd);
    }

    #fashionFields .fashion-wheel-left {
      min-width: 0;
    }

    #fashionFields .fashion-wheel-title {
      margin: 0 0 10px;
      font-size: 13px;
      font-weight: 700;
      color: var(--text, #49323d);
    }

    #fashionFields .fashion-wheel-window {
      position: relative;
      width: 100%;
      height: 58px;
      min-height: 58px;
      overflow: hidden;
      border: 1px solid rgba(215,124,158,.4);
      border-radius: 13px;
      background: var(--surface-soft, #fff5f8);
      box-sizing: border-box;
      user-select: none;
      -webkit-user-select: none;
      transition: height .22s ease, border-color .2s, box-shadow .2s;
      touch-action: pan-y;
      cursor: pointer;
    }

    #fashionFields .fashion-wheel-window:hover {
      border-color: #d77c9e;
      box-shadow: 0 3px 12px rgba(215,124,158,.12);
    }

    #fashionFields .fashion-wheel-window.is-expanded {
      height: 132px;
      min-height: 132px;
      overflow: hidden;
      border-color: #d77c9e;
      box-shadow: 0 4px 15px rgba(215,124,158,.12);
    }

    #fashionFields .fashion-wheel-selected {
      display: flex;
      align-items: center;
      justify-content: center;
      width: 100%;
      height: 100%;
      padding: 0 8px;
      color: var(--primary-dark, #9e496c);
      font-size: 13px;
      font-weight: 800;
      line-height: 1.25;
      text-align: center;
      overflow-wrap: anywhere;
      box-sizing: border-box;
      transition: opacity .15s ease;
    }

    #fashionFields .fashion-wheel-selected.changing {
      opacity: .25;
    }

    #fashionFields .fashion-wheel-options {
      display: none;
      width: 100%;
      height: 100%;
      overflow-y: auto;
      overflow-x: hidden;
      overscroll-behavior: contain;
      scrollbar-width: thin;
      scroll-snap-type: y mandatory;
      touch-action: pan-y;
      padding: 0;
      box-sizing: border-box;
    }

    #fashionFields .fashion-wheel-window.is-expanded .fashion-wheel-selected {
      display: none;
    }

    #fashionFields .fashion-wheel-window.is-expanded .fashion-wheel-options {
      display: block;
    }

    #fashionFields .fashion-wheel-option {
      display: flex;
      align-items: center;
      justify-content: center;
      width: 100%;
      height: 43px;
      min-height: 43px;
      padding: 0 8px;
      margin: 0;
      border: 0;
      border-bottom: 1px solid rgba(215,124,158,.10);
      border-radius: 0;
      background: transparent;
      color: var(--muted, #967b88);
      font-family: inherit;
      font-size: 11px;
      font-weight: 500;
      text-align: center;
      line-height: 1.2;
      cursor: pointer;
      box-sizing: border-box;
      scroll-snap-align: center;
      transition: background .15s, color .15s;
    }

    #fashionFields .fashion-wheel-option:hover {
      background: rgba(215,124,158,.09);
    }

    #fashionFields .fashion-wheel-option.is-selected {
      background: rgba(215,124,158,.19);
      color: var(--primary-dark, #9e496c);
      font-weight: 800;
    }

    #fashionFields .fashion-wheel-option.is-selected::after {
      content: " ✓";
      margin-left: 5px;
    }

    #fashionFields .fashion-wheel-hint {
      margin: 7px 0 0;
      font-size: 9px;
      text-align: center;
      color: var(--muted, #967b88);
    }

    #fashionFields .fashion-wheel-preview {
      min-width: 0;
      padding: 8px;
      border: 1px solid rgba(215,124,158,.23);
      border-radius: 13px;
      background: var(--bg, #fffafd);
      text-align: center;
      box-sizing: border-box;
    }

    #fashionFields .fashion-wheel-preview-label {
      margin: 0 0 7px;
      font-size: 9px;
      font-weight: 700;
      letter-spacing: .5px;
      color: var(--muted, #967b88);
    }

    #fashionFields .fashion-wheel-preview img {
      display: block;
      width: 100%;
      height: 150px;
      object-fit: cover;
      border-radius: 9px;
      background: #f7e8ee;
    }

    #fashionFields .fashion-wheel-preview-name {
      margin: 8px 0 0;
      font-size: 11px;
      line-height: 1.35;
      font-weight: 700;
      color: var(--primary-dark, #9e496c);
      overflow-wrap: anywhere;
    }

    #fashionFields .fashion-wheel-loading {
      min-height: 150px;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 7px;
      color: var(--muted, #967b88);
      font-size: 11px;
    }

    #fashionFields .fashion-wheel-loading span {
      font-size: 23px;
      color: #d77c9e;
    }

    #fashionFields .fashion-wheel-loading small {
      font-size: 9px;
      text-align: center;
    }

    @media (max-width: 600px) {
      #fashionFields .fashion-wheel-card {
        grid-template-columns: minmax(0, 1fr) minmax(0, .88fr);
        gap: 8px;
        padding: 9px;
        border-radius: 14px;
      }

      #fashionFields .fashion-wheel-title {
        font-size: 11px;
        margin-bottom: 8px;
      }

      #fashionFields .fashion-wheel-window {
        height: 52px;
        min-height: 52px;
      }

      #fashionFields .fashion-wheel-window.is-expanded {
        height: 120px;
        min-height: 120px;
      }

      #fashionFields .fashion-wheel-selected {
        font-size: 11px;
        padding: 0 5px;
      }

      #fashionFields .fashion-wheel-option {
        height: 39px;
        min-height: 39px;
        font-size: 10px;
      }

      #fashionFields .fashion-wheel-preview {
        padding: 6px;
      }

      #fashionFields .fashion-wheel-preview img {
        height: 125px;
      }

      #fashionFields .fashion-wheel-loading {
        min-height: 125px;
      }

      #fashionFields .fashion-wheel-preview-label {
        font-size: 8px;
      }

      #fashionFields .fashion-wheel-preview-name {
        font-size: 9px;
      }

      #fashionFields .fashion-wheel-hint {
        font-size: 8px;
      }
    }

    @media (max-width: 350px) {
      #fashionFields .fashion-wheel-card {
        gap: 6px;
        padding: 7px;
      }

      #fashionFields .fashion-wheel-preview img {
        height: 110px;
      }
    }

    @media (prefers-reduced-motion: reduce) {
      #fashionFields .fashion-wheel-window {
        transition: none !important;
      }
    }
  `;

  document.head.appendChild(style);
}


/* =========================================
   RENDER FASHION FIELDS
========================================= */

function renderFashionFields(host) {
  addFashionWheelStyles();

  state.answers.fashion ||= [];

  const selections = sections.fashion.map((group, gi) => {
    const saved = state.answers.fashion[gi];

    const savedOption = Array.isArray(saved) ? saved[0] : saved;

    const index = group[1].indexOf(savedOption);

    return index >= 0 ? index : 0;
  });

  host.innerHTML = sections.fashion.map((group, gi) => {
    const selected = group[1][selections[gi]];

    return `
      <section class="fashion-wheel-card" data-fashion-group="${gi}">
        <div class="fashion-wheel-left">
          <h3 class="fashion-wheel-title">${esc(group[0])}</h3>

          <div
            class="fashion-wheel-window"
            data-wheel-window="${gi}"
            tabindex="0"
            role="button"
            aria-label="Choose ${esc(group[0])}"
            aria-expanded="false"
          >
            <div
              class="fashion-wheel-selected"
              data-wheel-selected="${gi}"
            >${esc(selected)}</div>

            <div
              class="fashion-wheel-options"
              data-wheel-options="${gi}"
              role="listbox"
            >
              ${group[1].map((option, oi) => `
                <button
                  type="button"
                  class="fashion-wheel-option ${oi === selections[gi] ? "is-selected" : ""}"
                  data-wheel-option="${oi}"
                  role="option"
                  aria-selected="${oi === selections[gi]}"
                >${esc(option)}</button>
              `).join("")}
            </div>
          </div>

          <p class="fashion-wheel-hint">Hold / Click to open · Swipe to choose</p>
        </div>

        <div class="fashion-wheel-preview" data-fashion-preview="${gi}">
          <p class="fashion-wheel-preview-label">YOUR STYLE PREVIEW ♡</p>
          <div class="fashion-wheel-loading">
            <span>♡</span>
            <small>Finding your look...</small>
          </div>
        </div>
      </section>
    `;
  }).join("");

  sections.fashion.forEach((group, gi) => {
    const options = group[1];

    const windowBox = host.querySelector(
      `[data-wheel-window="${gi}"]`
    );

    const selectedDisplay = host.querySelector(
      `[data-wheel-selected="${gi}"]`
    );

    const optionsBox = host.querySelector(
      `[data-wheel-options="${gi}"]`
    );

    const optionButtons = [
      ...optionsBox.querySelectorAll("[data-wheel-option]")
    ];

    let selectedIndex = selections[gi];
    let longPressTimer = null;
    let longPressTriggered = false;
    let pointerStartX = 0;
    let pointerStartY = 0;
    let touchStartY = 0;
    let wheelLocked = false;

    function closeOptions() {
      windowBox.classList.remove("is-expanded");
      windowBox.setAttribute("aria-expanded", "false");
    }

    function openOptions() {
      host.querySelectorAll(".fashion-wheel-window.is-expanded").forEach(el => {
        if (el !== windowBox) {
          el.classList.remove("is-expanded");
          el.setAttribute("aria-expanded", "false");
        }
      });

      windowBox.classList.add("is-expanded");
      windowBox.setAttribute("aria-expanded", "true");

      requestAnimationFrame(() => {
        const selectedButton = optionButtons[selectedIndex];

        if (!selectedButton) return;

        optionsBox.scrollTop =
          selectedButton.offsetTop -
          optionsBox.clientHeight / 2 +
          selectedButton.offsetHeight / 2;
      });
    }

    function toggleOptions() {
      if (windowBox.classList.contains("is-expanded")) {
        closeOptions();
      } else {
        openOptions();
      }
    }

    function updateHighlight() {
      optionButtons.forEach((button, index) => {
        const active = index === selectedIndex;

        button.classList.toggle("is-selected", active);
        button.setAttribute("aria-selected", String(active));
      });
    }

    function chooseOption(index) {
      selectedIndex = Math.max(
        0,
        Math.min(options.length - 1, index)
      );

      selections[gi] = selectedIndex;

      const selected = options[selectedIndex];

      selectedDisplay.classList.add("changing");

      setTimeout(() => {
        selectedDisplay.textContent = selected;
        selectedDisplay.classList.remove("changing");
      }, 80);

      state.answers.fashion[gi] = [selected];

      saveState();
      updateHighlight();
      closeOptions();

      // Convert all selected indexes to their actual option names.
      const selectedNames = sections.fashion.map((item, index) => {
        return item[1][selections[index]];
      });

      updateFashionPreview(gi, selected, selectedNames);
    }

    windowBox.addEventListener("click", event => {
      if (event.target.closest("[data-wheel-option]")) return;

      if (longPressTriggered) {
        longPressTriggered = false;
        return;
      }

      toggleOptions();
    });

    windowBox.addEventListener("pointerdown", event => {
      if (event.target.closest("[data-wheel-option]")) return;
      if (event.pointerType === "mouse" && event.button !== 0) return;

      longPressTriggered = false;
      pointerStartX = event.clientX;
      pointerStartY = event.clientY;

      clearTimeout(longPressTimer);

      longPressTimer = setTimeout(() => {
        longPressTriggered = true;
        openOptions();
      }, 500);
    });

    windowBox.addEventListener("pointermove", event => {
      const movedX = Math.abs(event.clientX - pointerStartX);
      const movedY = Math.abs(event.clientY - pointerStartY);

      if (movedX > 12 || movedY > 12) {
        clearTimeout(longPressTimer);
      }
    });

    ["pointerup", "pointercancel", "pointerleave"].forEach(name => {
      windowBox.addEventListener(name, () => {
        clearTimeout(longPressTimer);
      });
    });

    windowBox.addEventListener("touchstart", event => {
      if (windowBox.classList.contains("is-expanded")) return;

      touchStartY = event.touches[0].clientY;
    }, { passive: true });

    windowBox.addEventListener("touchend", event => {
      if (windowBox.classList.contains("is-expanded")) return;

      const endY = event.changedTouches[0].clientY;
      const difference = touchStartY - endY;

      if (Math.abs(difference) < 12) return;

      const steps = Math.max(
        1,
        Math.min(4, Math.round(Math.abs(difference) / 45))
      );

      chooseOption(
        selectedIndex + (difference > 0 ? steps : -steps)
      );
    }, { passive: true });

    windowBox.addEventListener("wheel", event => {
      if (windowBox.classList.contains("is-expanded")) return;

      event.preventDefault();

      if (wheelLocked) return;

      wheelLocked = true;

      chooseOption(
        selectedIndex + (event.deltaY > 0 ? 1 : -1)
      );

      setTimeout(() => {
        wheelLocked = false;
      }, 100);
    }, { passive: false });

    optionButtons.forEach(button => {
      button.addEventListener("click", event => {
        event.stopPropagation();

        chooseOption(Number(button.dataset.wheelOption));
      });
    });

    document.addEventListener("pointerdown", event => {
      if (!windowBox.contains(event.target)) {
        closeOptions();
      }
    });

    windowBox.addEventListener("keydown", event => {
      if (event.key === "ArrowDown") {
        event.preventDefault();
        chooseOption(selectedIndex + 1);
      }

      if (event.key === "ArrowUp") {
        event.preventDefault();
        chooseOption(selectedIndex - 1);
      }

      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        toggleOptions();
      }

      if (event.key === "Escape") {
        closeOptions();
      }
    });

    const selectedNames = sections.fashion.map((item, index) => {
      return item[1][selections[index]];
    });

    updateFashionPreview(
      gi,
      options[selectedIndex],
      selectedNames
    );
  });

  state.answers.fashion = sections.fashion.map((group, gi) => [
    group[1][selections[gi]]
  ]);

  saveState();
}


/* =========================================
   OTHER SECTIONS
========================================= */

function renderFields(id) {
  const host = document.getElementById(id + "Fields");

  if (!host || !sections[id]) return;

  if (id === "fashion") {
    renderFashionFields(host);
    return;
  }

  host.innerHTML = sections[id].map((group, gi) => `
    <div class="field-group">
      <h3>${esc(group[0])} <span class="muted">(max 4)</span></h3>

      <div class="options">
        ${group[1].map(option => {
          const checked = (state.answers[id]?.[gi] || []).includes(option);

          return `
            <label class="choice">
              <input
                type="${id === "play" ? "radio" : "checkbox"}"
                name="${id}-${gi}"
                value="${esc(option)}"
                ${checked ? "checked" : ""}
              >
              <span>${esc(option)}</span>
            </label>
          `;
        }).join("")}
      </div>
    </div>
  `).join("");

  host.querySelectorAll("input").forEach(input => {
    input.addEventListener("change", () => {
      const groupIndex = Number(input.name.split("-").pop());

      const checkedInputs = [
        ...host.querySelectorAll(
          `input[name="${id}-${groupIndex}"]:checked`
        )
      ];

      if (id !== "play" && checkedInputs.length > 4) {
        input.checked = false;
        alert("You can choose a maximum of 4 options in this category ♡");
      }

      collectAnswers(id);
    });
  });
}


/* =========================================
   COLLECT ANSWERS
========================================= */

function collectAnswers(id) {
  if (id === "fashion") {
    saveState();
    return;
  }

  state.answers[id] = sections[id].map((group, gi) => {
    return [
      ...document.querySelectorAll(
        `#${id}Fields input[name="${id}-${gi}"]:checked`
      )
    ].map(input => input.value);
  });

  saveState();
}


/* =========================================
   RESULT GENERATOR
========================================= */

function showResult(id) {
  collectAnswers(id);

  const chosen = (state.answers[id] || []).flat();
  const box = document.getElementById(id + "Result");

  if (!box) return;

  if (!chosen.length) {
    box.innerHTML = "<p>Please choose some options first ♡</p>";
    box.classList.remove("hidden");
    return;
  }

  const names = {
    fashion: "Your Personal Style",
    hobbies: "Your Interest Profile",
    dreams: "Your Dream Board",
    dating: "Your Ideal Date Plan",
    play: "Your Little Vibe"
  };

  const descriptions = {
    fashion: "Your style is a mix of the things that make you feel confident and comfortable.",
    hobbies: "These are the little interests that bring colour to your everyday life.",
    dreams: "Your dreams are yours to shape, one small step at a time.",
    dating: "Here is a little plan inspired by your date preferences.",
    play: "Your choices make a fun little snapshot of your current vibe."
  };

  let extra = "";

  if (id === "dating") {
    const date = document.getElementById("datePlan")?.value;
    const time = document.getElementById("dateTime")?.value;
    const place = document.getElementById("datePlace")?.value;

    if (date) extra += `<p><strong>📅 Date:</strong> ${esc(date)}</p>`;
    if (time) extra += `<p><strong>🕒 Time:</strong> ${esc(time)}</p>`;
    if (place) extra += `<p><strong>📍 Place:</strong> ${esc(place)}</p>`;
  }

  box.innerHTML = `
    <p class="eyebrow">YOUR PERSONAL RESULT</p>
    <h3>${names[id]} ♡</h3>
    <p>${descriptions[id]}</p>
    ${extra}
    <div class="result-tags">
      ${chosen.map(x => `<span>${esc(x)}</span>`).join("")}
    </div>
  `;

  box.classList.remove("hidden");

  state.results[id] = {
    title: names[id],
    description: descriptions[id],
    choices: chosen,
    date: id === "dating" ? document.getElementById("datePlan")?.value || "" : "",
    time: id === "dating" ? document.getElementById("dateTime")?.value || "" : "",
    place: id === "dating" ? document.getElementById("datePlace")?.value || "" : "",
    updated: new Date().toISOString()
  };

  saveState();
}

document.querySelectorAll("[data-result]").forEach(btn => {
  btn.addEventListener("click", () => showResult(btn.dataset.result));
});


/* =========================================
   RESET SECTION
========================================= */

function resetSection(id) {
  state.answers[id] = [];
  delete state.results[id];

  saveState();
  renderFields(id);

  const box = document.getElementById(id + "Result");

  if (box) box.classList.add("hidden");

  if (id === "dating") {
    const date = document.getElementById("datePlan");
    const time = document.getElementById("dateTime");
    const place = document.getElementById("datePlace");

    if (date) date.value = "";
    if (time) time.value = "";
    if (place) place.value = "";
  }
}

document.querySelectorAll("[data-reset]").forEach(btn => {
  btn.addEventListener("click", () => resetSection(btn.dataset.reset));
});


/* =========================================
   SHARE CHECKBOXES
========================================= */

document.querySelectorAll("[data-share]").forEach(cb => {
  cb.checked = !!state.shares[cb.dataset.share];

  cb.addEventListener("change", () => {
    state.shares[cb.dataset.share] = cb.checked;
    saveState();
  });
});


/* =========================================
   MEMORIES
========================================= */

function renderMemories() {
  const host = document.getElementById("memoryList");

  if (!host) return;

  host.innerHTML = (state.memories || []).map((m, i) => `
    <article class="memory-item">
      <strong>${esc(m.title)}</strong>
      <small>${esc(m.date || "Date not set")}</small>
      <p>${esc(m.text)}</p>
      <button class="delete-btn" data-delete-memory="${i}">
        🗑 Delete memory
      </button>
    </article>
  `).join("") || `
    <p class="muted">No memories saved yet. Add your first memory ♡</p>
  `;

  host.querySelectorAll("[data-delete-memory]").forEach(btn => {
    btn.addEventListener("click", () => {
      const index = Number(btn.dataset.deleteMemory);

      if (confirm("Are you sure you want to delete this memory?")) {
        state.memories.splice(index, 1);
        saveState();
        renderMemories();
      }
    });
  });
}

document.getElementById("saveMemory")?.addEventListener("click", () => {
  const title = document.getElementById("memoryTitle")?.value.trim();
  const date = document.getElementById("memoryDate")?.value;
  const text = document.getElementById("memoryText")?.value.trim();

  if (!title || !text) {
    alert("Please enter a title and memory note.");
    return;
  }

  state.memories.unshift({ title, date, text });

  saveState();

  document.getElementById("memoryTitle").value = "";
  document.getElementById("memoryDate").value = "";
  document.getElementById("memoryText").value = "";

  renderMemories();
});


/* =========================================
   PRIVATE DIARY
========================================= */

let selectedMood = state.mood || "";

document.querySelectorAll("[data-mood]").forEach(btn => {
  btn.classList.toggle("selected", btn.dataset.mood === selectedMood);

  btn.addEventListener("click", () => {
    selectedMood = btn.dataset.mood;
    state.mood = selectedMood;
    saveState();

    document.querySelectorAll("[data-mood]").forEach(item => {
      item.classList.toggle("selected", item === btn);
    });
  });
});

function renderDiary() {
  const host = document.getElementById("diaryList");

  if (!host) return;

  host.innerHTML = (state.diary || []).map((entry, i) => `
    <article class="memory-item">
      <small>${esc(entry.date)} · ${esc(entry.mood)}</small>
      <p>${esc(entry.text)}</p>
      <button class="delete-btn" data-delete-diary="${i}">
        🗑 Delete entry
      </button>
    </article>
  `).join("") || `
    <p class="muted">Your private diary entries will appear here.</p>
  `;

  host.querySelectorAll("[data-delete-diary]").forEach(btn => {
    btn.addEventListener("click", () => {
      const index = Number(btn.dataset.deleteDiary);

      if (confirm("Delete this private diary entry?")) {
        state.diary.splice(index, 1);
        saveState();
        renderDiary();
      }
    });
  });
}

document.getElementById("saveDiary")?.addEventListener("click", () => {
  const text = document.getElementById("diaryText")?.value.trim();

  if (!text) {
    alert("Write a little note first.");
    return;
  }

  state.diary.unshift({
    text,
    mood: selectedMood || "No mood selected",
    date: new Date().toLocaleDateString()
  });

  saveState();

  document.getElementById("diaryText").value = "";

  renderDiary();
});


/* =========================================
   SHARE PREVIEW AND EXPORT
========================================= */

function renderShare() {
  const host = document.getElementById("sharePreview");

  if (!host) return;

  const selected = Object.keys(state.shares).filter(k => state.shares[k]);

  host.innerHTML = selected.map(k => `
    <div class="share-line">
      <span>${esc(k[0].toUpperCase() + k.slice(1))}</span>
      <span>${state.results[k] ? "Result ready to share" : "No generated result yet"}</span>
    </div>
  `).join("") || `
    <p class="muted">No sections selected for sharing yet.</p>
  `;
}

document.getElementById("prepareShare")?.addEventListener("click", () => {
  const selected = Object.keys(state.shares).filter(k => state.shares[k]);
  const box = document.getElementById("shareStatus");

  if (!box) return;

  if (!selected.length) {
    box.innerHTML = "<p>Select at least one section to share first.</p>";
    box.classList.remove("hidden");
    return;
  }

  const payload = {
    createdAt: new Date().toISOString(),

    sharedSections: selected.map(k => ({
      section: k,
      result: state.results[k] || null
    }))
  };

  const blob = new Blob(
    [JSON.stringify(payload, null, 2)],
    { type: "application/json" }
  );

  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");

  link.href = url;
  link.download = "sharmila-shared-results.json";
  link.click();

  URL.revokeObjectURL(url);

  box.innerHTML = `
    <h3>Your sharing file is ready ♡</h3>
    <p>
      Only the sections you selected have been included.
      Your private diary is excluded.
      This demo downloads a file; it does not send it online.
    </p>
  `;

  box.classList.remove("hidden");
});


/* =========================================
   START
========================================= */

Object.keys(sections).forEach(renderFields);

renderMemories();
renderDiary();
renderShare();
