// Агентство нерухомості: інтерактив.
document.addEventListener("DOMContentLoaded", () => {
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const body = document.body;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

  requestAnimationFrame(() => body.classList.add("is-loaded"));

  /* Шапка темнішає після скролу */
  const header = $(".header");
  const onScroll = () => header.classList.toggle("is-scrolled", scrollY > 40);

  /* Мобільне меню */
  const burger = $(".header_burger");
  const toggleMenu = open => {
    body.classList.toggle("menu-open", open);
    burger.setAttribute("aria-expanded", open);
  };
  burger.addEventListener("click", () => toggleMenu(!body.classList.contains("menu-open")));
  $$(".mobile-menu a").forEach(a => a.addEventListener("click", () => toggleMenu(false)));
  addEventListener("keydown", e => { if (e.key === "Escape") toggleMenu(false); });

  /* Активний пункт меню */
  const links = $$(".header_link");
  const targets = links.map(l => $(l.getAttribute("href")));
  const onActive = () => {
    let idx = -1;
    targets.forEach((t, i) => { if (t && t.getBoundingClientRect().top < innerHeight * .4) idx = i; });
    links.forEach((l, i) => l.classList.toggle("is-active", i === idx));
  };

  /* Поява блоків при скролі, з затримкою всередині сіток */
  $$(".stats_grid, .services_grid, .objects_grid, .steps_grid, .reviews_grid, .why_list").forEach(g =>
    $$(":scope > [data-reveal]", g).forEach((el, i) => el.style.setProperty("--i", i % 4)));
  const reveal = $$("[data-reveal]");
  if ("IntersectionObserver" in window && !reduce) {
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add("is-inview"); io.unobserve(e.target); }
    }), { threshold: .1, rootMargin: "0px 0px -5% 0px" });
    reveal.forEach(el => io.observe(el));
  } else reveal.forEach(el => el.classList.add("is-inview"));

  /* Лічильники в цифрах */
  const fmt = n => n.toLocaleString("uk-UA").replace(/\s/g, " ");
  const counters = $$("[data-count]");
  const runCounter = el => {
    const end = Number(el.dataset.count), suf = el.dataset.suffix || "", t0 = performance.now(), dur = 1400;
    const tick = t => {
      const p = Math.min((t - t0) / dur, 1), v = Math.round(end * (1 - Math.pow(1 - p, 3)));
      el.textContent = fmt(v) + (p === 1 ? suf : "");
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };
  if ("IntersectionObserver" in window && !reduce) {
    const co = new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting) { runCounter(e.target); co.unobserve(e.target); }
    }), { threshold: .6 });
    counters.forEach(el => co.observe(el));
  }

  /* Фільтр об'єктів */
  $$(".filter_btn").forEach(btn => btn.addEventListener("click", () => {
    $$(".filter_btn").forEach(b => b.classList.toggle("is-active", b === btn));
    const f = btn.dataset.filter;
    $$(".object").forEach(o => o.classList.toggle("is-hidden", f !== "all" && o.dataset.type !== f));
  }));

  /* Форма: перевірка полів і повідомлення «Дякуємо» */
  const form = $(".contact_form");
  const phone = $("input[name=phone]", form);
  phone.addEventListener("focus", () => { if (!phone.value) phone.value = "+380"; });
  phone.addEventListener("input", () => { phone.value = phone.value.replace(/[^\d+ ()-]/g, ""); });
  form.addEventListener("submit", e => {
    e.preventDefault();
    const name = $("input[name=name]", form);
    const badName = !name.value.trim();
    const badPhone = phone.value.replace(/\D/g, "").length < 12;
    name.classList.toggle("is-error", badName);
    phone.classList.toggle("is-error", badPhone);
    if (badName || badPhone) return;
    form.reset();
    $(".form_success", form).hidden = false;
    $("button[type=submit]", form).textContent = "Заявку надіслано ✓";
  });

  let ticking = false;
  addEventListener("scroll", () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => { onScroll(); onActive(); ticking = false; });
  }, { passive: true });
  onScroll(); onActive();
});
