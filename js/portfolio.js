// Портфоліо: інтерактив.
document.addEventListener("DOMContentLoaded", () => {
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const body = document.body;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

  requestAnimationFrame(() => body.classList.add("is-loaded"));

  /* Шапка: фон після скролу, ховається при прокрутці вниз */
  const navbar = $(".navbar");
  let lastY = scrollY;
  const onNav = () => {
    const y = scrollY;
    navbar.classList.toggle("is-scrolled", y > 20);
    navbar.classList.toggle("is-hidden", y > 400 && y > lastY && !body.classList.contains("menu-open"));
    lastY = y;
  };

  /* Мобільне меню */
  $("[data-menu]").addEventListener("click", () => body.classList.toggle("menu-open"));
  $$(".mobile-menu a").forEach(a => a.addEventListener("click", () => body.classList.remove("menu-open")));

  /* Активний пункт меню */
  const links = $$(".navbar_link");
  const sections = links.map(l => $(l.getAttribute("href")));
  const onActive = () => {
    const mid = innerHeight * .4;
    let idx = -1;
    sections.forEach((s, i) => { if (s && s.getBoundingClientRect().top < mid) idx = i; });
    links.forEach((l, i) => l.classList.toggle("is-active", i === idx));
  };

  /* Поява блоків при скролі */
  $$("[data-stagger]").forEach(g => $$(":scope > [data-reveal]", g).forEach((el, i) => el.style.setProperty("--i", i)));
  let pending = $$("[data-reveal]");
  const show = el => { el.classList.add("is-inview"); pending = pending.filter(p => p !== el); };
  const checkReveal = () => {
    const lim = innerHeight * .92;
    pending.forEach(el => { const r = el.getBoundingClientRect(); if (r.top < lim && r.bottom > 0) show(el); });
  };
  if ("IntersectionObserver" in window && !reduce) {
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { show(e.target); io.unobserve(e.target); } }),
      { threshold: .08, rootMargin: "0px 0px -6% 0px" });
    pending.forEach(el => io.observe(el));
  } else pending.forEach(show);

  /* Легкий паралакс */
  const par = reduce ? [] : $$("[data-parallax]");
  const onParallax = () => {
    par.forEach(el => {
      const r = el.getBoundingClientRect();
      const off = (r.top + r.height / 2 - innerHeight / 2) * Number(el.dataset.parallax);
      el.style.translate = `0 ${off.toFixed(1)}px`;
    });
  };

  /* Прогортання скриншота в «браузері»: висота вікна для розрахунку */
  const setScreens = () => $$(".browser_screen").forEach(s => s.style.setProperty("--screen-h", s.clientHeight + "px"));
  setScreens();
  addEventListener("resize", setScreens);

  let ticking = false;
  addEventListener("scroll", () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => { onNav(); onActive(); onParallax(); if (pending.length) checkReveal(); ticking = false; });
  }, { passive: true });
  addEventListener("load", () => { checkReveal(); setScreens(); });
  onNav(); onActive(); onParallax();

  /* Форма: на Netlify заявки приходять на пошту */
  const form = $(".contact_form");
  const btn = $("button[type=submit]", form);
  form.addEventListener("submit", async e => {
    e.preventDefault();
    let ok = true;
    $$("input[required]", form).forEach(i => { const bad = !i.value.trim(); i.classList.toggle("is-error", bad); if (bad) ok = false; });
    if (!ok) return;
    $(".contact_error", form).hidden = true;
    btn.disabled = true; btn.textContent = "Надсилаю…";
    try {
      const onNetlify = /netlify\.app$/.test(location.hostname) || document.documentElement.dataset.netlify === "on";
      if (location.protocol !== "file:" && !onNetlify) { $(".contact_error", form).hidden = false; btn.disabled = false; btn.textContent = "Надіслати заявку"; return; }
      if (location.protocol !== "file:") {
        const res = await fetch("/", { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body: new URLSearchParams(new FormData(form)).toString() });
        if (!res.ok) throw new Error(res.status);
      }
      form.reset();
      $(".contact_success", form).hidden = false;
      btn.textContent = "Надіслано ✓";
    } catch {
      $(".contact_error", form).hidden = false;
      btn.disabled = false; btn.textContent = "Надіслати заявку";
    }
  });

  addEventListener("keydown", e => { if (e.key === "Escape") body.classList.remove("menu-open"); });
});
