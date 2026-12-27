import { useEffect, useRef, useState } from "react";

const PHONE = "+380632805829";
const PHONE_TEXT = "+380 63 280 58 29";
const TELEGRAM = "https://t.me/aura504";
const VIBER = "viber://chat?number=%2B380632805829";
const AURA_URL = "https://aura.cx.ua";

function HeroScene() {
  const hostRef = useRef(null);

  useEffect(() => {
    const reducedData = window.navigator.connection?.saveData;
    const smallScreen = window.matchMedia("(max-width: 680px)").matches;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (smallScreen || reducedData || reducedMotion) return;

    let disposed = false;
    let cleanup = () => {};
    let firstFrameId;
    let secondFrameId;
    let idleFrameId;
    let idleCallbackId;
    let fallbackTimeoutId;

    const yieldToMainThread = () => new Promise((resolve) => {
      if (typeof window.requestIdleCallback === "function") {
        window.requestIdleCallback(resolve, { timeout: 250 });
      } else {
        window.requestAnimationFrame(() => resolve());
      }
    });

    const loadScene = async () => {
      const THREE = await import("three");
      await yieldToMainThread();
      if (disposed || !hostRef.current) return;
      const host = hostRef.current;
      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100);
      camera.position.z = 6.2;
      const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: "high-performance" });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.8));
      host.appendChild(renderer.domElement);
      await yieldToMainThread();
      if (disposed || !hostRef.current) return;

      const geometry = new THREE.IcosahedronGeometry(1.65, 4);
      const material = new THREE.ShaderMaterial({
        transparent: true,
        wireframe: true,
        uniforms: {
          uTime: { value: 0 },
          uMouse: { value: new THREE.Vector2(0, 0) },
          uColor: { value: new THREE.Color("#45A29E") },
        },
        vertexShader: `
          uniform float uTime;
          uniform vec2 uMouse;
          varying vec3 vPosition;
          float noise(vec3 p) {
            return sin(p.x * 3.0 + uTime * 0.7) * sin(p.y * 3.4 - uTime * 0.5) * sin(p.z * 3.2 + uTime * 0.35);
          }
          void main() {
            vec3 p = position;
            p += normal * (noise(normal) * 0.11);
            p.x += uMouse.x * 0.08 * (p.z + 1.65);
            p.y += uMouse.y * 0.08 * (p.z + 1.65);
            vPosition = p;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
          }
        `,
        fragmentShader: `
          uniform vec3 uColor;
          varying vec3 vPosition;
          void main() {
            float edge = smoothstep(-1.8, 1.8, vPosition.z);
            gl_FragColor = vec4(uColor, 0.32 + edge * 0.38);
          }
        `,
      });
      const sphere = new THREE.Mesh(geometry, material);
      sphere.rotation.z = 0.15;
      scene.add(sphere);
      await yieldToMainThread();
      if (disposed || !hostRef.current) return;

      const pointsGeometry = new THREE.BufferGeometry();
      const count = 460;
      const positions = new Float32Array(count * 3);
      for (let i = 0; i < count; i++) {
        const radius = 2.4 + Math.random() * 1.7;
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.acos(2 * Math.random() - 1);
        positions[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
        positions[i * 3 + 1] = radius * Math.sin(phi) * Math.sin(theta);
        positions[i * 3 + 2] = radius * Math.cos(phi);
      }
      pointsGeometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
      const pointsMaterial = new THREE.PointsMaterial({ color: "#C9A96A", size: 0.018, transparent: true, opacity: 0.56 });
      const points = new THREE.Points(pointsGeometry, pointsMaterial);
      scene.add(points);
      await yieldToMainThread();
      if (disposed || !hostRef.current) return;

      const resize = () => {
        const { width, height } = host.getBoundingClientRect();
        renderer.setSize(width, height, false);
        camera.aspect = width / height;
        camera.updateProjectionMatrix();
      };
      resize();
      const observer = new ResizeObserver(resize);
      observer.observe(host);
      const onPointer = (event) => {
        const rect = host.getBoundingClientRect();
        material.uniforms.uMouse.value.set(
          ((event.clientX - rect.left) / rect.width - 0.5) * 2,
          -((event.clientY - rect.top) / rect.height - 0.5) * 2,
        );
      };
      host.addEventListener("pointermove", onPointer);

      const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      let frame = 0;
      let elapsed = 0;
      let previousTime = 0;
      let visible = false;
      const animate = (time) => {
        frame = requestAnimationFrame(animate);
        if (previousTime) elapsed += (time - previousTime) / 1000;
        previousTime = time;
        material.uniforms.uTime.value = elapsed;
        sphere.rotation.y = elapsed * 0.12;
        points.rotation.y = -elapsed * 0.025;
        renderer.render(scene, camera);
      };
      const visibilityObserver = new IntersectionObserver(([entry]) => {
        if (entry.isIntersecting && !visible) {
          visible = true;
          if (!reduceMotion) frame = requestAnimationFrame(animate);
          else renderer.render(scene, camera);
        } else if (!entry.isIntersecting && visible) {
          visible = false;
          cancelAnimationFrame(frame);
          frame = 0;
          previousTime = 0;
        }
      });
      visibilityObserver.observe(host);
      renderer.render(scene, camera);

      cleanup = () => {
        cancelAnimationFrame(frame);
        observer.disconnect();
        visibilityObserver.disconnect();
        host.removeEventListener("pointermove", onPointer);
        geometry.dispose();
        material.dispose();
        pointsGeometry.dispose();
        pointsMaterial.dispose();
        renderer.dispose();
        renderer.domElement.remove();
      };
    };

    const startWhenIdle = () => {
      if (typeof window.requestIdleCallback === "function") {
        idleCallbackId = window.requestIdleCallback(() => {
          idleFrameId = window.requestAnimationFrame(loadScene);
        }, { timeout: 3000 });
      } else {
        fallbackTimeoutId = window.setTimeout(loadScene, 1200);
      }
    };
    firstFrameId = window.requestAnimationFrame(() => {
      secondFrameId = window.requestAnimationFrame(startWhenIdle);
    });

    return () => {
      disposed = true;
      window.cancelAnimationFrame(firstFrameId);
      if (secondFrameId !== undefined) window.cancelAnimationFrame(secondFrameId);
      if (idleFrameId !== undefined) window.cancelAnimationFrame(idleFrameId);
      if (idleCallbackId !== undefined) window.cancelIdleCallback(idleCallbackId);
      if (fallbackTimeoutId !== undefined) window.clearTimeout(fallbackTimeoutId);
      cleanup();
    };
  }, []);

  return <div className="hero-scene" ref={hostRef} aria-hidden="true" />;
}

function Header() {
  const [open, setOpen] = useState(false);
  return (
    <header className="header">
      <a className="brand" href="#top" aria-label="Digital Asset Studio — на головну">
        <span className="brand-mark">DA</span>
        <span className="brand-name"><span>Independent Digital Engineering</span><span>UA · Global</span></span>
      </a>
      <button className="menu-toggle" type="button" aria-label="Відкрити меню" aria-expanded={open} onClick={() => setOpen(!open)}>
        <span /><span />
      </button>
      <nav className={open ? "nav open" : "nav"} aria-label="Головна навігація">
        <a href="#philosophy" onClick={() => setOpen(false)}>Філософія</a>
        <a href="#capabilities" onClick={() => setOpen(false)}>Можливості</a>
        <a href="#industries" onClick={() => setOpen(false)}>Напрями</a>
        <a href="#case" onClick={() => setOpen(false)}>Кейс</a>
        <a href="#contact" onClick={() => setOpen(false)}>Контакт</a>
      </nav>
      <a className="header-cta" href={`tel:${PHONE}`}>{PHONE_TEXT}</a>
    </header>
  );
}

function BudgetConfigurator() {
  const [scope, setScope] = useState("corporate");
  const [pages, setPages] = useState(6);
  const [threeD, setThreeD] = useState(true);
  const [motion, setMotion] = useState(true);
  const [ai, setAi] = useState(false);
  const complexity = (scope === "platform" ? 3 : scope === "commerce" ? 2 : 1)
    + (pages >= 12 ? 2 : pages >= 7 ? 1 : 0)
    + (threeD ? 1 : 0) + (motion ? 1 : 0) + (ai ? 1 : 0);
  const index = Math.min(99, 38 + complexity * 7);
  const estimate = scope === "platform" ? "$100–$4,000" : scope === "commerce" ? "$100–$2,500" : "$100–$1,500";

  const sendConfiguration = () => {
    const activeFeatures = [
      threeD ? "3D / WebGL" : null,
      motion ? "Cinematic Motion" : null,
      ai ? "AI Assistant" : null,
    ].filter(Boolean);
    const configuration = [
      `Тип цифрового активу: ${scope}`,
      `Кількість ключових сторінок: ${pages}`,
      `Активні перемикачі: ${activeFeatures.length ? activeFeatures.join(", ") : "немає"}`,
      `Архітектурна складність: ${index}%`,
      `Орієнтовний інвестиційний рівень: ${estimate}`,
    ].join("\n");
    window.dispatchEvent(new CustomEvent("budgetConfiguration", { detail: configuration }));
    document.getElementById("contact")?.scrollIntoView({ behavior: "auto", block: "start" });
  };

  return (
    <section className="budget section" id="budget" aria-labelledby="budget-title">
      <div className="section-heading">
        <p className="eyebrow"><span>05</span> Архітектурний калькулятор</p>
        <h2 id="budget-title">Розрахуйте вартість і формат сайту</h2>
      </div>
      <div className="budget-panel">
        <div className="budget-controls">
          <fieldset>
            <legend>Тип цифрового активу</legend>
            <div className="choice-grid">
              {[["corporate", "Corporate"], ["commerce", "E-commerce"], ["platform", "Platform"]].map(([value, label]) => (
                <button key={value} type="button" className={scope === value ? "choice active" : "choice"} onClick={() => setScope(value)}>{label}</button>
              ))}
            </div>
          </fieldset>
          <label className="range-label">
            <span>Кількість ключових сторінок <strong>{pages}</strong></span>
            <input type="range" min="3" max="18" value={pages} onChange={(event) => setPages(Number(event.target.value))} />
          </label>
          <fieldset>
            <legend>Технічна складність</legend>
            {[["3D / WebGL", threeD, setThreeD], ["Cinematic Motion", motion, setMotion], ["AI Assistant", ai, setAi]].map(([label, value, setter]) => (
              <button key={label} type="button" className="toggle-row" aria-pressed={value} onClick={() => setter(!value)}>
                <span>{label}</span><i className={value ? "toggle active" : "toggle"}><b /></i>
              </button>
            ))}
          </fieldset>
        </div>
        <div className="budget-output" aria-live="polite">
          <p>Архітектурна складність</p>
          <div className="score-ring" style={{ "--score": `${index * 3.6}deg` }}>
            <strong>{index}<small>%</small></strong>
          </div>
          <div className="estimate">
            <span>Орієнтовний інвестиційний рівень</span>
            <strong>{estimate}</strong>
          </div>
          <button className="button button-primary" type="button" onClick={sendConfiguration}>
            Надіслати конфігурацію <span>↗</span>
          </button>
        </div>
      </div>
    </section>
  );
}

function ContactForm() {
  const [status, setStatus] = useState("");
  const [configuration, setConfiguration] = useState("");
  useEffect(() => {
    const updateConfiguration = (event) => setConfiguration(event.detail || "");
    window.addEventListener("budgetConfiguration", updateConfiguration);
    return () => window.removeEventListener("budgetConfiguration", updateConfiguration);
  }, []);
  return (
    <div className="contact-form" id="contact">
      <form onSubmit={(event) => {
        event.preventDefault();
        const form = event.currentTarget;
        setStatus("Надсилаємо заявку…");
        fetch("https://formspree.io/f/mqpbqynk", {
          method: "POST",
          body: new FormData(form),
          headers: { Accept: "application/json" },
        })
          .then((response) => {
            if (!response.ok) {
              throw new Error(`Form submission failed with status ${response.status}`);
            }
            form.reset();
            setStatus("Дякуємо, заявку прийнято!");
          })
          .catch((error) => {
            console.error("Could not submit project request:", error);
            setStatus("Не вдалося надіслати заявку. Спробуйте ще раз.");
          });
      }}>
        <input type="hidden" name="configuration" value={configuration} />
        <div className="field-row">
          <label><span>Ваше ім’я</span><input name="name" type="text" required placeholder="Ім’я" /></label>
          <label><span>Контакт</span><input name="contact" type="text" required placeholder="Телефон або email" /></label>
        </div>
        <label><span>Тип проєкту</span>
          <select name="project_type" defaultValue="Преміальний корпоративний сайт">
            <option>Преміальний корпоративний сайт</option>
            <option>3D / інтерактивний сайт</option>
            <option>Інтерактивний вебсайт</option>
            <option>AI / автоматизація</option>
          </select>
        </label>
        <button className="button button-primary" type="submit">Запустити проєкт <span>↗</span></button>
        <p className="form-status" role="status">{status}</p>
      </form>
    </div>
  );
}

export default function App() {
  return (
    <div id="top">
      <Header />
      <main>
        <section className="hero" aria-labelledby="hero-title">
          <div className="hero-grid" />
          <HeroScene />
          <div className="hero-inner">
            <div className="hero-copy reveal">
              <p className="eyebrow"><span className="live-dot" /> Independent Digital Engineering / UA · Global</p>
              <h1 id="hero-title">Ми не просто пишемо код. Ми створюємо цифрові активи від $100.</h1>
              <p className="hero-lead">Premium web systems для брендів, які обирають технологічний ексклюзив, швидкість і вимірюваний вплив.</p>
              <div className="hero-actions">
                <a className="button button-primary" href="#contact">Запустити проєкт <span>↗</span></a>
                <a className="button button-ghost" href={`tel:${PHONE}`}>Подзвонити <span>{PHONE_TEXT}</span></a>
              </div>
              <div className="messengers">
                <a href={TELEGRAM} target="_blank" rel="noopener noreferrer">Telegram ↗</a>
                <a href={VIBER} target="_blank" rel="noopener noreferrer">Viber ↗</a>
              </div>
            </div>
            <div className="hero-readout"><span>System status</span><strong>OPERATIONAL</strong></div>
          </div>
        </section>

        <section className="philosophy section" id="philosophy" aria-labelledby="philosophy-title">
          <div className="section-heading reveal">
            <p className="eyebrow"><span>01</span> Digital Philosophy</p>
            <h2 id="philosophy-title">Дешевий сайт економить бюджет. Але знецінює вартість бренду.</h2>
          </div>
          <div className="philosophy-grid">
            <article className="manifesto reveal"><span className="manifesto-index">01 / 03</span><h3>UX як інженерія впливу</h3><p>Кожна взаємодія має робити складне зрозумілим, а бажаний результат — неминучим.</p></article>
            <article className="manifesto reveal"><span className="manifesto-index">02 / 03</span><h3>Швидкість як стандарт</h3><p>Адаптивна верстка, відкладене завантаження та оптимізовані медіа забезпечують швидку роботу сайту на смартфонах.</p></article>
            <article className="manifesto reveal"><span className="manifesto-index">03 / 03</span><h3>Візуальний капітал</h3><p>Преміум-подача допомагає бізнесу вирізнятися, формувати довіру та починати з проєктів від $100.</p></article>
          </div>
        </section>

        <section className="capabilities section" id="capabilities" aria-labelledby="capabilities-title">
          <div className="section-heading reveal"><p className="eyebrow"><span>02</span> Core Capabilities</p><h2 id="capabilities-title">Можливості нового цифрового рівня</h2></div>
          <div className="capability-grid">
            <article className="capability-row"><span className="card-number">01</span><div className="capability-copy"><h3>Exclusive Corporate Systems</h3><p>Стратегію, UX-архітектуру та інтерфейси, що масштабуються разом із брендом.</p></div></article>
            <article className="capability-row"><span className="card-number">02</span><div className="capability-copy"><h3>3D / WebGL Experiences</h3><p>Інтерактивні сцени, генеративні об’єкти та реалістичні digital-twin візуалізації.</p></div></article>
            <article className="capability-row"><span className="card-number">03</span><div className="capability-copy"><h3>Презентаційні та корпоративні сайти</h3><p>Продумана структура сторінок, адаптив для смартфонів та інтеграція з месенджерами й заявками.</p></div></article>
            <article className="capability-row"><span className="card-number">04</span><div className="capability-copy"><h3>AI & Automation</h3><p>Бізнес-асистенти, CRM-сценарії та автоматизація ключових операційних процесів.</p></div></article>
          </div>
        </section>

        <section className="industries section" id="industries" aria-labelledby="industries-title">
          <div className="section-heading reveal">
            <p className="eyebrow"><span>03</span> Websites for every business</p>
            <h2 id="industries-title">Розробка сайтів для бізнесу по всій Україні</h2>
          </div>
          <p className="industries-intro reveal">Створюємо сайти під задачі бізнесу: презентувати послуги, показати роботи, приймати звернення чи продавати онлайн. Працюємо з компаніями та фахівцями з усіх регіонів України.</p>
          <div className="capability-grid industries-grid">
            <article className="capability-row"><span className="card-number">01</span><div className="capability-copy"><h3>Сайти для салонів краси</h3><p>Послуги, майстри, ціни, галерея робіт, контакти й форма для онлайн-запису.</p></div></article>
            <article className="capability-row"><span className="card-number">02</span><div className="capability-copy"><h3>Сайти для кафе та ресторанів</h3><p>Меню, години роботи, локація, актуальні пропозиції та зручні способи зв’язку.</p></div></article>
            <article className="capability-row"><span className="card-number">03</span><div className="capability-copy"><h3>Сайти для готелів</h3><p>Номери, послуги, фото, контакти й форма запиту щодо бронювання.</p></div></article>
            <article className="capability-row"><span className="card-number">04</span><div className="capability-copy"><h3>Сайти для магазинів та інтернет-магазини</h3><p>Каталог товарів, категорії, картки товарів і сценарій замовлення під потреби бізнесу.</p></div></article>
            <article className="capability-row"><span className="card-number">05</span><div className="capability-copy"><h3>Сайти-портфоліо</h3><p>Роботи, послуги, кейси й контакти для спеціалістів, творчих команд і особистих брендів.</p></div></article>
            <article className="capability-row"><span className="card-number">06</span><div className="capability-copy"><h3>Сайти для клінік та медичних центрів</h3><p>Напрями, фахівці, графік, контакти та форма запиту на консультацію.</p></div></article>
          </div>
        </section>

        <section className="case section" id="case" aria-labelledby="case-title">
          <article className="case-panel reveal">
            <div className="case-visual" aria-label="Сучасна мінімалістична візуалізація інтер’єру">
              <img
                className="aura-case-photo"
                src={`${import.meta.env.BASE_URL}aura-luxury-cleaning.webp`}
                alt="Інтер’єр преміум-класу для Aura Luxury Cleaning"
                loading="lazy"
                decoding="async"
                width="512"
                height="512"
              />
              <span className="case-tag">Luxury Cleaning / 2026</span>
            </div>
            <div className="case-copy">
              <p className="eyebrow"><span>04</span> Featured Case / Aura Luxury</p>
              <h2 id="case-title">Aura Luxury Cleaning</h2>
              <p>Преміальний digital-інтерфейс для клінінг-сервісу, який перетворює операційну послугу на символ статусу. Стиль, ергономіка та конверсійна логіка для VIP-аудиторії.</p>
              <dl><div><dt>Positioning</dt><dd>Luxury</dd></div><div><dt>Experience</dt><dd>Immersive</dd></div><div><dt>Audience</dt><dd>VIP / Global</dd></div></dl>
              <a className="text-link" href={AURA_URL} target="_blank" rel="noopener noreferrer">Відкрити live-проєкт <span>↗</span></a>
            </div>
          </article>
        </section>

        <BudgetConfigurator />

        <section className="booking section" aria-labelledby="booking-title">
          <div className="booking-copy reveal">
            <p className="eyebrow"><span>06</span> Next-Gen Booking</p>
            <h2 id="booking-title">Створимо цифровий актив, який конкурує на рівні бренду.</h2>
            <p>Кременчук · Україна · Remote / Global</p>
            <a className="big-phone" href={`tel:${PHONE}`}>{PHONE_TEXT}<span>↗</span></a>
            <div className="messenger-row"><a href={TELEGRAM} target="_blank" rel="noopener noreferrer">Telegram</a><a href={VIBER} target="_blank" rel="noopener noreferrer">Viber</a></div>
          </div>
          <ContactForm />
        </section>
      </main>
      <footer className="footer">
        <a className="brand" href="#top"><span className="brand-mark">DA</span><span className="brand-name">Digital / Asset</span></a>
        <p>Premium digital systems / 2026</p>
        <a href={`tel:${PHONE}`}>{PHONE_TEXT}</a>
      </footer>
    </div>
  );
}
