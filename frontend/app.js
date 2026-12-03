/**
 * IshTop.uz — Foydalanuvchilar uchun Ish Qidirish va Ariza Topshirish Moduli
 */

// 1. PLATFORMADAGI MAVJUD VAKANSIYALAR BAZASI
const VACANCIES = [
    {
        id: 101,
        category: "IT",
        title: "Frontend Dasturchi (JavaScript / React)",
        company: "Uzum Tech",
        salary: "12 000 000 – 16 000 000 so'm",
        manager: "Alisher Valiyev",
        phone: "+998 90 123 45 67",
        date: "Bugun"
    },
    {
        id: 102,
        category: "IT",
        title: "Backend Dasturchi (Python / FastAPI)",
        company: "Digital City",
        salary: "14 000 000 so'm",
        manager: "Sardor Qodirov",
        phone: "+998 93 987 65 43",
        date: "Kecha"
    },
    {
        id: 103,
        category: "Dizayn",
        title: "UI/UX Dizayner (Figma)",
        company: "Creative Studio",
        salary: "8 500 000 so'm",
        manager: "Malika Karimova",
        phone: "+998 99 555 44 33",
        date: "2 kun oldin"
    },
    {
        id: 104,
        category: "Marketing",
        title: "SMM va Target Mutaxassisi",
        company: "Najot Marketing",
        salary: "6 000 000 – 9 000 000 so'm",
        manager: "Bekzod Tursunov",
        phone: "+998 91 222 33 44",
        date: "3 kun oldin"
    },
    {
        id: 105,
        category: "Moliya",
        title: "Bosh Hisobchi (1C BUXGALTERIYA)",
        company: "Asaka Savdo Kompleksi",
        salary: "10 000 000 so'm",
        manager: "Dilnoza Rahimova",
        phone: "+998 94 777 88 99",
        date: "4 kun oldin"
    },
    {
        id: 106,
        category: "IT",
        title: "Mobil Dasturchi (Flutter)",
        company: "Payme Uzbekistan",
        salary: "15 000 000 so'm",
        manager: "Jahongir Oripov",
        phone: "+998 97 333 11 22",
        date: "5 kun oldin"
    }
];

// LocalStorage kalitlari
const APPLICATIONS_KEY = 'ishtop_submitted_applications';
const CANDIDATE_KEY = 'ishtop_candidate_info';

let submittedApplications = JSON.parse(localStorage.getItem(APPLICATIONS_KEY)) || [];
let candidateInfo = JSON.parse(localStorage.getItem(CANDIDATE_KEY)) || null;
let activeJobId = null;

// 2. DOM ELEMENTLARI
const jobsContainer = document.getElementById('jobs-container');
const jobsCount = document.getElementById('jobs-count');
const appliedCount = document.getElementById('applied-count');
const userStatusBadge = document.getElementById('user-status');
const searchInput = document.getElementById('search-input');
const categoryFilter = document.getElementById('category-filter');

const applyModal = document.getElementById('apply-modal');
const applyForm = document.getElementById('apply-form');
const modalJobTitle = document.getElementById('modal-job-title');
const modalJobCompany = document.getElementById('modal-job-company');
const applyError = document.getElementById('apply-error');

const historyModal = document.getElementById('history-modal');
const myAppsBtn = document.getElementById('my-apps-btn');
const applicationsList = document.getElementById('applications-list');
const toastEl = document.getElementById('toast');

// 3. YORDAMCHI FUNKSIYALAR
function showToast(message) {
    toastEl.textContent = message;
    toastEl.classList.add('show');
    setTimeout(() => toastEl.classList.remove('show'), 3500);
}

function escapeHTML(str) {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
}

function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function showApplyError(msg) {
    applyError.textContent = msg;
    applyError.style.display = 'block';
}

function updateUserUI() {
    appliedCount.textContent = submittedApplications.length;
    if (candidateInfo && candidateInfo.email) {
        userStatusBadge.textContent = `✉️ ${candidateInfo.email}`;
        userStatusBadge.style.color = '#1e40af';
        userStatusBadge.style.background = '#dbeafe';
    }
}

// 4. VAKANSIYALARNI FILTRLASH VA CHIZISH
function filterAndRenderJobs() {
    const query = searchInput.value.toLowerCase().trim();
    const selectedCategory = categoryFilter.value;

    const filtered = VACANCIES.filter(job => {
        const matchesCategory = selectedCategory === 'all' || job.category === selectedCategory;
        const matchesSearch = 
            job.title.toLowerCase().includes(query) ||
            job.company.toLowerCase().includes(query) ||
            job.manager.toLowerCase().includes(query);
        return matchesCategory && matchesSearch;
    });

    renderJobs(filtered);
}

function renderJobs(jobList) {
    jobsContainer.innerHTML = '';
    jobsCount.textContent = jobList.length;

    if (jobList.length === 0) {
        jobsContainer.innerHTML = `
            <div style="grid-column: 1 / -1; text-align: center; padding: 40px; background: white; border-radius: 12px; color: var(--text-muted);">
                Ushbu so‘rov bo‘yicha bo‘sh ish o‘rinlari topilmadi.
            </div>
        `;
        return;
    }

    jobList.forEach(job => {
        const isApplied = submittedApplications.some(app => app.jobId === job.id);
        const card = document.createElement('article');
        card.className = 'job-card';

        card.innerHTML = `
            <div>
                <div class="job-top">
                    <span class="category-pill">${escapeHTML(job.category)}</span>
                    <span class="job-date">${escapeHTML(job.date)}</span>
                </div>
                <h4 class="job-title">${escapeHTML(job.title)}</h4>
                <div class="job-company">🏢 ${escapeHTML(job.company)}</div>
                <div class="job-salary">💰 ${escapeHTML(job.salary)}</div>
            </div>
            
            <div class="job-footer">
                <div class="contact-details">
                    <div>👤 <b>Ish rahbari:</b> ${escapeHTML(job.manager)}</div>
                    <div>📞 <b>Bog'lanish:</b> <a href="tel:${escapeHTML(job.phone)}">${escapeHTML(job.phone)}</a></div>
                </div>
                
                <div>
                    ${isApplied 
                        ? `<button class="btn btn-applied" disabled>✅ Ariza yuborilgan</button>`
                        : `<button class="btn btn-primary" onclick="openApplyModal(${job.id})">Ishga joylashish</button>`
                    }
                </div>
            </div>
        `;
        jobsContainer.appendChild(card);
    });
}

// 5. ISHGA JOYLASHISH (ARIZA TOPSHIRISH) MODAL OYNASI
window.openApplyModal = function(jobId) {
    const job = VACANCIES.find(j => j.id === jobId);
    if (!job) return;

    activeJobId = jobId;
    modalJobTitle.textContent = job.title;
    modalJobCompany.textContent = `${job.company} • Ish rahbari: ${job.manager}`;
    applyError.style.display = 'none';

    if (candidateInfo) {
        document.getElementById('applicant-name').value = candidateInfo.name || '';
        document.getElementById('applicant-email').value = candidateInfo.email || '';
        document.getElementById('applicant-phone').value = candidateInfo.phone || '';
    }

    applyModal.classList.remove('hidden');
};

window.closeModal = function(modalId) {
    document.getElementById(modalId).classList.add('hidden');
    if (modalId === 'apply-modal') {
        document.getElementById('applicant-password').value = '';
        activeJobId = null;
    }
};

// Ariza yuborish
applyForm.addEventListener('submit', (e) => {
    e.preventDefault();

    const name = document.getElementById('applicant-name').value.trim();
    const email = document.getElementById('applicant-email').value.trim().toLowerCase();
    const password = document.getElementById('applicant-password').value.trim();
    const phone = document.getElementById('applicant-phone').value.trim();

    if (!name || !email || !password || !phone) {
        showApplyError("Iltimos, barcha maydonlarni to‘ldiring!");
        return;
    }

    if (!isValidEmail(email)) {
        showApplyError("Email manzilingiz noto‘g‘ri kiritildi (masalan: nomzod@gmail.com)!");
        return;
    }

    if (password.length < 5) {
        showApplyError("Akkaunt paroli kamida 5 ta belgidan iborat bo‘lishi kerak!");
        return;
    }

    const job = VACANCIES.find(j => j.id === activeJobId);

    // Nomzod profilini saqlash
    candidateInfo = { name, email, phone };
    localStorage.setItem(CANDIDATE_KEY, JSON.stringify(candidateInfo));

    // Arizani tarixga qo'shish
    submittedApplications.unshift({
        jobId: job.id,
        jobTitle: job.title,
        company: job.company,
        manager: job.manager,
        applicantEmail: email,
        submittedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    });
    localStorage.setItem(APPLICATIONS_KEY, JSON.stringify(submittedApplications));

    closeModal('apply-modal');
    updateUserUI();
    filterAndRenderJobs();
    showToast(`Tabriklaymiz! "${job.title}" lavozimiga arizangiz yuborildi.`);
});

// 6. MENING ARIZALARIM OYNASI
myAppsBtn.addEventListener('click', () => {
    applicationsList.innerHTML = '';

    if (submittedApplications.length === 0) {
        applicationsList.innerHTML = `
            <p style="text-align:center; color: var(--text-muted); padding: 20px;">
                Siz hali birorta ham vakansiyaga ariza topshirmadingiz.
            </p>
        `;
    } else {
        submittedApplications.forEach(app => {
            applicationsList.innerHTML += `
                <div class="app-history-item">
                    <h4>✅ ${escapeHTML(app.jobTitle)} — ${escapeHTML(app.company)}</h4>
                    <div class="app-history-meta">
                        Ish rahbari: <b>${escapeHTML(app.manager)}</b> • 
                        Yuborilgan email: <b>${escapeHTML(app.applicantEmail)}</b> (${app.submittedAt})
                    </div>
                </div>
            `;
        });
    }

    historyModal.classList.remove('hidden');
});

// Qidiruv va kategoriya hodisalari
searchInput.addEventListener('input', filterAndRenderJobs);
categoryFilter.addEventListener('change', filterAndRenderJobs);

// Sahifa yuklanganda ishga tushirish
document.addEventListener('DOMContentLoaded', () => {
    updateUserUI();
    filterAndRenderJobs();
});/**
 * IshTop.uz — Frontend & Database API Integratsiya Moduli
 * Ustun nomlari database.sql sxemasi bilan to'liq moslashtirilgan.
 */

const API_BASE_URL = 'http://localhost:8000/api'; // Backend API manzili

// Database ulanmagan vaqtda ishlaydigan zaxira ma'lumotlar (database.sql bilan bir xil struktura)
const FALLBACK_VACANCIES = [
    {
        id: 1,
        category: "IT",
        title: "Frontend Dasturchi (JavaScript / React)",
        company: "Uzum Tech",
        salary: "12 000 000 – 16 000 000 so'm",
        manager_name: "Alisher Valiyev",
        manager_phone: "+998 90 123 45 67",
        created_at: "Bugun"
    },
    {
        id: 2,
        category: "IT",
        title: "Backend Dasturchi (Python / FastAPI)",
        company: "Digital City",
        salary: "14 000 000 so'm",
        manager_name: "Sardor Qodirov",
        manager_phone: "+998 93 987 65 43",
        created_at: "Kecha"
    },
    {
        id: 3,
        category: "Dizayn",
        title: "UI/UX Dizayner (Figma)",
        company: "Creative Studio",
        salary: "8 500 000 so'm",
        manager_name: "Malika Karimova",
        manager_phone: "+998 99 555 44 33",
        created_at: "2 kun oldin"
    },
    {
        id: 4,
        category: "Marketing",
        title: "SMM va Target Mutaxassisi",
        company: "Najot Marketing",
        salary: "6 000 000 – 9 000 000 so'm",
        manager_name: "Bekzod Tursunov",
        manager_phone: "+998 91 222 33 44",
        created_at: "3 kun oldin"
    },
    {
        id: 5,
        category: "Moliya",
        title: "Bosh Hisobchi (1C Buxgalteriya)",
        company: "Asaka Savdo Kompleksi",
        salary: "10 000 000 so'm",
        manager_name: "Dilnoza Rahimova",
        manager_phone: "+998 94 777 88 99",
        created_at: "4 kun oldin"
    },
    {
        id: 6,
        category: "IT",
        title: "Mobil Dasturchi (Flutter)",
        company: "Payme Uzbekistan",
        salary: "15 000 000 so'm",
        manager_name: "Jahongir Oripov",
        manager_phone: "+998 97 333 11 22",
        created_at: "5 kun oldin"
    }
];

// const APPLICATIONS_KEY = 'ishtop_submitted_applications';
// const CANDIDATE_KEY = 'ishtop_candidate_info';

// let vacancies = [];
// let submittedApplications = JSON.parse(localStorage.getItem(APPLICATIONS_KEY)) || [];
// let candidateInfo = JSON.parse(localStorage.getItem(CANDIDATE_KEY)) || null;
// let activeVacancyId = null;

// // DOM ELEMENTLARI
// const jobsContainer = document.getElementById('jobs-container');
// const jobsCount = document.getElementById('jobs-count');
// const appliedCount = document.getElementById('applied-count');
// const userStatusBadge = document.getElementById('user-status');
// const searchInput = document.getElementById('search-input');
// const categoryFilter = document.getElementById('category-filter');

// const applyModal = document.getElementById('apply-modal');
// const applyForm = document.getElementById('apply-form');
// const modalJobTitle = document.getElementById('modal-job-title');
// const modalJobCompany = document.getElementById('modal-job-company');
// const applyError = document.getElementById('apply-error');

// const historyModal = document.getElementById('history-modal');
// const myAppsBtn = document.getElementById('my-apps-btn');
// const applicationsList = document.getElementById('applications-list');
// const toastEl = document.getElementById('toast');

// 1. DATABASE API'DAN VAKANSIYALARNI YUKLASH
async function loadVacanciesFromDatabase() {
    try {
        const response = await fetch(`${API_BASE_URL}/vacancies`);
        if (!response.ok) throw new Error('Backend serverga ulanib bo‘lmadi');
        vacancies = await response.json();
    } catch (error) {
        // Agar Backend server hali ishga tushmagan bo'lsa, zaxira bazani ishlatadi
        vacancies = FALLBACK_VACANCIES;
    }
    filterAndRenderJobs();
}

// 2. YORDAMCHI FUNKSIYALAR
function showToast(message) {
    toastEl.textContent = message;
    toastEl.classList.add('show');
    setTimeout(() => toastEl.classList.remove('show'), 3500);
}

function escapeHTML(str) {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
}

function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function showApplyError(msg) {
    applyError.textContent = msg;
    applyError.style.display = 'block';
}

function updateUserUI() {
    appliedCount.textContent = submittedApplications.length;
    if (candidateInfo && candidateInfo.applicant_email) {
        userStatusBadge.textContent = `✉️ ${candidateInfo.applicant_email}`;
        userStatusBadge.style.color = '#1e40af';
        userStatusBadge.style.background = '#dbeafe';
    }
}

// 3. FILTRLASH VA EKRANGA CHIZISH
function filterAndRenderJobs() {
    const query = searchInput.value.toLowerCase().trim();
    const selectedCategory = categoryFilter.value;

    const filtered = vacancies.filter(job => {
        const matchesCategory = selectedCategory === 'all' || job.category === selectedCategory;
        const matchesSearch = 
            job.title.toLowerCase().includes(query) ||
            job.company.toLowerCase().includes(query) ||
            job.manager_name.toLowerCase().includes(query);
        return matchesCategory && matchesSearch;
    });

    renderJobs(filtered);
}

function renderJobs(jobList) {
    jobsContainer.innerHTML = '';
    jobsCount.textContent = jobList.length;

    if (jobList.length === 0) {
        jobsContainer.innerHTML = `
            <div style="grid-column: 1 / -1; text-align: center; padding: 40px; background: white; border-radius: 12px; color: var(--text-muted);">
                Ushbu so‘rov bo‘yicha bo‘sh ish o‘rinlari topilmadi.
            </div>
        `;
        return;
    }

    jobList.forEach(job => {
        const isApplied = submittedApplications.some(app => app.vacancy_id === job.id);
        const card = document.createElement('article');
        card.className = 'job-card';

        card.innerHTML = `
            <div>
                <div class="job-top">
                    <span class="category-pill">${escapeHTML(job.category)}</span>
                    <span class="job-date">${escapeHTML(job.created_at)}</span>
                </div>
                <h4 class="job-title">${escapeHTML(job.title)}</h4>
                <div class="job-company">🏢 ${escapeHTML(job.company)}</div>
                <div class="job-salary">💰 ${escapeHTML(job.salary)}</div>
            </div>
            
            <div class="job-footer">
                <div class="contact-details">
                    <div>👤 <b>Ish rahbari:</b> ${escapeHTML(job.manager_name)}</div>
                    <div>📞 <b>Bog'lanish:</b> <a href="tel:${escapeHTML(job.manager_phone)}">${escapeHTML(job.manager_phone)}</a></div>
                </div>
                
                <div>
                    ${isApplied 
                        ? `<button class="btn btn-applied" disabled>✅ Ariza yuborilgan</button>`
                        : `<button class="btn btn-primary" onclick="openApplyModal(${job.id})">Ishga joylashish</button>`
                    }
                </div>
            </div>
        `;
        jobsContainer.appendChild(card);
    });
}

// 4. ARIZA TOPSHIRISH MODAL OYNASI
window.openApplyModal = function(vacancyId) {
    const job = vacancies.find(j => j.id === vacancyId);
    if (!job) return;

    activeVacancyId = vacancyId;
    modalJobTitle.textContent = job.title;
    modalJobCompany.textContent = `${job.company} • Ish rahbari: ${job.manager_name}`;
    applyError.style.display = 'none';

    if (candidateInfo) {
        document.getElementById('applicant-name').value = candidateInfo.applicant_name || '';
        document.getElementById('applicant-email').value = candidateInfo.applicant_email || '';
        document.getElementById('applicant-phone').value = candidateInfo.applicant_phone || '';
    }

    applyModal.classList.remove('hidden');
};

window.closeModal = function(modalId) {
    document.getElementById(modalId).classList.add('hidden');
    if (modalId === 'apply-modal') {
        document.getElementById('applicant-password').value = '';
        activeVacancyId = null;
    }
};

// Arizani Database API ga va LocalStorage ga yuborish
applyForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const applicant_name = document.getElementById('applicant-name').value.trim();
    const applicant_email = document.getElementById('applicant-email').value.trim().toLowerCase();
    const applicant_password = document.getElementById('applicant-password').value.trim();
    const applicant_phone = document.getElementById('applicant-phone').value.trim();

    if (!applicant_name || !applicant_email || !applicant_password || !applicant_phone) {
        showApplyError("Iltimos, barcha maydonlarni to‘ldiring!");
        return;
    }

    if (!isValidEmail(applicant_email)) {
        showApplyError("Email manzilingiz noto‘g‘ri formatda (masalan: nomzod@gmail.com)!");
        return;
    }

    if (applicant_password.length < 5) {
        showApplyError("Akkaunt paroli kamida 5 ta belgidan iborat bo‘lishi kerak!");
        return;
    }

    const job = vacancies.find(j => j.id === activeVacancyId);
    const payload = {
        vacancy_id: job.id,
        applicant_name,
        applicant_email,
        applicant_password,
        applicant_phone
    };

    // Backend API ga POST so'rov yuborishga urinish
    try {
        await fetch(`${API_BASE_URL}/applications`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });
    } catch (err) {
        // Backend ulanmagan holatda ham Frontend ishlashda davom etadi
    }

    candidateInfo = { applicant_name, applicant_email, applicant_phone };
    localStorage.setItem(CANDIDATE_KEY, JSON.stringify(candidateInfo));

    submittedApplications.unshift({
        ...payload,
        jobTitle: job.title,
        company: job.company,
        manager_name: job.manager_name,
        submittedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    });
    localStorage.setItem(APPLICATIONS_KEY, JSON.stringify(submittedApplications));

    closeModal('apply-modal');
    updateUserUI();
    filterAndRenderJobs();
    showToast(`Tabriklaymiz! "${job.title}" lavozimiga arizangiz yuborildi.`);
});

// 5. MENING ARIZALARIM OYNASI
myAppsBtn.addEventListener('click', () => {
    applicationsList.innerHTML = '';

    if (submittedApplications.length === 0) {
        applicationsList.innerHTML = `
            <p style="text-align:center; color: var(--text-muted); padding: 20px;">
                Siz hali birorta ham vakansiyaga ariza topshirmadingiz.
            </p>
        `;
    } else {
        submittedApplications.forEach(app => {
            applicationsList.innerHTML += `
                <div class="app-history-item">
                    <h4>✅ ${escapeHTML(app.jobTitle)} — ${escapeHTML(app.company)}</h4>
                    <div class="app-history-meta">
                        Ish rahbari: <b>${escapeHTML(app.manager_name)}</b> • 
                        Yuborilgan email: <b>${escapeHTML(app.applicant_email)}</b> (${app.submittedAt})
                    </div>
                </div>
            `;
        });
    }

    historyModal.classList.remove('hidden');
});

searchInput.addEventListener('input', filterAndRenderJobs);
categoryFilter.addEventListener('change', filterAndRenderJobs);

document.addEventListener('DOMContentLoaded', () => {
    updateUserUI();
    loadVacanciesFromDatabase();
});
// app.js ichidagi kartochka chizish qismi (bazadagi ustunlarga mos)
card.innerHTML = `
    <div>
        <div class="job-top">
            <span class="category-pill">${escapeHTML(job.category)}</span>
            <span class="job-date">${escapeHTML(job.created_at)}</span>
        </div>
        <h4 class="job-title">${escapeHTML(job.title)}</h4>
        <div class="job-company">🏢 ${escapeHTML(job.company)}</div>
        <div class="job-salary">💰 ${escapeHTML(job.salary)}</div>
    </div>
    
    <div class="job-footer">
        <div class="contact-details">
            <div>👤 <b>Ish rahbari:</b> ${escapeHTML(job.manager_name)}</div>
            <div>📞 <b>Bog'lanish:</b> <a href="tel:${escapeHTML(job.manager_phone)}">${escapeHTML(job.manager_phone)}</a></div>
        </div>
        
        <div>
            ${isApplied 
                ? `<button class="btn btn-applied" disabled>✅ Ariza yuborilgan</button>`
                : `<button class="btn btn-primary" onclick="openApplyModal(${job.id})">Ishga joylashish</button>`
            }
        </div>
    </div>
`;