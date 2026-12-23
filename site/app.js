(() => {
  const RELEASES_REPO = "Veil-Team/veil-releases";
  const FALLBACK_VERSION = "0.1.0-alpha.19";

  const I18N = {
    ru: {
      "nav.features": "Возможности",
      "nav.downloads": "Загрузки",
      "nav.docs": "Документация",
      "hero.title": "Сеть меняется. Сессия продолжается.",
      "hero.lead": "Veil — L3 VPN для нестабильных сетей. Если условия меняются, Veil может переключить транспорт, сохранив текущую сессию.",
      "hero.ctaPrimary": "Скачать Veil",
      "hero.ctaSecondary": "Открыть документацию",
      "hero.platforms": "Windows / Android / Entware · Сервер для Linux и Windows",
      "globe.pause": "Пауза",
      "globe.next": "Следующий маршрут",
      "globe.refine": "Уточнить точку",
      "feat.title": "Что Veil делает с трафиком",
      "feat.lead": "Прокрутите или выберите шаг — каждый механизм показан в работе.",
      "feat.more": "Подробнее в документации →",
      "story.s1.t": "Сессия переживает смену сети",
      "story.s1.d": "Одна сессия удерживает несколько независимых путей доставки. Когда основной канал проседает или переходит с Wi-Fi на LTE, трафик переходит на резервный транспорт без обрыва звонков, игр и загрузок.",
      "story.s2.t": "Нативный клиент для Windows и Android",
      "story.s2.d": "Один экран без перегруза: состояние туннеля, локация выхода и живая статистика. На Windows работает System Proxy без прав администратора или полный TUN с Kill Switch; если запущен другой прокси — Veil не перезатирает его молча.",
      "story.s3.t": "Решите, что идёт через Veil",
      "story.s3.d": "Переключайте Rule и Global в один клик. Базы GeoIP и GeoSite, региональные пресеты обхода, исключения для отдельных приложений (Per-app) и блокировка рекламы работают прямо в ядре без лишних утилит.",
      "story.s4.t": "Один ключ — до 8 устройств",
      "story.s4.d": "Вставьте ссылку <code>veil://</code>, перенесите ключ с компьютера на телефон через QR-код или подключите подписку. Каждое устройство получает собственный адрес в туннеле и не вытесняет остальные.",
      "story.s5.t": "Автономный сервер без БД и телеметрии",
      "story.s5.d": "Один статический бинарь для Linux или Windows. Состояние хранится в трёх локальных JSON-файлах; квоты трафика и ограничения скорости применяются к живым сессиям без перезапуска и разрывов.",
      "viz.s1.head": "ТРАНСПОРТ И СЕССИЯ",
      "viz.s1.foot": "Верхняя волна остаётся непрерывной в момент сбоя и восстановления канала.",
      "viz.s2.head": "ИНТЕРФЕЙС КЛИЕНТА",
      "viz.s2.desk": "Десктоп",
      "viz.s2.mob": "Компактный",
      "viz.s2.foot": "Реальный экран клиента. Чувствительные адреса и провайдер скрыты.",
      "viz.s3.head": "ПОТОКИ ТРАФИКА",
      "viz.s3.foot": "Переключите Rule / Global, чтобы увидеть перераспределение потоков в реальном времени.",
      "viz.s4.head": "ОДИН КЛЮЧ · ДО 8 УСТРОЙСТВ",
      "viz.s4.foot": "Устройства запоминают свой адрес и не выбивают друг друга при переподключении.",
      "viz.s5.replay": "Повторить",
      "viz.s5.foot": "Изменения списка пользователей, квот и скорости применяются горячо, без разрыва туннелей.",
      "story.prev": "← Назад",
      "story.next": "Далее →",
      "dl.title": "Выберите сборку",
      "dl.lead": "Проверьте скачанный файл по SHA256SUMS из того же выпуска.",
      "dl.verLabel": "Выпуск:",
      "dl.dateLabel": "Дата:",
      "dl.changelog": "Что изменилось",
      "dl.haveKey": "Уже есть ключ → Быстрый старт",
      "dl.col.plat": "Платформа",
      "dl.col.file": "Файл",
      "dl.col.arch": "Архитектура",
      "dl.col.size": "Размер",
      "dl.col.action": "Скачать",
      "dl.sums": "Скачать SHA256SUMS",
      "dl.verify": "Проверить файл",
      "dl.verifyTitle": "Проверьте скачанный файл",
      "dl.verifyDesc": "Сравните SHA256 скачанного файла с записью для его точного имени в файле SHA256SUMS этого выпуска. Если сумма не совпадает — скачайте файл заново из этого выпуска.",
      "dl.act.download": "Скачать",
      "dl.act.apk": "Скачать APK",
      "dl.act.ipk": "Скачать IPK",
      "dl.sub.and": "Инструкция установки",
      "dl.sub.ent": "Как узнать архитектуру",
      "dl.sub.srv": "Инструкция",
      "dl.recTag": "Рекомендуется",
      "dl.err.fallback": "Не удалось обновить список — показан последний известный выпуск.",
      "dl.err.retry": "Повторить",
      "qs.title": "От ключа до подключения",
      "qs.lead": "Если у вас уже есть ключ Veil, начните здесь.",
      "qs.s1.t": "Установите клиент",
      "qs.s1.d": "Выберите сборку для своего устройства в <a class=\"text-link\" href=\"#downloads\">реестре загрузок</a>.",
      "qs.s2.t": "Добавьте ключ",
      "qs.s2.d": "Откройте ссылку <code>veil://</code> или отсканируйте QR-код из клиента на ПК. Для подписки есть <a class=\"text-link\" href=\"docs.html#keys\">отдельная инструкция</a>.",
      "qs.s3.t": "Нажмите «Подключить»",
      "qs.s3.d": "Проверьте статус в приложении. Если нужно направлять через Veil только часть трафика, откройте <a class=\"text-link\" href=\"docs.html#routing\">инструкцию по режиму Rule</a>.",
      "footer.repo": "Репозиторий релизов",
      "footer.sums": "Контрольные суммы",
      "ui.copy": "Копировать",
      "ui.copied": "Скопировано",
      "docs.searchBtn": "Поиск по документации",
      "docs.sectionsBtn": "Разделы",
      "docs.tocTitle": "На этой странице",
      "docs.g.start": "Старт",
      "docs.g.clients": "Клиенты",
      "docs.g.config": "Настройка",
      "docs.g.ops": "Эксплуатация",
      "docs.n.getting-started": "Начало работы",
      "docs.n.windows": "Windows",
      "docs.n.android": "Android",
      "docs.n.entware": "Entware / Keenetic",
      "docs.n.keys": "Ключи, QR и подписки",
      "docs.n.routing": "Маршрутизация",
      "docs.n.capture": "System Proxy и TUN",
      "docs.n.server": "Свой сервер",
      "docs.n.updates": "Обновление и SHA256",
      "docs.n.troubleshooting": "Устранение неполадок"
    },
    en: {
      "nav.features": "Capabilities",
      "nav.downloads": "Downloads",
      "nav.docs": "Documentation",
      "hero.title": "The network changes. The session continues.",
      "hero.lead": "Veil is an L3 VPN built for unstable networks. When conditions shift, Veil can switch transports while keeping your active session intact.",
      "hero.ctaPrimary": "Download Veil",
      "hero.ctaSecondary": "Open documentation",
      "hero.platforms": "Windows / Android / Entware · Server for Linux and Windows",
      "globe.pause": "Pause",
      "globe.next": "Next route",
      "globe.refine": "Refine point",
      "feat.title": "What Veil does with traffic",
      "feat.lead": "Scroll or choose a step — each mechanism is shown live.",
      "feat.more": "Read more in docs →",
      "story.s1.t": "Sessions survive network shifts",
      "story.s1.d": "One session maintains multiple independent delivery paths. When the primary link degrades or switches from Wi-Fi to LTE, traffic moves to the backup transport without dropping calls, games, or downloads.",
      "story.s2.t": "Native Windows & Android client",
      "story.s2.d": "One uncluttered screen: tunnel state, exit region, and live statistics. Windows supports elevation-free System Proxy or full-device TUN with Kill Switch; if another proxy is running, Veil never overwrites it silently.",
      "story.s3.t": "Decide what goes through Veil",
      "story.s3.d": "Toggle Rule and Global in one click. GeoIP and GeoSite datasets, regional bypass presets, Per-app exclusions, and optional ad blocking run directly in the core.",
      "story.s4.t": "One key — up to 8 devices",
      "story.s4.d": "Paste a <code>veil://</code> link, transfer a key from desktop to phone via QR code, or add a subscription. Each device keeps its own tunnel address without kicking others offline.",
      "story.s5.t": "Standalone server, zero telemetry",
      "story.s5.d": "A single static binary for Linux or Windows. State lives in three local JSON files; traffic quotas and rate caps hot-reload onto live sessions without restarts or disconnects.",
      "viz.s1.head": "TRANSPORT & SESSION",
      "viz.s1.foot": "The top session waveform stays continuous through link drop and recovery.",
      "viz.s2.head": "CLIENT INTERFACE",
      "viz.s2.desk": "Desktop",
      "viz.s2.mob": "Compact",
      "viz.s2.foot": "Actual client interface. Sensitive addresses and provider are redacted.",
      "viz.s3.head": "TRAFFIC FLOWS",
      "viz.s3.foot": "Toggle Rule / Global to see live traffic routing update.",
      "viz.s4.head": "ONE KEY · UP TO 8 DEVICES",
      "viz.s4.foot": "Devices remember their assigned address and stay connected concurrently.",
      "viz.s5.replay": "Replay",
      "viz.s5.foot": "User list, quotas, and rate limits apply hot without dropping active tunnels.",
      "story.prev": "← Previous",
      "story.next": "Next →",
      "dl.title": "Choose a build",
      "dl.lead": "Verify the downloaded file against SHA256SUMS from the same release.",
      "dl.verLabel": "Release:",
      "dl.dateLabel": "Date:",
      "dl.changelog": "What changed",
      "dl.haveKey": "Already have a key → Quick start",
      "dl.col.plat": "Platform",
      "dl.col.file": "File",
      "dl.col.arch": "Architecture",
      "dl.col.size": "Size",
      "dl.col.action": "Download",
      "dl.sums": "Download SHA256SUMS",
      "dl.verify": "Verify file",
      "dl.verifyTitle": "Verify the downloaded file",
      "dl.verifyDesc": "Compare the SHA256 hash of the file you downloaded with the matching filename entry in SHA256SUMS from this release. If it does not match, re-download from this release.",
      "dl.act.download": "Download",
      "dl.act.apk": "Download APK",
      "dl.act.ipk": "Download IPK",
      "dl.sub.and": "Install guide",
      "dl.sub.ent": "Check architecture",
      "dl.sub.srv": "Server guide",
      "dl.recTag": "Recommended",
      "dl.err.fallback": "Could not refresh releases — showing the last known release.",
      "dl.err.retry": "Retry",
      "qs.title": "From key to connection",
      "qs.lead": "If you already have a Veil key, start here.",
      "qs.s1.t": "Install the client",
      "qs.s1.d": "Pick the build for your device from the <a class=\"text-link\" href=\"#downloads\">downloads registry</a>.",
      "qs.s2.t": "Add your key",
      "qs.s2.d": "Open a <code>veil://</code> link or scan a QR code from the desktop client. Subscriptions have a <a class=\"text-link\" href=\"docs.html#keys\">dedicated guide</a>.",
      "qs.s3.t": "Click Connect",
      "qs.s3.d": "Confirm status in the app. To route only part of your traffic through Veil, open the <a class=\"text-link\" href=\"docs.html#routing\">Rule mode guide</a>.",
      "footer.repo": "Releases repository",
      "footer.sums": "Checksums",
      "ui.copy": "Copy",
      "ui.copied": "Copied",
      "docs.searchBtn": "Search docs",
      "docs.sectionsBtn": "Sections",
      "docs.tocTitle": "On this page",
      "docs.g.start": "Start",
      "docs.g.clients": "Clients",
      "docs.g.config": "Configuration",
      "docs.g.ops": "Operations",
      "docs.n.getting-started": "Getting started",
      "docs.n.windows": "Windows",
      "docs.n.android": "Android",
      "docs.n.entware": "Entware / Keenetic",
      "docs.n.keys": "Keys, QR & subscriptions",
      "docs.n.routing": "Routing",
      "docs.n.capture": "System Proxy & TUN",
      "docs.n.server": "Own server",
      "docs.n.updates": "Updates & SHA256",
      "docs.n.troubleshooting": "Troubleshooting"
    }
  };

  let currentLang = detectInitialLang();
  let releaseSnapshot = buildFallbackSnapshot(FALLBACK_VERSION);

  function detectInitialLang() {
    const saved = localStorage.getItem("veil_lang");
    if (saved === "ru" || saved === "en") return saved;
    return "en";
  }

  function t(key) {
    return (I18N[currentLang] && I18N[currentLang][key]) || I18N.en[key] || key;
  }

  function applyLanguage(lang) {
    currentLang = lang;
    localStorage.setItem("veil_lang", lang);
    document.documentElement.lang = lang;

    if (document.body.dataset.page === "docs") {
      document.title = lang === "ru" ? "Veil | Документация" : "Veil | Documentation";
    } else {
      document.title = lang === "ru"
        ? "Veil | Сеть меняется. Сессия продолжается."
        : "Veil | The network changes. The session continues.";
    }

    document.querySelectorAll(".lang-btn").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.lang === lang);
    });

    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const val = t(el.dataset.i18n);
      if (el.tagName === "INPUT" && el.hasAttribute("placeholder")) {
        el.placeholder = val;
      } else {
        el.innerHTML = val;
      }
    });

    if (document.body.dataset.page === "home") {
      renderDownloadTable();
    }

    window.dispatchEvent(new CustomEvent("veil:langchange", { detail: { lang } }));
  }

  function formatBytes(bytes) {
    if (!bytes || typeof bytes !== "number") return "—";
    const mb = bytes / (1024 * 1024);
    return mb >= 1 ? `${mb.toFixed(1)} MB` : `${Math.round(bytes / 1024)} KB`;
  }

  function buildFallbackSnapshot(ver) {
    const tag = `v${ver}`;
    const base = `https://github.com/${RELEASES_REPO}/releases/download/${tag}`;
    const mk = (name) => ({ name, url: `${base}/${name}`, size: 0 });
    return {
      version: ver,
      tag,
      date: "",
      htmlUrl: `https://github.com/${RELEASES_REPO}/releases/tag/${tag}`,
      checksumUrl: `${base}/SHA256SUMS`,
      assets: [
        mk(`veil-${ver}-setup.exe`),
        mk(`veil-${ver}-win64.zip`),
        mk(`veil-${ver}-android.apk`),
        mk(`veil-core_${ver}_mipselsf-k3.4.ipk`),
        mk(`veil-core_${ver}_aarch64-3.10.ipk`),
        mk(`veil-core_${ver}_armv7sf-k3.2.ipk`),
        mk(`veil-server-${ver}-linux-amd64`),
        mk(`veil-server-${ver}-linux-arm64`),
        mk(`veil-server-${ver}-linux-armv7`),
        mk(`veil-server-${ver}-win64.exe`)
      ]
    };
  }

  function detectRecommendedBuildId() {
    const ua = navigator.userAgent || "";
    const plat = (navigator.userAgentData && navigator.userAgentData.platform) || navigator.platform || "";
    const hint = `${ua} ${plat}`;
    if (/Android/i.test(hint)) return "android";
    if (/Windows/i.test(hint)) return "windows-setup";
    if (/Linux/i.test(hint)) {
      if (/aarch64|arm64/i.test(hint)) return "server-linux-arm64";
      if (/armv7/i.test(hint)) return "server-linux-armv7";
      return "server-linux-amd64";
    }
    return null;
  }

  function classifyAssets(assets) {
    const rows = [];
    const pick = (re) => assets.find((a) => re.test(a.name));
    const srvLabel = currentLang === "ru" ? "Сервер" : "Server";

    const add = (id, plat, subLink, subKey, asset, arch, actKey) => {
      if (!asset) return;
      rows.push({ id, plat, subLink, subKey, asset, arch, actKey });
    };

    add("windows-setup", "Windows", null, null, pick(/-setup\.exe$/i), "x64 installer", "dl.act.download");
    add("windows-zip", "Windows (portable)", null, null, pick(/-win64\.zip$/i), "x64 zip", "dl.act.download");
    add("android", "Android", "docs.html#android", "dl.sub.and", pick(/-android\.apk$/i), "arm64", "dl.act.apk");
    add("entware-mips", "Entware / Keenetic", "docs.html#entware", "dl.sub.ent", pick(/mipselsf.*\.ipk$/i), "mipselsf-k3.4", "dl.act.ipk");
    add("entware-arm64", "Entware / Keenetic", null, null, pick(/aarch64.*\.ipk$/i), "aarch64-3.10", "dl.act.ipk");
    add("entware-armv7", "Entware / Keenetic", null, null, pick(/armv7sf.*\.ipk$/i), "armv7sf-k3.2", "dl.act.ipk");
    add("server-linux-amd64", `${srvLabel} (Linux)`, "docs.html#server", "dl.sub.srv", pick(/veil-server-.*-linux-amd64$/i), "linux/amd64", "dl.act.download");
    add("server-linux-arm64", `${srvLabel} (Linux)`, null, null, pick(/veil-server-.*-linux-arm64$/i), "linux/arm64", "dl.act.download");
    add("server-linux-armv7", `${srvLabel} (Linux)`, null, null, pick(/veil-server-.*-linux-armv7$/i), "linux/armv7", "dl.act.download");
    add("server-win", `${srvLabel} (Windows)`, "docs.html#server", "dl.sub.srv", pick(/veil-server-.*-win64\.exe$/i), "windows/x64", "dl.act.download");
    return rows;
  }

  function renderDownloadTable() {
    const tbody = document.getElementById("dl-tbody");
    if (!tbody) return;

    const tagEl = document.getElementById("release-tag");
    const dateRow = document.getElementById("release-date-row");
    const dateEl = document.getElementById("release-date");
    const notesLink = document.getElementById("release-notes-link");
    const sumsLink = document.getElementById("release-checksums");

    if (tagEl) tagEl.textContent = releaseSnapshot.tag;
    if (dateEl && dateRow) {
      if (releaseSnapshot.date) {
        dateEl.textContent = releaseSnapshot.date;
        dateRow.style.display = "";
      } else {
        dateRow.style.display = "none";
      }
    }
    if (notesLink) notesLink.href = releaseSnapshot.htmlUrl;
    if (sumsLink) sumsLink.href = releaseSnapshot.checksumUrl;

    const rows = classifyAssets(releaseSnapshot.assets);
    if (rows.length === 0) {
      tbody.innerHTML = `<tr><td colspan="5">${currentLang === "ru" ? "В этом выпуске нет файлов." : "No files in this release."}</td></tr>`;
      return;
    }

    const recId = detectRecommendedBuildId();
    if (recId) {
      const recIdx = rows.findIndex((r) => r.id === recId);
      if (recIdx > 0) {
        const [recRow] = rows.splice(recIdx, 1);
        rows.unshift(recRow);
      }
    }

    tbody.innerHTML = rows.map((r) => {
      const isRec = recId && r.id === recId;
      const badge = isRec ? `<span class="dl-rec-tag">${t("dl.recTag")}</span>` : "";
      const sub = r.subLink ? `<a class="dl-plat-sub text-link" href="${r.subLink}">${t(r.subKey)}</a>` : "";
      return `
        <tr${isRec ? ' class="dl-rec"' : ""}>
          <td class="dl-plat">${r.plat}${badge}${sub}</td>
          <td class="dl-file">${r.asset.name}</td>
          <td class="dl-arch">${r.arch}</td>
          <td class="dl-size">${formatBytes(r.asset.size)}</td>
          <td class="dl-action"><a class="dl-link${isRec ? " rec" : ""}" href="${r.asset.url}" target="_blank" rel="noopener">${t(r.actKey)}</a></td>
        </tr>
      `;
    }).join("");
  }

  async function fetchReleaseSnapshot() {
    const statusEl = document.getElementById("dl-status");
    try {
      const res = await fetch(`https://api.github.com/repos/${RELEASES_REPO}/releases?per_page=1`, {
        headers: { Accept: "application/vnd.github+json" }
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const list = await res.json();
      if (!Array.isArray(list) || list.length === 0) throw new Error("empty");
      const rel = list[0];
      const tag = rel.tag_name || `v${FALLBACK_VERSION}`;
      const assets = (rel.assets || []).map((a) => ({
        name: a.name,
        url: a.browser_download_url,
        size: a.size
      }));
      const checksum = assets.find((a) => a.name === "SHA256SUMS");
      releaseSnapshot = {
        version: tag.replace(/^v/, ""),
        tag,
        date: rel.published_at ? rel.published_at.slice(0, 10) : "",
        htmlUrl: rel.html_url || `https://github.com/${RELEASES_REPO}/releases`,
        checksumUrl: checksum ? checksum.url : `https://github.com/${RELEASES_REPO}/releases`,
        assets
      };
      if (statusEl) statusEl.style.display = "none";
      renderDownloadTable();
    } catch {
      if (statusEl) {
        statusEl.style.display = "flex";
        statusEl.className = "dl-status-msg";
        statusEl.innerHTML = `<span>${t("dl.err.fallback")}</span><button class="ctrl-btn" type="button" id="dl-retry">${t("dl.err.retry")}</button>`;
        const retry = document.getElementById("dl-retry");
        if (retry) retry.addEventListener("click", fetchReleaseSnapshot);
      }
    }
  }

  function initHeaderScroll() {
    const header = document.getElementById("site-header");
    if (!header || document.body.dataset.page === "docs") return;
    const onScroll = () => header.classList.toggle("scrolled", window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  function initVerifyToggle() {
    const btn = document.getElementById("verify-toggle");
    const box = document.getElementById("verify-box");
    if (!btn || !box) return;
    btn.addEventListener("click", () => {
      const open = box.classList.toggle("open");
      btn.setAttribute("aria-expanded", String(open));
    });
  }

  function initScrollReveal() {
    const items = document.querySelectorAll(".reveal");
    if (!items.length) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced || window.location.hash || !("IntersectionObserver" in window)) {
      items.forEach((el) => el.classList.add("visible"));
      return;
    }

    const observer = new IntersectionObserver((entries) => {
      let delay = 0;
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.style.transitionDelay = `${Math.min(delay, 135)}ms`;
        entry.target.classList.add("visible");
        observer.unobserve(entry.target);
        delay += 45;
      });
    }, { threshold: 0.1, rootMargin: "0px 0px -32px 0px" });

    items.forEach((el) => observer.observe(el));
  }

  function initCopyButtons() {
    document.addEventListener("click", async (e) => {
      const btn = e.target.closest(".copy-btn");
      if (!btn) return;
      const text = btn.dataset.copy || "";
      try {
        await navigator.clipboard.writeText(text);
        btn.classList.add("copied");
        btn.textContent = t("ui.copied");
        setTimeout(() => {
          btn.classList.remove("copied");
          btn.textContent = t("ui.copy");
        }, 1600);
      } catch {
        // Manual selection remains available
      }
    });
  }

  function initMobileMenu() {
    const btn = document.getElementById("mobile-menu-btn");
    const nav = document.getElementById("nav-links");
    if (!btn || !nav) return;
    btn.addEventListener("click", () => {
      const open = nav.classList.toggle("open");
      btn.setAttribute("aria-expanded", String(open));
    });
    nav.querySelectorAll("a").forEach((a) => {
      a.addEventListener("click", () => {
        nav.classList.remove("open");
        btn.setAttribute("aria-expanded", "false");
      });
    });
  }

  function initLangSwitch() {
    document.querySelectorAll(".lang-btn").forEach((btn) => {
      btn.addEventListener("click", () => applyLanguage(btn.dataset.lang));
    });
  }

  window.VeilSite = {
    getLang: () => currentLang,
    t
  };

  initHeaderScroll();
  initLangSwitch();
  initMobileMenu();
  initVerifyToggle();
  initCopyButtons();
  initScrollReveal();
  applyLanguage(currentLang);
  if (document.body.dataset.page === "home") {
    fetchReleaseSnapshot();
  }
})();
