import { DEFAULTS } from "./types.js";
const els = {
    enabled: document.getElementById("enabled"),
    highContrast: document.getElementById("highContrast"),
    numberBoost: document.getElementById("numberBoost"),
    fontScaleValue: document.getElementById("fontScaleValue"),
    lineHeightValue: document.getElementById("lineHeightValue"),
    fontMinus: document.getElementById("fontMinus"),
    fontPlus: document.getElementById("fontPlus"),
    lineMinus: document.getElementById("lineMinus"),
    linePlus: document.getElementById("linePlus"),
    presets: document.querySelectorAll(".presets button"),
    resetBtn: document.getElementById("resetBtn"),
};
const FONT_MIN = 1.0;
const FONT_MAX = 2.0;
const LINE_MIN = 1.2;
const LINE_MAX = 2.0;
const STEP = 0.1;
function getCurrentSettings() {
    return {
        enabled: els.enabled.checked,
        highContrast: els.highContrast.checked,
        numberBoost: els.numberBoost.checked,
        fontScale: parseFloat(els.fontScaleValue.textContent?.replace("x", "") || "1.2"),
        lineHeight: parseFloat(els.lineHeightValue.textContent?.replace("x", "") || "1.6"),
        letterSpacing: 0,
    };
}
function setupUI(settings) {
    els.enabled.checked = settings.enabled;
    els.highContrast.checked = settings.highContrast;
    els.numberBoost.checked = settings.numberBoost;
    els.fontScaleValue.textContent = settings.fontScale.toFixed(1) + "x";
    els.lineHeightValue.textContent = settings.lineHeight.toFixed(1) + "x";
}
function saveSettings(settings) {
    chrome.storage.sync.set({ ls_settings: settings });
    chrome.tabs.query({ active: true, currentWindow: true }, ([tab]) => {
        if (tab?.id) {
            chrome.tabs.sendMessage(tab.id, { type: "LS_APPLY", settings }, () => {
                if (chrome.runtime.lastError) {
                    console.warn("[LupaSênior] Nenhum content script ativo na aba atual.");
                }
            });
        }
    });
}
function loadSettings() {
    return new Promise((resolve) => {
        chrome.storage.sync.get({ ls_settings: DEFAULTS }, (data) => {
            resolve({ ...DEFAULTS, ...data.ls_settings });
        });
    });
}
function bindEvents() {
    els.enabled.addEventListener("change", () => saveSettings(getCurrentSettings()));
    els.highContrast.addEventListener("change", () => saveSettings(getCurrentSettings()));
    els.numberBoost.addEventListener("change", () => saveSettings(getCurrentSettings()));
    els.fontMinus.addEventListener("click", () => {
        let val = parseFloat(els.fontScaleValue.textContent.replace("x", ""));
        val = Math.max(FONT_MIN, val - STEP);
        els.fontScaleValue.textContent = val.toFixed(1) + "x";
        saveSettings(getCurrentSettings());
    });
    els.fontPlus.addEventListener("click", () => {
        let val = parseFloat(els.fontScaleValue.textContent.replace("x", ""));
        val = Math.min(FONT_MAX, val + STEP);
        els.fontScaleValue.textContent = val.toFixed(1) + "x";
        saveSettings(getCurrentSettings());
    });
    els.lineMinus.addEventListener("click", () => {
        let val = parseFloat(els.lineHeightValue.textContent.replace("x", ""));
        val = Math.max(LINE_MIN, val - STEP);
        els.lineHeightValue.textContent = val.toFixed(1) + "x";
        saveSettings(getCurrentSettings());
    });
    els.linePlus.addEventListener("click", () => {
        let val = parseFloat(els.lineHeightValue.textContent.replace("x", ""));
        val = Math.min(LINE_MAX, val + STEP);
        els.lineHeightValue.textContent = val.toFixed(1) + "x";
        saveSettings(getCurrentSettings());
    });
    els.presets.forEach((btn) => {
        btn.addEventListener("click", () => {
            let preset = { ...DEFAULTS };
            if (btn.dataset.preset === "normal") {
                preset = { ...DEFAULTS };
            }
            else if (btn.dataset.preset === "medium") {
                preset = { ...DEFAULTS, fontScale: 1.3, highContrast: true, lineHeight: 1.8 };
            }
            else if (btn.dataset.preset === "large") {
                preset = { ...DEFAULTS, fontScale: 1.6, highContrast: true, lineHeight: 2.0 };
            }
            setupUI(preset);
            saveSettings(preset);
        });
    });
    els.resetBtn.addEventListener("click", () => {
        setupUI(DEFAULTS);
        saveSettings(DEFAULTS);
    });
}
loadSettings()
    .then((settings) => setupUI(settings))
    .finally(() => bindEvents());
console.log("[LupaSênior] popup carregado.");
