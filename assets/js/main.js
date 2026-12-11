const headerHTML = `
<header class="header">
  <div class="header__inner">
    <a class="brand" href="index.html" aria-label="На головну">
      <strong>Тетяна Щукіна</strong>
      <span>Web Developer | Менеджерський підхід</span>
    </a>
    <nav class="nav" id="nav" aria-label="Головна навігація">
      <a href="index.html">Головна</a>
      <a href="services.html">Послуги та ціни</a>
      <a href="index.html#approach">Про підхід</a>
      <a href="contacts.html">Контакти</a>
    </nav>
    <a class="header__phone" href="tel:+380632805829">Зателефонувати +380 63 280 58 29</a>
    <button class="menu-toggle" type="button" aria-label="Відкрити меню" aria-expanded="false"><span></span><span></span></button>
  </div>
</header>`;

const footerHTML = `
<footer class="footer">
  <div class="footer__inner">
    <p>© 2026 Щукіна Тетяна. Web Developer. Менеджерський підхід.</p>
    <div class="footer__contacts">
      <span>Телефон:</span><br>
      <a href="tel:+380632805829">+380 63 280 58 29</a>
    </div>
    <div class="footer__case">
      <span>Головний кейс:</span>
      <a href="http://cx.ua" target="_blank" rel="noopener noreferrer">Створений сайт: cx.ua ↗</a>
    </div>
  </div>
</footer>`;

document.getElementById('header').innerHTML = headerHTML;
document.getElementById('footer').innerHTML = footerHTML;

const path = location.pathname.split('/').pop() || 'index.html';
document.querySelectorAll('.nav a').forEach(link => {
  const href = link.getAttribute('href').split('#')[0];
  if (href === path) link.classList.add('active');
});

const approachLink = document.querySelector('a[href="index.html#approach"]');
if (path === 'index.html') {
  approachLink.href = '#approach';
  document.querySelector('.philosophy').id = 'approach';
}

const toggle = document.querySelector('.menu-toggle');
const nav = document.querySelector('.nav');
toggle.addEventListener('click', () => {
  const open = nav.classList.toggle('open');
  document.body.classList.toggle('menu-open', open);
  toggle.setAttribute('aria-expanded', String(open));
});

nav.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
  nav.classList.remove('open');
  document.body.classList.remove('menu-open');
  toggle.setAttribute('aria-expanded', 'false');
}));

const observer = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      observer.unobserve(entry.target);
    }
  });
}, { threshold: 0.12 });
document.querySelectorAll('.reveal').forEach(el => observer.observe(el));

const form = document.getElementById('contact-form');
if (form) {
  form.addEventListener('submit', event => {
    event.preventDefault();
    const status = document.getElementById('form-status');
    if (status) {
      status.textContent = 'Дякую! Для швидкого зв’язку телефонуйте: +380 63 280 58 29.';
    }
  });
}

const visual = document.getElementById('hero-visual');
if (visual && window.matchMedia('(pointer: fine)').matches) {
  const layers = visual.querySelectorAll('[data-depth]');
  visual.addEventListener('mousemove', event => {
    const rect = visual.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width - 0.5;
    const y = (event.clientY - rect.top) / rect.height - 0.5;
    layers.forEach(layer => {
      const depth = Number(layer.dataset.depth);
      layer.style.translate = `${x * depth}px ${y * depth}px`;
    });
  });
  visual.addEventListener('mouseleave', () => {
    layers.forEach(layer => { layer.style.translate = '0 0'; });
  });
}
