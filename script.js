(function () {
    const root = document.documentElement;
    const track = document.getElementById("track");
    const pager = document.getElementById("pager");

    const DEFAULT_CONFIG = {
        photo: "bg.png",
        handle: "JEK",
        footer: "jekwaves",
        blurMax: "12px",
        glassBlur: "15px",
        sectionTop: "clamp(5.5rem, 16vh, 7.5rem)",
 slideDuration: "0.6s",
 pager: true,
 hero: {
     italic: "Songs as stories",
     bold: "no fixed formula.",
     meta: "Trying to figure out",
     sub: "how to put <strong>notes</strong> together"
 },
 sections: []
    };

    function parseLayoutTxt(rawText) {
        const cfg = {
            ...DEFAULT_CONFIG,
            hero: { ...DEFAULT_CONFIG.hero },
            sections: []
        };

        const lines = rawText.replace(/\r\n/g, "\n").split("\n");
        let currentSection = null;
        let collectingText = null; // { section, paragraphs: string[], currentBlock: string[] }

        function flushTextBlock() {
            if (!collectingText) return;
            if (collectingText.currentBlock.length > 0) {
                collectingText.paragraphs.push(collectingText.currentBlock.join(" "));
                collectingText.currentBlock = [];
            }
            if (collectingText.paragraphs.length > 0 && collectingText.section) {
                collectingText.section.items.push({
                    type: "text",
                    paragraphs: collectingText.paragraphs.slice()
                });
            }
            collectingText = null;
        }

        for (let i = 0; i < lines.length; i++) {
            const rawLine = lines[i];
            const trimmed = rawLine.trim();

            // Gestione blocco testo multi-riga indentato
            if (collectingText) {
                const isIndented = /^(\s{2,}|\t)/.test(rawLine);
                if (isIndented) {
                    if (!trimmed) {
                        if (collectingText.currentBlock.length > 0) {
                            collectingText.paragraphs.push(collectingText.currentBlock.join(" "));
                            collectingText.currentBlock = [];
                        }
                    } else if (trimmed === "---") {
                        if (collectingText.currentBlock.length > 0) {
                            collectingText.paragraphs.push(collectingText.currentBlock.join(" "));
                            collectingText.currentBlock = [];
                        }
                    } else {
                        collectingText.currentBlock.push(trimmed);
                    }
                    continue;
                } else {
                    flushTextBlock();
                }
            }

            if (!trimmed || trimmed.startsWith("#")) continue;

            // Nuova sezione: [section: Titolo]
            const secMatch = trimmed.match(/^\[section:\s*(.+?)\s*\]$/i);
            if (secMatch) {
                currentSection = {
                    title: secMatch[1],
                    align: "auto",
                    spacer: true,
                    footer: false,
                    items: []
                };
                cfg.sections.push(currentSection);
                continue;
            }

            const colonIdx = trimmed.indexOf(":");
            if (colonIdx === -1) continue;

            const key = trimmed.slice(0, colonIdx).trim().toLowerCase();
            const val = trimmed.slice(colonIdx + 1).trim();

            if (!currentSection) {
                if (key === "photo" && val) cfg.photo = val;
                else if (key === "handle") cfg.handle = val;
                else if (key === "footer") cfg.footer = val;
                else if (key === "blur_max" && val) cfg.blurMax = val;
                else if (key === "glass_blur" && val) cfg.glassBlur = val;
                else if (key === "section_top" && val) cfg.sectionTop = val;
                else if (key === "slide_duration" && val) cfg.slideDuration = val;
                else if (key === "pager") cfg.pager = val.toLowerCase() !== "false";
                else if (key === "hero.italic") cfg.hero.italic = val;
                else if (key === "hero.bold") cfg.hero.bold = val;
                else if (key === "hero.meta") cfg.hero.meta = val;
                else if (key === "hero.sub") cfg.hero.sub = val;
            } else {
                if (key === "align") {
                    currentSection.align = ["auto", "center", "top"].includes(val.toLowerCase())
                    ? val.toLowerCase()
                    : "auto";
                } else if (key === "spacer") {
                    currentSection.spacer = val.toLowerCase() !== "false";
                } else if (key === "footer") {
                    currentSection.footer = val.toLowerCase() === "true";
                } else if (key === "link") {
                    const parts = val.split("|").map(s => s.trim());
                    if (parts[0] && parts[1]) {
                        currentSection.items.push({
                            type: "link",
                            label: parts[0],
                            url: parts[1],
                            target: parts[2] || "_blank"
                        });
                    }
                } else if (key === "text") {
                    if (val) {
                        currentSection.items.push({
                            type: "text",
                            paragraphs: [val]
                        });
                    } else {
                        collectingText = {
                            section: currentSection,
                            paragraphs: [],
                            currentBlock: []
                        };
                    }
                }
            }
        }

        flushTextBlock();
        return cfg;
    }

    function applyVisualVars(cfg) {
        const safeUrl = cfg.photo.replace(/"/g, "%22");
        root.style.setProperty("--photo-url", `url("${safeUrl}")`);
        root.style.setProperty("--max-blur", cfg.blurMax);
        root.style.setProperty("--glass-blur", `blur(${cfg.glassBlur}) saturate(130%)`);
        root.style.setProperty("--section-top", cfg.sectionTop);
        root.style.setProperty("--slide-duration", cfg.slideDuration);
        pager.classList.toggle("is-hidden", !cfg.pager);
    }

    function renderPage(cfg) {
        applyVisualVars(cfg);
        track.innerHTML = "";
        pager.innerHTML = "";

        // 1. Hero
        const heroEl = document.createElement("header");
        heroEl.className = "slide";
        heroEl.innerHTML = `
        <div class="column macro-hero">
        <div class="top-bar"><span>${cfg.handle}</span></div>
        <div class="hero-bottom">
        <div class="brand-row">
        <svg class="brand-mark" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <circle cx="12" cy="12" r="10" fill="#ffffff"/>
        <path d="M6.8 9.4c3.4-1 7.2-.7 10.6 1.1" stroke="#2f352f" stroke-width="1.65" stroke-linecap="round"/>
        <path d="M7.5 12.3c2.8-.8 5.9-.5 8.8 1" stroke="#2f352f" stroke-width="1.45" stroke-linecap="round"/>
        <path d="M8.1 15c2.2-.6 4.7-.4 6.9.8" stroke="#2f352f" stroke-width="1.25" stroke-linecap="round"/>
        </svg>
        <span class="brand-label">${cfg.handle}</span>
        </div>
        <p class="headline-italic">${cfg.hero.italic}</p>
        <h1 class="headline-bold">${cfg.hero.bold}</h1>
        <p class="meta-line">${cfg.hero.meta}</p>
        <p class="sub-line">${cfg.hero.sub}</p>
        </div>
        </div>
        `;
        track.appendChild(heroEl);

        // 2. Sezioni
        cfg.sections.forEach(function (sec, idx) {
            const sectionEl = document.createElement("section");
            sectionEl.className = "slide";
            const headingId = "sec-h-" + idx;
            sectionEl.setAttribute("aria-labelledby", headingId);

            const itemsHtml = sec.items.map(function (item) {
                if (item.type === "link") {
                    const isBlank = item.target !== "_self";
                    const targetAttr = isBlank ? ` target="_blank" rel="noopener noreferrer"` : "";
                    const srText = isBlank ? `<span class="sr-only"> (apre in una nuova scheda)</span>` : "";
                    return `
                    <a class="glass-btn glass-surface" href="${item.url}"${targetAttr}>
                    <span>${item.label}${srText}</span>
                    <span class="muted" aria-hidden="true">↗</span>
                    </a>
                    `;
                }
                if (item.type === "text") {
                    const pHtml = item.paragraphs.map(p => `<p>${p}</p>`).join("");
                    return `<div class="text-bubble glass-surface">${pHtml}</div>`;
                }
                return "";
            }).join("");

            const footerHtml = sec.footer ? `
            <footer class="foot">
            <button type="button" data-go="0">↑ Top</button>
            <span>${cfg.footer}</span>
            </footer>
            ` : "";

            sectionEl.innerHTML = `
            <div class="column macro-section" data-align="${sec.align}" data-spacer="${sec.spacer ? "1" : "0"}">
            <div class="section-inner">
            <h2 id="${headingId}" class="macro-title">${sec.title}</h2>
            <div class="stack">${itemsHtml}</div>
            ${footerHtml}
            </div>
            <div class="end-spacer" aria-hidden="true"></div>
            </div>
            `;
            track.appendChild(sectionEl);
        });

        initNavigationAndLayout();
    }

    function initNavigationAndLayout() {
        const slides = Array.from(document.querySelectorAll(".slide"));
        const sectionCols = Array.from(document.querySelectorAll(".macro-section"));

        function syncSectionModes() {
            sectionCols.forEach(function (col) {
                const slide = col.closest(".slide");
                const inner = col.querySelector(".section-inner");
                if (!slide || !inner) return;

                const mode = col.getAttribute("data-align") || "auto";
                const useSpacer = col.getAttribute("data-spacer") !== "0";

                col.classList.remove("is-top", "is-spacer");

                if (mode === "top") {
                    col.classList.add("is-top");
                    if (useSpacer) col.classList.add("is-spacer");
                    return;
                }

                if (mode === "center") {
                    return;
                }

                // "auto": centrato se sta nello schermo; allineato in alto con spacer speculare se eccede
                const available = slide.clientHeight - 96;
                if (inner.offsetHeight > available) {
                    col.classList.add("is-top");
                    if (useSpacer) col.classList.add("is-spacer");
                }
            });
        }

        const dots = slides.map(function (_, i) {
            const btn = document.createElement("button");
            btn.className = "pager-dot";
            btn.type = "button";
            const label = i === 0 ? "Vai a inizio" : "Vai a " + (slides[i].querySelector(".macro-title")?.textContent || ("sezione " + i));
            btn.setAttribute("aria-label", label);
            btn.setAttribute("aria-current", i === 0 ? "true" : "false");
            btn.addEventListener("click", () => goTo(i));
            pager.appendChild(btn);
            return btn;
        });

        document.querySelectorAll("[data-go]").forEach(btn => {
            btn.addEventListener("click", () => goTo(Number(btn.getAttribute("data-go"))));
        });

        let current = 0;
        let locked = false;
        let touchStartY = 0;
        let startedAtTop = false;
        let startedAtBottom = false;
        let edgeArmedDir = 0;
        let edgeTimer = null;

        const maxIndex = slides.length - 1;
        const LOCK_MS = 620;
        const EDGE_ARM_MS = 240;
        const EDGE_EPSILON = 2;
        const SWIPE_THRESHOLD = 48;

        function isAtTop(el) {
            return el.scrollTop <= EDGE_EPSILON;
        }

        function isAtBottom(el) {
            return el.scrollTop + el.clientHeight >= el.scrollHeight - EDGE_EPSILON;
        }

        function disarmEdge() {
            edgeArmedDir = 0;
            if (edgeTimer) {
                clearTimeout(edgeTimer);
                edgeTimer = null;
            }
        }

        function armEdgeAfterPause(dir) {
            if (edgeArmedDir === dir || edgeTimer) return;
            edgeTimer = setTimeout(function () {
                edgeTimer = null;
                const slide = slides[current];
                if (dir > 0 && isAtBottom(slide)) edgeArmedDir = 1;
                else if (dir < 0 && isAtTop(slide)) edgeArmedDir = -1;
            }, EDGE_ARM_MS);
        }

        function goTo(index) {
            const next = Math.min(Math.max(index, 0), maxIndex);
            if (next === current) return;

            syncSectionModes();
            const goingBackUp = next < current;
            const targetSlide = slides[next];

            if (goingBackUp) {
                targetSlide.scrollTop = Math.max(0, targetSlide.scrollHeight - targetSlide.clientHeight);
            } else {
                targetSlide.scrollTop = 0;
            }

            disarmEdge();
            current = next;
            root.style.setProperty("--active-index", String(current));
            root.style.setProperty("--section-blur", current === 0 ? "0" : "1");
            dots.forEach((d, i) => d.setAttribute("aria-current", i === current ? "true" : "false"));

            locked = true;
            setTimeout(() => { locked = false; }, LOCK_MS);
        }

        slides.forEach(function (slide) {
            slide.addEventListener("scroll", function () {
                if (slide !== slides[current]) return;
                if (!isAtBottom(slide) && edgeArmedDir === 1) disarmEdge();
                if (!isAtTop(slide) && edgeArmedDir === -1) disarmEdge();
            }, { passive: true });
        });

        window.addEventListener("wheel", function (e) {
            const slide = slides[current];
            const goingDown = e.deltaY > 0;
            const goingUp = e.deltaY < 0;

            if (locked) {
                e.preventDefault();
                return;
            }

            if (goingDown && isAtBottom(slide) && current < maxIndex) {
                e.preventDefault();
                if (Math.abs(e.deltaY) < 14) return;
                if (edgeArmedDir === 1) {
                    goTo(current + 1);
                } else {
                    armEdgeAfterPause(1);
                }
            } else if (goingUp && isAtTop(slide) && current > 0) {
                e.preventDefault();
                if (Math.abs(e.deltaY) < 14) return;
                if (edgeArmedDir === -1) {
                    goTo(current - 1);
                } else {
                    armEdgeAfterPause(-1);
                }
            } else {
                disarmEdge();
            }
        }, { passive: false });

        slides.forEach(function (slide) {
            slide.addEventListener("touchstart", function (e) {
                if (e.touches.length !== 1) return;
                touchStartY = e.touches[0].clientY;
                startedAtTop = isAtTop(slide);
                startedAtBottom = isAtBottom(slide);
            }, { passive: true });

            slide.addEventListener("touchend", function (e) {
                if (locked || e.changedTouches.length !== 1) return;
                const deltaY = touchStartY - e.changedTouches[0].clientY;
                if (Math.abs(deltaY) < SWIPE_THRESHOLD) return;

                if (deltaY > 0 && startedAtBottom && isAtBottom(slide) && current < maxIndex) {
                    goTo(current + 1);
                } else if (deltaY < 0 && startedAtTop && isAtTop(slide) && current > 0) {
                    goTo(current - 1);
                }
            }, { passive: true });
        });

        window.addEventListener("keydown", function (e) {
            if (locked) return;
            const slide = slides[current];
            if ((e.key === "ArrowDown" || e.key === "PageDown") && isAtBottom(slide) && current < maxIndex) {
                e.preventDefault();
                goTo(current + 1);
            } else if ((e.key === "ArrowUp" || e.key === "PageUp") && isAtTop(slide) && current > 0) {
                e.preventDefault();
                goTo(current - 1);
            }
        });

        window.addEventListener("resize", syncSectionModes, { passive: true });
        syncSectionModes();
    }

    // Carica layout.txt (con fallback se aperto in locale senza server)
    fetch("layout.txt", { cache: "no-store" })
    .then(function (res) {
        if (!res.ok) throw new Error("HTTP " + res.status);
        return res.text();
    })
    .then(function (txt) {
        renderPage(parseLayoutTxt(txt));
    })
    .catch(function () {
        renderPage(DEFAULT_CONFIG);
    });
})();
