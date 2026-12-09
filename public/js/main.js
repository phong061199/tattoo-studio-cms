let siteData = null;
let currentReviewIdx = 0;

async function loadSiteData() {
  try {
    const res = await fetch('/api/site-data');
    siteData = await res.json();
    renderSite(siteData);
  } catch (err) {
    console.error('Failed to load site data:', err);
  }
}

function renderSite(data) {
  const s = data.settings;

  // Header & Footer
  document.getElementById('top-hours').textContent = s.workingHours;
  const topPhone = document.getElementById('top-hotline');
  topPhone.textContent = s.hotline;
  topPhone.href = 'tel:' + s.hotline.replace(/\s+/g, '');

  document.getElementById('footer-address').textContent = s.address;
  document.getElementById('footer-hours').textContent = 'Giờ làm việc: ' + s.workingHoursFull;
  const fPhone = document.getElementById('footer-phone');
  fPhone.textContent = s.footerPhone;
  fPhone.href = 'tel:' + s.footerPhone.replace(/\s+/g, '');
  document.getElementById('footer-copyright').textContent = s.copyright;

  // Hero
  document.getElementById('hero').style.backgroundImage = `url('${s.hero.background}')`;
  document.getElementById('hero-logo').src = s.logo;
  document.getElementById('hero-title').textContent = s.hero.title;
  document.getElementById('hero-sub1').textContent = s.hero.subtitle1;
  document.getElementById('hero-sub2').textContent = s.hero.subtitle2;
  document.getElementById('hero-cta').textContent = s.hero.ctaText;

  // About
  document.getElementById('about-img').src = s.about.image;
  document.getElementById('about-kicker').textContent = s.about.kicker;
  document.getElementById('about-title').textContent = s.about.title;
  document.getElementById('about-quote').textContent = s.about.quote;
  document.getElementById('about-p1').textContent = s.about.paragraph1;
  document.getElementById('about-p2').textContent = s.about.paragraph2;
  document.getElementById('about-cta').textContent = s.about.ctaText;

  // Promo
  document.getElementById('promo-section').style.backgroundImage = `url('${s.promo.background}')`;
  document.getElementById('promo-text').innerHTML = `${s.promo.text} <span class="text-orange">${s.promo.highlight}</span> ${s.promo.suffix}`;
  document.getElementById('promo-cta').textContent = s.promo.ctaText;

  // Services & Featured
  const renderServiceCards = (items) => items.map(item => `
    <div class="service-card">
      <img src="${item.image}" alt="${item.title}" loading="lazy" />
      <div class="service-card-overlay">${item.title}</div>
    </div>
  `).join('');

  document.getElementById('services-grid').innerHTML = renderServiceCards(data.services);
  document.getElementById('featured-grid').innerHTML = renderServiceCards(data.services.filter(x => x.featured !== false));

  // Gallery
  renderGallery('ALL');

  // Pricing
  document.getElementById('pricing-grid').innerHTML = data.pricing.map(p => `
    <div class="pricing-card">
      <h3>${p.title}</h3>
      ${p.levels.map(l => `
        <div class="pricing-level">
          <div class="lvl-title">${l.name}: ${l.price}</div>
          <div class="lvl-dur">${l.duration}</div>
        </div>
      `).join('')}
      <button class="btn-orange open-booking" data-service="${p.title}">Đặt lịch</button>
    </div>
  `).join('');

  // Artists
  document.getElementById('artists-grid').innerHTML = data.artists.map(a => `
    <div class="artist-card">
      <div class="artist-img-wrap">
        <img src="${a.image}" alt="${a.name}" loading="lazy" />
      </div>
      <h3>${a.name}</h3>
      <p>${a.specialty}</p>
      <div class="artist-socials">
        <a href="tel:${a.phone}" aria-label="Phone"><i class="fa-solid fa-phone"></i></a>
        <a href="${a.facebook || '#'}" aria-label="Facebook"><i class="fa-brands fa-facebook-f"></i></a>
        <a href="${a.instagram || '#'}" aria-label="Instagram"><i class="fa-brands fa-instagram"></i></a>
      </div>
    </div>
  `).join('');

  // Populate artist select in booking modal
  const artistSelect = document.getElementById('booking-artist-select');
  artistSelect.innerHTML = '<option value="Bất kỳ Artist nào">Bất kỳ Artist nào</option>' +
    data.artists.map(a => `<option value="${a.name}">${a.name} (${a.specialty})</option>`).join('');

  // Reviews
  document.getElementById('reviews').style.backgroundImage = `url('${s.testimonialBg}')`;
  renderReview(0);

  // News
  document.getElementById('news-grid').innerHTML = data.news.map(n => `
    <article class="news-card">
      <img src="${n.image}" alt="${n.title}" loading="lazy" />
      <h3>${n.title}</h3>
      <div class="news-meta">${n.author} | Ngày ${n.date}</div>
      <p class="news-excerpt">${n.excerpt}</p>
      <a href="#news" class="news-more">Xem thêm »</a>
    </article>
  `).join('');

  bindBookingButtons();
}

function renderGallery(category) {
  if (!siteData) return;
  const items = category === 'ALL'
    ? siteData.gallery
    : siteData.gallery.filter(g => g.category === category);

  document.getElementById('gallery-grid').innerHTML = items.length
    ? items.map(g => `
        <div class="gallery-item">
          <img src="${g.image}" alt="${g.title}" loading="lazy" />
          <div class="gallery-caption">${g.title}</div>
        </div>
      `).join('')
    : '<p style="grid-column:1/-1;text-align:center;color:#666;">Chưa có tác phẩm trong danh mục này.</p>';
}

function renderReview(idx) {
  if (!siteData || !siteData.testimonials.length) return;
  const list = siteData.testimonials;
  currentReviewIdx = (idx + list.length) % list.length;
  const rev = list[currentReviewIdx];

  document.getElementById('review-quote').textContent = rev.quote;
  document.getElementById('review-author').textContent = rev.name;
  document.getElementById('review-avatars').innerHTML = list.map((r, i) => `
    <img src="${r.avatar}" alt="${r.name}" class="rev-avatar ${i === currentReviewIdx ? 'active' : ''}" onclick="renderReview(${i})" />
  `).join('');
}

function bindBookingButtons() {
  document.querySelectorAll('.open-booking').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      const svc = btn.getAttribute('data-service');
      if (svc) {
        const sel = document.getElementById('booking-service-select');
        for (const opt of sel.options) {
          if (opt.value === svc) sel.value = svc;
        }
      }
      document.getElementById('booking-msg').textContent = '';
      document.getElementById('booking-modal').classList.add('open');
    });
  });
}

document.addEventListener('DOMContentLoaded', () => {
  loadSiteData();

  // Gallery tabs
  document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      renderGallery(btn.dataset.cat);
    });
  });

  // Review arrows
  document.getElementById('rev-prev').addEventListener('click', () => renderReview(currentReviewIdx - 1));
  document.getElementById('rev-next').addEventListener('click', () => renderReview(currentReviewIdx + 1));

  // Mobile menu
  document.getElementById('mobile-menu-btn').addEventListener('click', () => {
    document.getElementById('main-nav').classList.toggle('open');
  });

  // Back to top
  const btt = document.getElementById('back-to-top');
  window.addEventListener('scroll', () => {
    btt.classList.toggle('show', window.scrollY > 400);
  });
  btt.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

  // Booking modal close & submit
  document.getElementById('booking-close').addEventListener('click', () => {
    document.getElementById('booking-modal').classList.remove('open');
  });

  document.getElementById('booking-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const form = e.target;
    const payload = Object.fromEntries(new FormData(form).entries());
    const msgEl = document.getElementById('booking-msg');
    msgEl.style.color = '#666';
    msgEl.textContent = 'Đang gửi yêu cầu...';

    try {
      const res = await fetch('/api/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (res.ok) {
        msgEl.style.color = '#16a34a';
        msgEl.textContent = '✓ Đặt lịch thành công! Studio sẽ liên hệ xác nhận sớm nhất.';
        form.reset();
      } else {
        msgEl.style.color = '#dc2626';
        msgEl.textContent = data.error || 'Có lỗi xảy ra.';
      }
    } catch {
      msgEl.style.color = '#dc2626';
      msgEl.textContent = 'Không thể kết nối đến máy chủ.';
    }
  });

  // Search modal
  document.getElementById('search-open-btn').addEventListener('click', () => {
    document.getElementById('search-modal').classList.add('open');
    document.getElementById('search-input').focus();
  });
  document.getElementById('search-close').addEventListener('click', () => {
    document.getElementById('search-modal').classList.remove('open');
  });
  document.getElementById('search-input').addEventListener('input', (e) => {
    if (!siteData) return;
    const q = e.target.value.trim().toLowerCase();
    const resEl = document.getElementById('search-results');
    if (!q) { resEl.innerHTML = ''; return; }

    const matches = [
      ...siteData.services.map(x => ({ title: x.title, image: x.image, type: 'Dịch vụ' })),
      ...siteData.gallery.map(x => ({ title: x.title, image: x.image, type: x.category })),
      ...siteData.news.map(x => ({ title: x.title, image: x.image, type: 'Tin tức' }))
    ].filter(item => item.title.toLowerCase().includes(q));

    resEl.innerHTML = matches.length
      ? matches.slice(0, 6).map(m => `
          <div class="search-result-item">
            <img src="${m.image}" alt="" />
            <div>
              <div style="font-weight:600;font-size:13px">${m.title}</div>
              <div style="font-size:11px;color:#e38624">${m.type}</div>
            </div>
          </div>
        `).join('')
      : '<p style="color:#666;font-size:13px">Không tìm thấy kết quả phù hợp.</p>';
  });
});
