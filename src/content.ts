interface LSSettings {
  enabled: boolean;
  fontScale: number;
  highContrast: boolean;
  numberBoost: boolean;
  lineHeight: number;
  letterSpacing: number;
}

const DEFAULTS: LSSettings = {
  enabled: true,
  fontScale: 1.2,
  highContrast: false,
  numberBoost: true,
  lineHeight: 1.6,
  letterSpacing: 0
};

function applySettings(settings: LSSettings): void {
  const html = document.documentElement;

  html.classList.toggle("ls-active", settings.enabled);
  html.classList.toggle("ls-contrast-high", settings.highContrast && settings.enabled);
  html.classList.toggle("ls-number-boost", settings.numberBoost && settings.enabled);

  html.style.setProperty("--ls-scale", settings.fontScale.toString());
  html.style.setProperty("--ls-line", settings.lineHeight.toString());
  html.style.setProperty("--ls-letter", settings.letterSpacing + "em");

  if (settings.enabled && settings.numberBoost) {
    highlightNumbers(document.body);
    startObserver();
  }
}

function highlightNumbers(root: HTMLElement | null): void {
  if (!root) return;

  try {
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
    const toProcess: Text[] = [];
    let node: Node | null;

    while ((node = walker.nextNode())) {
      const textNode = node as Text;
      if (/\d/.test(textNode.nodeValue || "")) {
        toProcess.push(textNode);
      }
    }

    for (const textNode of toProcess) {
      const parent = textNode.parentElement;
      if (!parent) continue;
      if (parent.classList.contains("ls-number")) continue;

      const parts = (textNode.nodeValue || "").split(/(\d[\d.,%/-]*)/);
      const frag = document.createDocumentFragment();

      for (const part of parts) {
        if (!part) continue;
        if (/\d/.test(part)) {
          const span = document.createElement("span");
          span.className = "ls-number";
          span.textContent = part;
          frag.appendChild(span);
        } else {
          frag.appendChild(document.createTextNode(part));
        }
      }

      textNode.parentNode?.replaceChild(frag, textNode);
    }
  } catch (error) {
    console.error("[LupaSênior] erro ao destacar números", error);
  }
}

let observerStarted = false;
function startObserver(): void {
  if (observerStarted) return;
  if (!document.body) return;

  const obs = new MutationObserver((mutations) => {
    for (const m of mutations) {
      Array.from(m.addedNodes).forEach((node) => {
        if (node.nodeType === Node.TEXT_NODE) {
          highlightNumbers(node.parentElement as HTMLElement);
        } else if (node.nodeType === Node.ELEMENT_NODE) {
          highlightNumbers(node as HTMLElement);
        }
      });
    }
  });

  obs.observe(document.body, { childList: true, subtree: true });
  observerStarted = true;
}

// Escuta mensagens do popup
chrome.runtime.onMessage.addListener((msg) => {
  if (msg?.type === "LS_APPLY") {
    applySettings(msg.settings as LSSettings);
  }
});

// Aplica configs salvas ao abrir
chrome.storage.sync.get({ ls_settings: DEFAULTS }, ({ ls_settings }) => {
  applySettings(ls_settings as LSSettings);
});

// Atualiza se configs mudarem em outra aba
chrome.storage.onChanged.addListener((changes, area) => {
  if (area === "sync" && changes.ls_settings) {
    applySettings(changes.ls_settings.newValue as LSSettings);
  }
});

console.log("[LupaSênior] content script carregado.");