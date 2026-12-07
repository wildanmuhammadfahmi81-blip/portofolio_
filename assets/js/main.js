/**
 * Wildan Muhammad Fahmi — Portfolio Interactivity
 * Pure Vanilla JavaScript (Zero build tools required)
 */

const PAGE_LOAD_START = performance.now();

document.addEventListener('DOMContentLoaded', () => {
  initPreloader();
  initThemeToggle();
  initNavbarBehavior();
  initScrollProgress();
  initScrollReveal();
  initProjectFilters();
  initProjectCardTilt();
  initProjectModal();
  initContactForm();
  updateFooterYear();
});

/* ==========================================================================
   0. Animasi Pembuka (Preloader dengan Batas Maksimal <= 1.5 Detik)
   ========================================================================== */
function initPreloader() {
  const preloader = document.getElementById('preloader');
  const root = document.documentElement;

  const unlockScroll = () => {
    root.classList.remove('is-preloading');
  };

  if (!preloader) {
    unlockScroll();
    return;
  }

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (prefersReducedMotion) {
    unlockScroll();
    preloader.remove();
    return;
  }

  let dismissed = false;

  const hidePreloader = () => {
    if (dismissed) return;
    dismissed = true;

    preloader.classList.add('is-complete');

    window.setTimeout(() => {
      preloader.classList.add('is-hidden');
      unlockScroll();

      window.setTimeout(() => {
        if (preloader.parentNode) {
          preloader.remove();
        }
      }, 450);
    }, 180);
  };

  const scheduleHideOnLoad = () => {
    const elapsed = performance.now() - PAGE_LOAD_START;
    const minDisplayMs = 680;
    const waitMs = Math.max(0, minDisplayMs - elapsed);
    window.setTimeout(hidePreloader, waitMs);
  };

  if (document.readyState === 'complete') {
    scheduleHideOnLoad();
  } else {
    window.addEventListener('load', scheduleHideOnLoad, { once: true });
  }

  // Batas pengaman maksimal 1.3 detik agar preloader tidak pernah macet
  window.setTimeout(hidePreloader, 1300);
}

/* ==========================================================================
   1. Dark / Light Mode Toggle
   ========================================================================== */
function initThemeToggle() {
  const toggleBtn = document.getElementById('themeToggle');
  if (!toggleBtn) return;

  const updateAriaLabel = (theme) => {
    const label = theme === 'dark' ? 'Ganti ke mode terang' : 'Ganti ke mode gelap';
    toggleBtn.setAttribute('aria-label', label);
  };

  const currentTheme = document.documentElement.getAttribute('data-theme') || 'dark';
  updateAriaLabel(currentTheme);

  toggleBtn.addEventListener('click', () => {
    const active = document.documentElement.getAttribute('data-theme') === 'light' ? 'light' : 'dark';
    const nextTheme = active === 'dark' ? 'light' : 'dark';

    document.documentElement.setAttribute('data-theme', nextTheme);
    document.documentElement.setAttribute('data-bs-theme', nextTheme);
    updateAriaLabel(nextTheme);

    try {
      localStorage.setItem('wildan-portfolio-theme', nextTheme);
    } catch (e) {
      // Abaikan jika storage diblokir browser
    }
  });
}

/* ==========================================================================
   2. Navbar Scroll Effect & Auto-Close di Mobile
   ========================================================================== */
function initNavbarBehavior() {
  const navbar = document.getElementById('mainNavbar');
  const navbarCollapse = document.getElementById('navbarContent');
  const navLinks = document.querySelectorAll('#navbarContent .nav-link');

  if (navbar) {
    const onScroll = () => {
      navbar.classList.toggle('scrolled', window.scrollY > 12);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  if (navbarCollapse && typeof bootstrap !== 'undefined') {
    navLinks.forEach((link) => {
      link.addEventListener('click', () => {
        if (navbarCollapse.classList.contains('show')) {
          const bsCollapse = bootstrap.Collapse.getOrCreateInstance(navbarCollapse);
          bsCollapse.hide();
        }
      });
    });
  }
}

/* ==========================================================================
   3. Indikator Progres Scroll (GPU Transform scaleX)
   ========================================================================== */
function initScrollProgress() {
  const progressBar = document.getElementById('scrollProgressBar');
  if (!progressBar) return;

  let ticking = false;

  const updateProgress = () => {
    const doc = document.documentElement;
    const maxScroll = doc.scrollHeight - window.innerHeight;
    const ratio = maxScroll > 0 ? Math.min(Math.max(window.scrollY / maxScroll, 0), 1) : 0;
    progressBar.style.transform = `scaleX(${ratio.toFixed(4)})`;
    ticking = false;
  };

  window.addEventListener(
    'scroll',
    () => {
      if (!ticking) {
        window.requestAnimationFrame(updateProgress);
        ticking = true;
      }
    },
    { passive: true }
  );

  updateProgress();
}

/* ==========================================================================
   4. Scroll Reveal Sekali Jalan via IntersectionObserver
   ========================================================================== */
function initScrollReveal() {
  const revealElements = document.querySelectorAll('[data-reveal]');
  if (!revealElements.length) return;

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (prefersReducedMotion || typeof IntersectionObserver === 'undefined') {
    revealElements.forEach((el) => el.classList.add('is-visible'));
    return;
  }

  revealElements.forEach((el) => {
    const delay = el.getAttribute('data-reveal-delay');
    if (delay) {
      el.style.setProperty('--reveal-delay', `${parseInt(delay, 10) || 0}ms`);
    }
  });

  const observer = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;

        const target = entry.target;
        target.classList.add('is-visible');
        obs.unobserve(target);

        target.addEventListener(
          'transitionend',
          () => {
            target.style.willChange = 'auto';
          },
          { once: true }
        );
      });
    },
    {
      threshold: 0.12,
      rootMargin: '0px 0px -36px 0px'
    }
  );

  revealElements.forEach((el) => observer.observe(el));
}

/* ==========================================================================
   5. Filter Kategori Portofolio Proyek dengan Transisi Halus
   ========================================================================== */
function initProjectFilters() {
  const filterButtons = document.querySelectorAll('.btn-filter');
  const projectItems = document.querySelectorAll('.project-item');

  if (!filterButtons.length || !projectItems.length) return;

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  filterButtons.forEach((button) => {
    button.addEventListener('click', () => {
      if (button.classList.contains('active')) return;

      const selectedFilter = button.getAttribute('data-filter');

      filterButtons.forEach((btn) => btn.classList.remove('active'));
      button.classList.add('active');

      let visibleIndex = 0;

      projectItems.forEach((item) => {
        const categories = (item.getAttribute('data-category') || '').split(/\s+/);
        const matches = selectedFilter === 'all' || categories.includes(selectedFilter);

        item.classList.remove('is-entering', 'is-filtering-out');
        item.style.animationDelay = '';

        if (matches) {
          item.classList.remove('is-hidden');
          item.classList.add('is-visible');

          if (!prefersReducedMotion) {
            void item.offsetWidth;
            item.style.animationDelay = `${visibleIndex * 55}ms`;
            item.classList.add('is-entering');
          }
          visibleIndex += 1;
        } else {
          item.classList.add('is-hidden');
        }
      });
    });
  });
}

/* ==========================================================================
   6. Efek Tilt 3D Ringan & Kilau Kursor untuk Kartu Proyek (Desktop Only)
   ========================================================================== */
function initProjectCardTilt() {
  const canHoverFine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (!canHoverFine || prefersReducedMotion) return;

  const cards = document.querySelectorAll('.project-tilt');
  if (!cards.length) return;

  const maxTiltDeg = 4;

  cards.forEach((card) => {
    let rafId = null;

    card.addEventListener('mousemove', (event) => {
      if (rafId) cancelAnimationFrame(rafId);

      rafId = requestAnimationFrame(() => {
        const rect = card.getBoundingClientRect();
        const x = event.clientX - rect.left;
        const y = event.clientY - rect.top;

        const percentX = (x / rect.width) - 0.5;
        const percentY = (y / rect.height) - 0.5;

        const rotateY = (percentX * maxTiltDeg * 2).toFixed(2);
        const rotateX = (-percentY * maxTiltDeg * 2).toFixed(2);

        card.style.setProperty('--glow-x', `${x.toFixed(1)}px`);
        card.style.setProperty('--glow-y', `${y.toFixed(1)}px`);
        card.style.transform = `perspective(900px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translate3d(0, -5px, 0)`;
      });
    });

    card.addEventListener('mouseleave', () => {
      if (rafId) cancelAnimationFrame(rafId);
      card.style.transform = '';
    });
  });
}

/* ==========================================================================
   4. Modal Detail Proyek
   ========================================================================== */
const PROJECTS_DATA = {
  simifa: {
    category: 'Web App • Sistem Informasi',
    title: 'SIMIFA (Sistem Informasi Manajemen Inventaris Fakultas)',
    image: 'assets/img/project-simifa.svg',
    description:
      'SIMIFA adalah aplikasi manajemen inventaris berbasis web yang dirancang untuk mempermudah pengelolaan aset fakultas secara terpusat, mulai dari pendataan barang, sirkulasi peminjaman, hingga pelaporan evaluasi tahunan.',
    features: [
      'Pelacakan status dan kondisi aset fakultas secara real-time berdasarkan kategori dan ruangan.',
      'Sistem peminjaman multi-item dalam satu transaksi pengajuan lengkap dengan riwayat pengembalian.',
      'Modul evaluasi kondisi inventaris tahunan untuk mendukung perencanaan pengadaan barang.',
      'Ekspor laporan inventaris dan berita acara otomatis ke format PDF menggunakan Dompdf.'
    ],
    tags: ['PHP', 'MySQL', 'Bootstrap 5', 'Dompdf', 'JavaScript'],
    repoUrl: 'https://github.com/wildanmuhammadfahmi81-blip'
  },
  genbi: {
    category: 'Web App • Portal Organisasi',
    title: 'Web Portal GenBI UIN SSC',
    image: 'assets/img/project-genbi.svg',
    description:
      'Portal informasi dan manajemen internal organisasi Generasi Baru Indonesia (GenBI) Komisariat UIN Siber Syekh Nurjati Cirebon yang memadukan publikasi eksternal dengan pemantauan keaktifan anggota.',
    features: [
      'Manajemen berita dan dokumentasi kegiatan organisasi yang terstruktur.',
      'Halaman struktur kepengurusan per divisi beserta daftar program kerja.',
      'Sistem absensi kegiatan dengan kalkulasi otomatis persentase poin keaktifan anggota.',
      'Antarmuka responsif untuk akses admin maupun anggota melalui perangkat desktop dan mobile.'
    ],
    tags: ['PHP', 'Laravel', 'MySQL', 'Bootstrap 5', 'HTML/CSS'],
    repoUrl: 'https://github.com/wildanmuhammadfahmi81-blip'
  },
  spk: {
    category: 'Web App & Data • Decision Support System',
    title: 'SPK Penerima Bantuan Sosial (K-Means & SAW)',
    image: 'assets/img/project-spk.svg',
    description:
      'Sistem pendukung keputusan berbasis web yang membantu proses seleksi penerima bantuan sosial secara objektif melalui pendekatan pengelompokan data dan pembobotan multi-kriteria.',
    features: [
      'Tahap klasterisasi kandidat menggunakan algoritma K-Means Clustering berdasarkan parameter sosial ekonomi.',
      'Tahap pemeringkatan akhir menggunakan metode Simple Additive Weighting (SAW) dengan bobot kriteria yang fleksibel.',
      'Transparansi matriks normalisasi dan hasil skor akhir untuk setiap alternatif.',
      'Meminimalkan subjektivitas dalam penentuan prioritas penerima bantuan.'
    ],
    tags: ['PHP', 'Python', 'MySQL', 'K-Means Clustering', 'SAW'],
    repoUrl: 'https://github.com/wildanmuhammadfahmi81-blip'
  },
  perpustakaan: {
    category: 'UI/UX & Data • Mobile Design Prototype',
    title: 'Prototipe Perpustakaan Digital Mobile',
    image: 'assets/img/project-perpustakaan.svg',
    description:
      'Rancangan antarmuka pengguna (UI/UX) dan prototipe interaktif untuk aplikasi perpustakaan digital berbasis mobile yang mengutamakan kemudahan pencarian literatur dan kenyamanan membaca.',
    features: [
      'Penyusunan user flow mulai dari pencarian katalog, detail buku, hingga peminjaman digital.',
      'Pembuatan wireframe low-fidelity hingga desain high-fidelity dengan komponen yang konsisten di Figma.',
      'Prototipe interaktif untuk menguji alur navigasi antar layar sebelum tahap pengembangan kode.',
      'Fokus pada hierarki visual yang bersih dan aksesibilitas pembacaan di layar ponsel.'
    ],
    tags: ['Figma', 'UI/UX Design', 'Wireframing', 'Interactive Prototype'],
    repoUrl: 'https://github.com/wildanmuhammadfahmi81-blip'
  }
};

function initProjectModal() {
  const modalEl = document.getElementById('projectDetailModal');
  const detailButtons = document.querySelectorAll('.project-detail-btn');

  if (!modalEl || !detailButtons.length || typeof bootstrap === 'undefined') return;

  const modalInstance = new bootstrap.Modal(modalEl);
  const categoryEl = document.getElementById('projectModalCategory');
  const titleEl = document.getElementById('projectModalTitle');
  const imageEl = document.getElementById('projectModalImage');
  const descEl = document.getElementById('projectModalDesc');
  const featuresEl = document.getElementById('projectModalFeatures');
  const tagsEl = document.getElementById('projectModalTags');
  const repoEl = document.getElementById('projectModalRepoLink');

  detailButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const projectId = btn.getAttribute('data-project-id');
      const project = PROJECTS_DATA[projectId];
      if (!project) return;

      categoryEl.textContent = project.category;
      titleEl.textContent = project.title;
      imageEl.src = project.image;
      imageEl.alt = `Preview ${project.title}`;
      descEl.textContent = project.description;
      repoEl.href = project.repoUrl;

      featuresEl.innerHTML = '';
      project.features.forEach((feat) => {
        const li = document.createElement('li');
        li.className = 'mb-1';
        li.textContent = feat;
        featuresEl.appendChild(li);
      });

      tagsEl.innerHTML = '';
      project.tags.forEach((tag) => {
        const span = document.createElement('span');
        span.className = 'tech-badge';
        span.textContent = tag;
        tagsEl.appendChild(span);
      });

      modalInstance.show();
    });
  });
}

/* ==========================================================================
   5. Validasi Formulir Kontak
   ========================================================================== */
function initContactForm() {
  const form = document.getElementById('contactForm');
  const feedbackEl = document.getElementById('formFeedback');
  const resetBtn = document.getElementById('resetFormBtn');

  if (!form || !feedbackEl) return;

  const nameInput = document.getElementById('contactName');
  const emailInput = document.getElementById('contactEmail');
  const subjectInput = document.getElementById('contactSubject');
  const messageInput = document.getElementById('contactMessage');

  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  const validateField = (field) => {
    const value = field.value.trim();
    let isValid = true;

    if (field === nameInput) {
      isValid = value.length >= 2;
    } else if (field === emailInput) {
      isValid = emailPattern.test(value);
    } else if (field === subjectInput) {
      isValid = value !== '';
    } else if (field === messageInput) {
      isValid = value.length >= 10;
    }

    field.classList.toggle('is-invalid', !isValid);
    field.classList.toggle('is-valid', isValid);
    return isValid;
  };

  [nameInput, emailInput, subjectInput, messageInput].forEach((input) => {
    const eventType = input.tagName === 'SELECT' ? 'change' : 'input';
    input.addEventListener(eventType, () => {
      if (form.classList.contains('was-validated-custom')) {
        validateField(input);
      }
    });
  });

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    form.classList.add('was-validated-custom');

    const results = [
      validateField(nameInput),
      validateField(emailInput),
      validateField(subjectInput),
      validateField(messageInput)
    ];

    if (results.includes(false)) {
      feedbackEl.className = 'alert alert-danger py-2 px-3 small mb-0';
      feedbackEl.textContent = 'Mohon lengkapi seluruh kolom bertanda (*) dengan format yang benar.';
      return;
    }

    const senderName = nameInput.value.trim();
    const senderEmail = emailInput.value.trim();
    const topic = subjectInput.value.trim();
    const msg = messageInput.value.trim();

    const mailtoSubject = encodeURIComponent(`[Portofolio] ${topic} — ${senderName}`);
    const mailtoBody = encodeURIComponent(`Halo Wildan,\n\nNama: ${senderName}\nEmail: ${senderEmail}\nTopik: ${topic}\n\nPesan:\n${msg}`);
    const mailtoHref = `mailto:wildanmuhammadfahmi81@gmail.com?subject=${mailtoSubject}&body=${mailtoBody}`;

    feedbackEl.className = 'alert alert-success py-3 px-3 small mb-0';
    feedbackEl.innerHTML = '';

    const statusText = document.createElement('div');
    statusText.className = 'mb-2';
    statusText.textContent = `Terima kasih, ${senderName}! Validasi pesan berhasil. Klik tombol di bawah untuk mengirim langsung via aplikasi email Anda:`;

    const actionLink = document.createElement('a');
    actionLink.href = mailtoHref;
    actionLink.className = 'btn btn-sm btn-success';
    actionLink.textContent = 'Buka Aplikasi Email';

    feedbackEl.appendChild(statusText);
    feedbackEl.appendChild(actionLink);
  });

  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      form.classList.remove('was-validated-custom');
      [nameInput, emailInput, subjectInput, messageInput].forEach((input) => {
        input.classList.remove('is-invalid', 'is-valid');
      });
      feedbackEl.className = 'd-none';
      feedbackEl.textContent = '';
    });
  }
}

/* ==========================================================================
   6. Tahun Footer Dinamis
   ========================================================================== */
function updateFooterYear() {
  const yearEl = document.getElementById('currentYear');
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }
}
