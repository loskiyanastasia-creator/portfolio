// MDENTAL GROUP: анімації під час скролу та інтерактив (без бібліотек).
// У Webflow: Site settings → Custom code → Footer code.
document.addEventListener("DOMContentLoaded", () => {
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const body = document.body;

  /* ---------- 1. Поява блоків під час скролу ---------- */
  // Нащадки [data-stagger] отримують затримку по черзі (--i)
  $$("[data-stagger]").forEach(group =>
    $$(":scope > [data-reveal]", group).forEach((el, i) => el.style.setProperty("--i", i)));

  let pending = $$("[data-reveal]");
  const show = el => { el.classList.add("is-inview"); pending = pending.filter(p => p !== el); };
  // Запасна перевірка (на випадок, якщо IntersectionObserver не спрацював, напр. при переході по якорю)
  const checkReveal = () => {
    const limit = innerHeight * 0.92;
    pending.forEach(el => { const r = el.getBoundingClientRect(); if (r.top < limit && r.bottom > 0) show(el); });
  };
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(entries => {
      entries.forEach(e => { if (e.isIntersecting) { show(e.target); io.unobserve(e.target); } });
    }, { threshold: 0.15, rootMargin: "0px 0px -8% 0px" });
    pending.forEach(el => io.observe(el));
  } else {
    pending.forEach(show);
  }
  addEventListener("load", checkReveal);

  /* ---------- 2. Header, прогрес скролу, кнопка «вгору», паралакс ---------- */
  const header = $(".header");
  const progress = $(".scroll-progress");
  const toTop = $(".to-top");
  const callBar = $(".call-bar");
  const heroImg = $(".hero_image-wrap");
  const parallax = $$("[data-parallax]");
  let ticking = false;

  function onScroll() {
    const y = scrollY;
    const max = document.documentElement.scrollHeight - innerHeight;
    header.classList.toggle("is-scrolled", y > 40);
    progress.style.transform = `scaleX(${max > 0 ? y / max : 0})`;
    toTop.classList.toggle("is-visible", y > innerHeight);
    if (callBar) callBar.classList.toggle("is-visible", y > innerHeight * 0.6);
    if (pending.length) checkReveal();

    if (!reduce) {
      // hero: фото повільніше за сторінку + легке збільшення
      if (heroImg && y < innerHeight * 1.2) heroImg.style.transform = `translate3d(0, ${y * 0.35}px, 0) scale(${1 + y * 0.0002})`;
      // елементи з data-parallax="швидкість"
      parallax.forEach(el => {
        const r = el.getBoundingClientRect();
        if (r.bottom < -200 || r.top > innerHeight + 200) return;
        const center = r.top + r.height / 2 - innerHeight / 2;
        const speed = parseFloat(el.dataset.parallax) || 0.1;
        const axis = el.dataset.parallaxAxis === "x" ? "X" : "Y";
        el.style.transform = `translate${axis}(${(-center * speed).toFixed(1)}px)`;
      });
    }
    ticking = false;
  }
  addEventListener("scroll", () => { if (!ticking) { requestAnimationFrame(onScroll); ticking = true; } }, { passive: true });
  addEventListener("resize", onScroll);
  onScroll();

  toTop.addEventListener("click", () => scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" }));

  /* ---------- 3. Активний пункт меню ---------- */
  const links = $$(".header_link");
  const sections = links.map(l => $(l.getAttribute("href"))).filter(Boolean);
  const navIO = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      links.forEach(l => l.classList.toggle("is-active", l.getAttribute("href") === "#" + e.target.id));
    });
  }, { rootMargin: "-45% 0px -50% 0px" });
  sections.forEach(s => navIO.observe(s));

  /* ---------- 4. Мобільне меню ---------- */
  const menu = $(".mobile-menu");
  const burger = $(".header_burger");
  const setMenu = open => {
    menu.classList.toggle("is-open", open);
    body.classList.toggle("menu-open", open);
    body.classList.toggle("is-locked", open);
    burger.setAttribute("aria-expanded", open);
  };
  burger.addEventListener("click", () => setMenu(!menu.classList.contains("is-open")));
  $$("a", menu).forEach(a => a.addEventListener("click", () => setMenu(false)));

  /* ---------- 5. Слайдер команди ---------- */
  const slider = $(".team_slider");
  if (slider) {
    const track = $(".team_track", slider);
    const cards = $$(".team_card", track);
    const prev = $("[data-team-prev]");
    const next = $("[data-team-next]");
    let index = 0;
    const perView = () => {
      const w = cards[0].getBoundingClientRect().width;
      return Math.max(1, Math.round(slider.getBoundingClientRect().width / w));
    };
    const maxIndex = () => Math.max(0, cards.length - perView());
    const go = i => {
      index = Math.min(Math.max(i, 0), maxIndex());
      const gap = parseFloat(getComputedStyle(track).gap) || 0;
      track.style.transform = `translateX(${-index * (cards[0].getBoundingClientRect().width + gap)}px)`;
      prev.disabled = index === 0;
      next.disabled = index >= maxIndex();
    };
    prev.addEventListener("click", () => go(index - 1));
    next.addEventListener("click", () => go(index + 1));
    addEventListener("resize", () => go(index));
    // свайп
    let startX = null;
    track.addEventListener("pointerdown", e => { startX = e.clientX; });
    addEventListener("pointerup", e => {
      if (startX === null) return;
      const dx = e.clientX - startX; startX = null;
      if (Math.abs(dx) > 40) go(index + (dx < 0 ? 1 : -1));
    });
    go(0);
  }

  /* ---------- 6. Акордеон послуг ---------- */
  $$(".service_toggle").forEach(btn => btn.addEventListener("click", () => {
    const item = btn.closest(".service");
    const open = !item.classList.contains("is-open");
    $$(".service.is-open").forEach(s => { s.classList.remove("is-open"); $(".service_toggle", s).setAttribute("aria-expanded", "false"); });
    item.classList.toggle("is-open", open);
    btn.setAttribute("aria-expanded", open);
  }));

  /* ---------- 7. Модалка «Записатися на консультацію» ---------- */
  const modal = $(".modal");
  const openModal = (doctor) => {
    modal.classList.remove("is-sent");
    $(".form_error", modal).hidden = true;
    const select = $("[name=doctor]", modal);
    if (select) select.value = doctor || "";
    modal.classList.add("is-open");
    body.classList.add("is-locked");
    setTimeout(() => $("input", modal).focus(), 300);
  };
  const closeModal = () => { modal.classList.remove("is-open"); if (!menu.classList.contains("is-open")) body.classList.remove("is-locked"); };
  $$("[data-modal-open]").forEach(b => b.addEventListener("click", e => {
    e.preventDefault(); setMenu(false); openModal(b.dataset.doctor);
  }));
  $$("[data-modal-close]").forEach(b => b.addEventListener("click", closeModal));
  modal.addEventListener("click", e => { if (e.target === modal) closeModal(); });
  addEventListener("keydown", e => { if (e.key === "Escape") { closeModal(); setMenu(false); } });

  // Відправка заявки на пошту через FormSubmit (formsubmit.co), без реєстрації.
  // ПЕРША заявка надішле на цю адресу лист «Activate form»: натисніть у ньому кнопку, і далі
  // заявки приходитимуть автоматично. У Webflow форму обробляє сам Webflow: цей код тоді не потрібен.
  const FORM_EMAIL = "mdental.groupp@gmail.com"; // ← пошта, на яку приходять заявки
  const form = $("form", modal);
  const formError = $(".form_error", form);
  const submitBtn = $(".form_submit", form);
  const showError = html => { formError.innerHTML = html; formError.hidden = false; };

  form.addEventListener("submit", async e => {
    e.preventDefault();
    formError.hidden = true;
    if (!form.reportValidity()) return;
    const f = form.elements;
    if (f._honey.value) return; // бот

    const btnText = submitBtn.textContent;
    submitBtn.disabled = true;
    submitBtn.textContent = "Надсилаємо…";
    try {
      const res = await fetch(`https://formsubmit.co/ajax/${FORM_EMAIL}`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({
          _subject: `Запис на консультацію: ${f.name.value.trim()}`,
          _template: "table",
          _captcha: "false",
          "Ім'я": f.name.value.trim(),
          "Телефон": f.phone.value,
          "Бажана дата": f.date.value ? f.date.value.split("-").reverse().join(".") : "не вказано",
          "Коментар": f.comment.value.trim() || "—"
        })
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || String(data.success) !== "true") throw new Error(data.message || res.status);
      modal.classList.add("is-sent");
      form.reset();
    } catch (err) {
      console.error("Форма запису:", err);
      showError('Не вдалося надіслати заявку. Спробуйте ще раз або зателефонуйте: <a href="tel:+380534506412">+38 (053) 450 64 12</a>');
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = btnText;
    }
  });

  // Маска телефону +380
  const phone = $("[name=phone]", modal);
  phone.addEventListener("focus", () => { if (!phone.value) phone.value = "+380 "; });
  phone.addEventListener("input", () => {
    const d = phone.value.replace(/\D/g, "").replace(/^380/, "").slice(0, 9);
    const p = [d.slice(0, 2), d.slice(2, 5), d.slice(5, 7), d.slice(7, 9)].filter(Boolean);
    phone.value = "+380 " + p.join(" ");
  });

  // Мінімальна дата: сьогодні
  const date = $("[name=date]", modal);
  if (date) date.min = new Date().toISOString().split("T")[0];
});
