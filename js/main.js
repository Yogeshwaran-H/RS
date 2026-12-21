// ===== RS Wedding Planners – site interactions =====

// --- Business settings: update these with your real details ---
const WHATSAPP_NUMBER = '918072374580'; // Harish – country code + number, no "+" or spaces

// Indicative prices (₹) used by the budget estimator – edit freely
const PRICES = {
  mandapam:    { label: 'Kalyana Mandapam',     base: 80000,  perGuest: 60 },
  decoration:  { label: 'Alangaram',            base: 60000,  perGuest: 40 },
  nadhaswaram: { label: 'Nadhaswaram Melam',    base: 25000,  perGuest: 0 },
  priest:      { label: 'Iyer & Pooja Samagri', base: 20000,  perGuest: 0 },
  dj:          { label: 'DJ',                   base: 35000,  perGuest: 0 },
  band:        { label: 'Light Music Orchestra', base: 60000, perGuest: 0 },
  photo:       { label: 'Photo & Video',        base: 75000,  perGuest: 0 },
  makeup:      { label: 'Bridal Makeup',        base: 30000,  perGuest: 0 },
  seer:        { label: 'Seer Varisai Trays',   base: 25000,  perGuest: 0 },
  invites:     { label: 'Kalyana Pathirikai',   base: 5000,   perGuest: 40 },
};

const inr = (n) => '₹' + Math.round(n).toLocaleString('en-IN');

// --- Navbar: solid background on scroll ---
const navbar = document.getElementById('navbar');
const onScroll = () => navbar.classList.toggle('scrolled', window.scrollY > 60);
window.addEventListener('scroll', onScroll);
onScroll();

// --- Mobile menu ---
const navToggle = document.getElementById('navToggle');
const navLinks = document.getElementById('navLinks');
navToggle.addEventListener('click', () => {
  navLinks.classList.toggle('open');
  navToggle.classList.toggle('open');
});
navLinks.querySelectorAll('a').forEach((a) =>
  a.addEventListener('click', () => {
    navLinks.classList.remove('open');
    navToggle.classList.remove('open');
  })
);

// --- Catering tabs ---
document.querySelectorAll('.tab').forEach((tab) => {
  tab.addEventListener('click', () => {
    document.querySelectorAll('.tab').forEach((t) => t.classList.remove('active'));
    document.querySelectorAll('.tab-panel').forEach((p) => p.classList.remove('active'));
    tab.classList.add('active');
    document.getElementById('tab-' + tab.dataset.tab).classList.add('active');
  });
});

// --- Animated counters ---
const counters = document.querySelectorAll('[data-count]');
const countObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (!entry.isIntersecting) return;
    const el = entry.target;
    const target = +el.dataset.count;
    const start = performance.now();
    const step = (now) => {
      const p = Math.min((now - start) / 1500, 1);
      el.textContent = Math.floor(target * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
    countObserver.unobserve(el);
  });
}, { threshold: 0.5 });
counters.forEach((c) => countObserver.observe(c));

// --- Reveal on scroll ---
const revealEls = document.querySelectorAll(
  '.service-card, .ritual, .food-img, .menu-col, .deco-card, .music-card, .step, .package, .g-item, .split-img, .split-text'
);
revealEls.forEach((el) => el.classList.add('reveal'));
const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.12 });
revealEls.forEach((el) => revealObserver.observe(el));

// --- Budget estimator ---
const guestsInput = document.getElementById('guests');
const guestOut = document.getElementById('guestOut');
const estTotal = document.getElementById('estTotal');
const estBreakdown = document.getElementById('estBreakdown');

function updateEstimate() {
  const guests = +guestsInput.value;
  guestOut.textContent = guests.toLocaleString('en-IN');
  const plate = +document.querySelector('input[name="food"]:checked').value;

  const lines = [['Virundhu (' + guests + ' × ' + inr(plate) + ')', guests * plate]];
  document.querySelectorAll('#servicesChecks input:checked').forEach((cb) => {
    const p = PRICES[cb.value];
    lines.push([p.label, p.base + p.perGuest * guests]);
  });

  const total = lines.reduce((sum, [, v]) => sum + v, 0);
  estTotal.textContent = inr(total);
  estBreakdown.innerHTML = lines
    .map(([label, v]) => `<li><span>${label}</span><span>${inr(v)}</span></li>`)
    .join('');
}
guestsInput.addEventListener('input', updateEstimate);
document.querySelectorAll('#foodType input, #servicesChecks input').forEach((i) =>
  i.addEventListener('change', updateEstimate)
);
updateEstimate();

// --- Package "Enquire" buttons preselect the package ---
const packageSelect = document.getElementById('packageSelect');
document.querySelectorAll('[data-package]').forEach((btn) =>
  btn.addEventListener('click', () => { packageSelect.value = btn.dataset.package; })
);

// --- Contact form → WhatsApp message ---
document.getElementById('contactForm').addEventListener('submit', (e) => {
  e.preventDefault();
  const d = Object.fromEntries(new FormData(e.target));
  const text = [
    'Hello RS Wedding Planners! I would like to enquire about a wedding.',
    `Name: ${d.name}`,
    `Phone: ${d.phone}`,
    d.date && `Wedding date: ${d.date}`,
    d.guests && `Guests: ${d.guests}`,
    d.package && `Package: ${d.package}`,
    d.message && `Details: ${d.message}`,
  ].filter(Boolean).join('\n');
  window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`, '_blank');
  document.getElementById('formNote').textContent = 'Thank you! WhatsApp is opening with your enquiry.';
  e.target.reset();
});

// --- Footer year ---
document.getElementById('year').textContent = new Date().getFullYear();

// =====================================================================
// 3D / premium effects
// =====================================================================
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const canHover = window.matchMedia('(hover: hover)').matches;

// --- 3D tilt with glare on cards ---
(function tiltCards() {
  if (!canHover || reduceMotion) return;
  const MAX = 5;
  document.querySelectorAll('.service-card, .ritual, .deco-card, .music-card, .package, .food-img, .g-item, .step')
    .forEach((el) => {
      el.classList.add('tilt');
      const glare = document.createElement('i');
      glare.className = 'tilt-glare';
      el.appendChild(glare);
      const featured = el.classList.contains('featured');
      el.addEventListener('mousemove', (e) => {
        const r = el.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width;
        const y = (e.clientY - r.top) / r.height;
        el.style.transition = 'transform .08s linear, box-shadow .3s';
        el.style.transform =
          `perspective(900px) rotateX(${(0.5 - y) * MAX}deg) rotateY(${(x - 0.5) * MAX}deg) ` +
          `translateY(-6px) scale(${featured ? 1.05 : 1.01})`;
        el.style.setProperty('--gx', x * 100 + '%');
        el.style.setProperty('--gy', y * 100 + '%');
      });
      el.addEventListener('mouseleave', () => {
        el.style.transition = 'transform .6s cubic-bezier(.2,.7,.2,1), box-shadow .3s';
        el.style.transform = '';
      });
    });
})();
