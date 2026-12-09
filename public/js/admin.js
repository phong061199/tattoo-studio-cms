let adminToken = localStorage.getItem('tattoo_admin_token') || '';
let dbData = null;

function showToast(msg, isErr = false) {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.style.background = isErr ? '#dc2626' : '#16a34a';
  t.classList.add('show');
  setTimeout(() => t.classList.remove('show'), 2600);
}

async function apiFetch(url, options = {}) {
  const headers = { ...(options.headers || {}), 'x-admin-token': adminToken };
  if (!(options.body instanceof FormData) && !headers['Content-Type']) {
    headers['Content-Type'] = 'application/json';
  }
  const res = await fetch(url, { ...options, headers });
  if (res.status === 401) {
    localStorage.removeItem('tattoo_admin_token');
    adminToken = '';
    document.getElementById('login-screen').style.display = 'flex';
    document.getElementById('admin-app').style.display = 'none';
    throw new Error('Unauthorized');
  }
  return res.json();
}

async function uploadImageIfPresent(fileInput) {
  if (!fileInput || !fileInput.files || !fileInput.files[0]) return null;
  const fd = new FormData();
  fd.append('image', fileInput.files[0]);
  const res = await apiFetch('/api/admin/upload', { method: 'POST', body: fd });
  return res.url;
}

async function loadAdminDb() {
  dbData = await apiFetch('/api/admin/db');
  renderDashboard();
  renderBookings();
  renderSettings();
  renderCollection('services', 'admin-services-list', (s) => `
    <div class="item-box">
      <img src="${s.image}" alt="" />
      <div class="item-box-body">
        <div>
          <div class="item-box-title">${s.title}</div>
          <div class="item-box-meta">${s.category}</div>
        </div>
        <button class="btn-del" onclick="deleteItem('services','${s.id}')">Xóa</button>
      </div>
    </div>
  `);
  renderCollection('gallery', 'admin-gallery-list', (g) => `
    <div class="item-box">
      <img src="${g.image}" alt="" />
      <div class="item-box-body">
        <div>
          <div class="item-box-title">${g.title}</div>
          <div class="item-box-meta">${g.category}</div>
        </div>
        <button class="btn-del" onclick="deleteItem('gallery','${g.id}')">Xóa</button>
      </div>
    </div>
  `);
  renderCollection('artists', 'admin-artists-list', (a) => `
    <div class="item-box">
      <img src="${a.image}" alt="" />
      <div class="item-box-body">
        <div>
          <div class="item-box-title">${a.name}</div>
          <div class="item-box-meta">${a.specialty} • ${a.phone}</div>
        </div>
        <button class="btn-del" onclick="deleteItem('artists','${a.id}')">Xóa</button>
      </div>
    </div>
  `);
  renderCollection('news', 'admin-news-list', (n) => `
    <div class="item-box">
      <img src="${n.image}" alt="" />
      <div class="item-box-body">
        <div>
          <div class="item-box-title">${n.title}</div>
          <div class="item-box-meta">${n.date}</div>
        </div>
        <button class="btn-del" onclick="deleteItem('news','${n.id}')">Xóa</button>
      </div>
    </div>
  `);
}

function renderDashboard() {
  const pending = dbData.bookings.filter(b => b.status === 'pending').length;
  document.getElementById('stats-grid').innerHTML = `
    <div class="stat-card"><div class="stat-val">${dbData.bookings.length}</div><div class="stat-lbl">Tổng lịch hẹn</div></div>
    <div class="stat-card"><div class="stat-val">${pending}</div><div class="stat-lbl">Chờ xác nhận</div></div>
    <div class="stat-card"><div class="stat-val">${dbData.gallery.length}</div><div class="stat-lbl">Tác phẩm Gallery</div></div>
    <div class="stat-card"><div class="stat-val">${dbData.artists.length}</div><div class="stat-lbl">Nghệ sĩ (Artists)</div></div>
  `;
  document.getElementById('recent-bookings-body').innerHTML = dbData.bookings.slice(0, 5).map(b => `
    <tr>
      <td><strong>${b.customerName}</strong></td>
      <td>${b.phone}</td>
      <td>${b.service}</td>
      <td>${b.artist}</td>
      <td>${b.date} ${b.time}</td>
      <td>${b.status}</td>
    </tr>
  `).join('');
}

function renderBookings() {
  const filter = document.getElementById('booking-filter').value;
  const list = filter === 'ALL' ? dbData.bookings : dbData.bookings.filter(b => b.status === filter);
  document.getElementById('bookings-body').innerHTML = list.map(b => `
    <tr>
      <td><strong>${b.customerName}</strong></td>
      <td>${b.phone}</td>
      <td>${b.service}</td>
      <td>${b.artist}</td>
      <td>${b.date} ${b.time}</td>
      <td>${b.note || '-'}</td>
      <td>
        <select class="status-select" onchange="updateBookingStatus('${b.id}', this.value)">
          <option value="pending" ${b.status === 'pending' ? 'selected' : ''}>Chờ xác nhận</option>
          <option value="confirmed" ${b.status === 'confirmed' ? 'selected' : ''}>Đã xác nhận</option>
          <option value="completed" ${b.status === 'completed' ? 'selected' : ''}>Hoàn thành</option>
          <option value="cancelled" ${b.status === 'cancelled' ? 'selected' : ''}>Đã hủy</option>
        </select>
      </td>
      <td><button class="btn-del" onclick="deleteBooking('${b.id}')">Xóa</button></td>
    </tr>
  `).join('');
}

function renderSettings() {
  const s = dbData.settings;
  document.getElementById('set-studioName').value = s.studioName || '';
  document.getElementById('set-hotline').value = s.hotline || '';
  document.getElementById('set-workingHours').value = s.workingHours || '';
  document.getElementById('set-footerPhone').value = s.footerPhone || '';
  document.getElementById('set-address').value = s.address || '';
  document.getElementById('set-heroTitle').value = s.hero?.title || '';
  document.getElementById('set-heroSub1').value = s.hero?.subtitle1 || '';
  document.getElementById('set-heroSub2').value = s.hero?.subtitle2 || '';
  document.getElementById('set-promoText').value = s.promo?.text || '';
  document.getElementById('set-promoHighlight').value = s.promo?.highlight || '';
}

function renderCollection(name, elId, tpl) {
  document.getElementById(elId).innerHTML = dbData[name].map(tpl).join('');
}

window.updateBookingStatus = async (id, status) => {
  await apiFetch(`/api/admin/bookings/${id}`, { method: 'PATCH', body: JSON.stringify({ status }) });
  showToast('Đã cập nhật trạng thái lịch hẹn');
  loadAdminDb();
};

window.deleteBooking = async (id) => {
  if (!confirm('Xóa lịch hẹn này?')) return;
  await apiFetch(`/api/admin/bookings/${id}`, { method: 'DELETE' });
  showToast('Đã xóa lịch hẹn');
  loadAdminDb();
};

window.deleteItem = async (col, id) => {
  if (!confirm('Xóa mục này?')) return;
  await apiFetch(`/api/admin/${col}/${id}`, { method: 'DELETE' });
  showToast('Đã xóa thành công');
  loadAdminDb();
};

document.addEventListener('DOMContentLoaded', () => {
  if (adminToken) {
    document.getElementById('login-screen').style.display = 'none';
    document.getElementById('admin-app').style.display = 'flex';
    loadAdminDb().catch(() => {});
  }

  document.getElementById('login-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const username = document.getElementById('login-user').value;
    const password = document.getElementById('login-pass').value;
    const res = await fetch('/api/admin/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password })
    });
    const data = await res.json();
    if (res.ok) {
      adminToken = data.token;
      localStorage.setItem('tattoo_admin_token', adminToken);
      document.getElementById('login-screen').style.display = 'none';
      document.getElementById('admin-app').style.display = 'flex';
      loadAdminDb();
    } else {
      document.getElementById('login-err').textContent = data.error || 'Đăng nhập thất bại';
    }
  });

  document.getElementById('logout-btn').addEventListener('click', () => {
    localStorage.removeItem('tattoo_admin_token');
    location.reload();
  });

  document.querySelectorAll('.snav-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.snav-btn').forEach(b => b.classList.remove('active'));
      document.querySelectorAll('.tab-panel').forEach(p => p.classList.remove('active'));
      btn.classList.add('active');
      document.getElementById('tab-' + btn.dataset.tab).classList.add('active');
      document.getElementById('page-title').textContent = btn.textContent.trim();
    });
  });

  document.getElementById('booking-filter').addEventListener('change', renderBookings);

  document.getElementById('settings-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const updated = {
      ...dbData.settings,
      studioName: document.getElementById('set-studioName').value,
      hotline: document.getElementById('set-hotline').value,
      workingHours: document.getElementById('set-workingHours').value,
      footerPhone: document.getElementById('set-footerPhone').value,
      address: document.getElementById('set-address').value,
      hero: {
        ...dbData.settings.hero,
        title: document.getElementById('set-heroTitle').value,
        subtitle1: document.getElementById('set-heroSub1').value,
        subtitle2: document.getElementById('set-heroSub2').value
      },
      promo: {
        ...dbData.settings.promo,
        text: document.getElementById('set-promoText').value,
        highlight: document.getElementById('set-promoHighlight').value
      }
    };
    await apiFetch('/api/admin/settings', { method: 'PUT', body: JSON.stringify(updated) });
    showToast('Đã lưu cấu hình!');
    loadAdminDb();
  });

  // Add Service
  document.getElementById('add-service-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const f = e.target;
    const imgUrl = await uploadImageIfPresent(f.imageFile);
    await apiFetch('/api/admin/services', {
      method: 'POST',
      body: JSON.stringify({
        title: f.title.value,
        category: f.category.value,
        image: imgUrl || '/images/03-services/service-1-artist-working-2x3.png',
        featured: true
      })
    });
    f.reset();
    showToast('Đã thêm dịch vụ!');
    loadAdminDb();
  });

  // Add Gallery
  document.getElementById('add-gallery-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const f = e.target;
    const imgUrl = await uploadImageIfPresent(f.imageFile);
    await apiFetch('/api/admin/gallery', {
      method: 'POST',
      body: JSON.stringify({
        title: f.title.value,
        category: f.category.value,
        image: imgUrl || '/images/04-gallery/gallery-1-red-lips-smoke-4x3.png'
      })
    });
    f.reset();
    showToast('Đã thêm tác phẩm!');
    loadAdminDb();
  });

  // Add Artist
  document.getElementById('add-artist-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const f = e.target;
    const imgUrl = await uploadImageIfPresent(f.imageFile);
    await apiFetch('/api/admin/artists', {
      method: 'POST',
      body: JSON.stringify({
        name: f.name.value,
        specialty: f.specialty.value,
        phone: f.phone.value,
        facebook: '#',
        instagram: '#',
        image: imgUrl || '/images/06-artists/artist-1-minh-art-1x1.png'
      })
    });
    f.reset();
    showToast('Đã thêm nghệ sĩ!');
    loadAdminDb();
  });

  // Add News
  document.getElementById('add-news-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const f = e.target;
    const imgUrl = await uploadImageIfPresent(f.imageFile);
    const today = new Date().toLocaleDateString('vi-VN');
    await apiFetch('/api/admin/news', {
      method: 'POST',
      body: JSON.stringify({
        title: f.title.value,
        excerpt: f.excerpt.value,
        author: 'Admin',
        date: today,
        image: imgUrl || '/images/04-gallery/gallery-1-red-lips-smoke-4x3.png'
      })
    });
    f.reset();
    showToast('Đã đăng bài viết!');
    loadAdminDb();
  });
});
