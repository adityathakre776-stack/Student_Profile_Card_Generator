/* ============================================
   STUDENT PROFILE CARD GENERATOR
   Main Application Logic v2
   ============================================ */

// ─── CONFIG ─────────────────────────────────────
const API_BASE = 'http://localhost:8080/api/students';

// ─── DOM REFS ───────────────────────────────────
const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => document.querySelectorAll(sel);

const DOM = {
    // Form
    form: $('#studentForm'),
    photoInput: $('#photoInput'),
    photoUpload: $('#photoUpload'),
    photoPreview: $('#photoPreviewImg'),
    photoPlaceholder: $('#photoPlaceholder'),
    nameInput: $('#studentName'),
    courseInput: $('#studentCourse'),
    collegeInput: $('#studentCollege'),
    skillsInput: $('#studentSkills'),
    contactInput: $('#studentContact'),
    skillsPreview: $('#skillsPreview'),
    themeSelector: $('#themeSelector'),

    // Card Preview
    card: $('#profileCard'),
    cardAvatar: $('#cardAvatar'),
    cardName: $('#cardName'),
    cardCourse: $('#cardCourse'),
    cardCollege: $('#cardCollege'),
    cardSkills: $('#cardSkills'),
    cardContact: $('#cardContact'),
    cardQr: $('#cardQr'),

    // Actions
    downloadBtn: $('#downloadBtn'),
    saveBtn: $('#saveBtn'),
    resetBtn: $('#resetBtn'),

    // Nav
    navLinks: $$('.nav-link'),
    themeToggle: $('#themeToggle'),

    // Sections
    generatorSection: $('#generator'),
    savedSection: $('#saved'),
    savedGrid: $('#savedGrid'),
    emptyState: $('#emptyState'),
    profileCount: $('#profileCount'),
    refreshSaved: $('#refreshSaved'),

    // Edit Modal
    editModal: $('#editModal'),
    editForm: $('#editForm'),
    editId: $('#editId'),
    editName: $('#editName'),
    editCourse: $('#editCourse'),
    editCollege: $('#editCollege'),
    editSkills: $('#editSkills'),
    editContact: $('#editContact'),
    editSaveBtn: $('#editSaveBtn'),
    editCancelBtn: $('#editCancelBtn'),
    modalClose: $('#modalClose'),

    // Delete Modal
    deleteModal: $('#deleteModal'),
    deleteId: $('#deleteId'),
    confirmDeleteBtn: $('#confirmDeleteBtn'),
    cancelDeleteBtn: $('#cancelDeleteBtn'),
    deleteModalClose: $('#deleteModalClose'),

    // Toast
    toastContainer: $('#toastContainer'),
};

// ─── STATE ──────────────────────────────────────
let currentPhotoData = null;
let currentCardTheme = 'neon';
let qrInstance = null;

// ─── INITIALIZATION ─────────────────────────────
document.addEventListener('DOMContentLoaded', init);

function init() {
    setupThemeToggle();
    setupNavigation();
    setupPhotoUpload();
    setupLivePreview();
    setupThemeSelector();
    setupButtons();
    setupEditModal();
    setupDeleteModal();
    loadSavedTheme();
    addInputFocusEffects();
}

// ─── DARK / LIGHT MODE TOGGLE ───────────────────
function setupThemeToggle() {
    DOM.themeToggle.addEventListener('click', () => {
        const html = document.documentElement;
        const isDark = html.getAttribute('data-theme') === 'dark';
        const newTheme = isDark ? 'light' : 'dark';
        html.setAttribute('data-theme', newTheme);
        DOM.themeToggle.querySelector('i').className = isDark ? 'fas fa-sun' : 'fas fa-moon';
        localStorage.setItem('sc-theme', newTheme);
    });
}

function loadSavedTheme() {
    const saved = localStorage.getItem('sc-theme');
    if (saved) {
        document.documentElement.setAttribute('data-theme', saved);
        DOM.themeToggle.querySelector('i').className = saved === 'dark' ? 'fas fa-moon' : 'fas fa-sun';
    }
}

// ─── INPUT FOCUS SPARKLE EFFECTS ────────────────
function addInputFocusEffects() {
    $$('.form-input').forEach(input => {
        input.addEventListener('focus', () => {
            const wrapper = input.closest('.input-wrapper');
            if (!wrapper) return;
            wrapper.classList.add('focused');
        });
        input.addEventListener('blur', () => {
            const wrapper = input.closest('.input-wrapper');
            if (!wrapper) return;
            wrapper.classList.remove('focused');
        });
    });
}

// ─── NAVIGATION (SECTION SWITCHING) ─────────────
function setupNavigation() {
    DOM.navLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const section = link.getAttribute('data-section');
            switchSection(section);
        });
    });
}

function switchSection(section) {
    DOM.navLinks.forEach(l => l.classList.remove('active'));
    $(`.nav-link[data-section="${section}"]`).classList.add('active');

    if (section === 'generator') {
        DOM.generatorSection.style.display = '';
        DOM.savedSection.style.display = 'none';
    } else {
        DOM.generatorSection.style.display = 'none';
        DOM.savedSection.style.display = '';
        loadSavedProfiles();
    }
}

// ─── PHOTO UPLOAD ───────────────────────────────
function setupPhotoUpload() {
    DOM.photoUpload.addEventListener('click', () => DOM.photoInput.click());

    DOM.photoInput.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (!file) return;

        if (!file.type.startsWith('image/')) {
            showToast('Please select an image file.', 'error');
            return;
        }

        const reader = new FileReader();
        reader.onload = (ev) => {
            currentPhotoData = ev.target.result;
            DOM.photoPreview.src = currentPhotoData;
            DOM.photoPreview.style.display = 'block';
            DOM.photoPlaceholder.style.display = 'none';
            updateCardAvatar();
        };
        reader.readAsDataURL(file);
    });
}

function updateCardAvatar() {
    if (currentPhotoData) {
        DOM.cardAvatar.innerHTML = `<img src="${currentPhotoData}" alt="Profile Photo">`;
    } else {
        DOM.cardAvatar.innerHTML = '<i class="fas fa-user-graduate"></i>';
    }
}

// ─── LIVE PREVIEW ───────────────────────────────
function setupLivePreview() {
    const inputs = [DOM.nameInput, DOM.courseInput, DOM.collegeInput, DOM.skillsInput, DOM.contactInput];
    inputs.forEach(input => {
        input.addEventListener('input', updateLivePreview);
    });
}

function updateLivePreview() {
    const name = DOM.nameInput.value.trim();
    const course = DOM.courseInput.value.trim();
    const college = DOM.collegeInput.value.trim();
    const skills = DOM.skillsInput.value.trim();
    const contact = DOM.contactInput.value.trim();

    // Update card fields with typing animation effect
    animateTextUpdate(DOM.cardName, name || 'Your Name');

    DOM.cardCourse.querySelector('span').textContent = course || 'Course / Degree';
    DOM.cardCollege.querySelector('span').textContent = college || 'College / University';
    DOM.cardContact.querySelector('span').textContent = contact || 'contact@example.com';

    updateSkillsDisplay(skills);

    // Download button enable/disable
    DOM.downloadBtn.disabled = !name;

    // QR code
    updateQR(contact || name);
}

function animateTextUpdate(el, text) {
    if (el.textContent !== text) {
        el.style.transform = 'scale(0.95)';
        el.style.opacity = '0.7';
        setTimeout(() => {
            el.textContent = text;
            el.style.transform = 'scale(1)';
            el.style.opacity = '1';
        }, 80);
    }
}

function updateSkillsDisplay(skillsStr) {
    const skillsArr = skillsStr
        .split(',')
        .map(s => s.trim())
        .filter(s => s.length > 0);

    // Input preview chips
    DOM.skillsPreview.innerHTML = skillsArr
        .map((s, i) => `<span class="skill-tag-input" style="animation-delay:${i * 50}ms">${escapeHtml(s)}</span>`)
        .join('');

    // Card chips
    if (skillsArr.length === 0) {
        DOM.cardSkills.innerHTML = '<span class="skill-chip placeholder-chip">Your skills appear here</span>';
    } else {
        DOM.cardSkills.innerHTML = skillsArr
            .map(s => `<span class="skill-chip">${escapeHtml(s)}</span>`)
            .join('');
    }
}

// ─── QR CODE ────────────────────────────────────
function updateQR(data) {
    if (!data || data.length < 2) {
        DOM.cardQr.innerHTML = '';
        qrInstance = null;
        return;
    }

    DOM.cardQr.innerHTML = '';
    try {
        qrInstance = new QRCode(DOM.cardQr, {
            text: data,
            width: 80,
            height: 80,
            colorDark: '#8b5cf6',
            colorLight: 'transparent',
            correctLevel: QRCode.CorrectLevel.M,
        });
    } catch (err) {
        // QR lib not loaded — silently ignore
    }
}

// ─── CARD THEME SELECTOR ────────────────────────
function setupThemeSelector() {
    DOM.themeSelector.querySelectorAll('.theme-option').forEach(btn => {
        btn.addEventListener('click', () => {
            DOM.themeSelector.querySelectorAll('.theme-option').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            currentCardTheme = btn.getAttribute('data-theme');

            // Animate the theme change
            DOM.card.style.transform = 'scale(0.96)';
            DOM.card.style.opacity = '0.8';

            setTimeout(() => {
                DOM.card.setAttribute('data-card-theme', currentCardTheme);
                DOM.card.style.transform = 'scale(1)';
                DOM.card.style.opacity = '1';
            }, 150);
        });
    });
}

// ─── BUTTONS ────────────────────────────────────
function setupButtons() {
    DOM.downloadBtn.addEventListener('click', downloadCard);
    DOM.saveBtn.addEventListener('click', saveProfile);
    DOM.resetBtn.addEventListener('click', resetForm);
}

// ─── DOWNLOAD CARD AS PNG ───────────────────────
async function downloadCard() {
    const btn = DOM.downloadBtn;
    const origHTML = btn.innerHTML;
    btn.innerHTML = '<span class="spinner"></span> <span>Generating…</span>';
    btn.disabled = true;

    try {
        // Clone the card into a flat container (avoids 3D transform issues)
        const clone = DOM.card.cloneNode(true);

        // Create an off-screen container with fixed dimensions
        const offscreen = document.createElement('div');
        offscreen.style.cssText = `
            position: fixed;
            left: -9999px;
            top: 0;
            z-index: -1;
            width: ${DOM.card.offsetWidth}px;
            background: #0c0c24;
            border-radius: 24px;
            padding: 0;
            transform: none !important;
            perspective: none !important;
        `;

        // Strip all transforms, backdrop-filter, perspective from clone & children
        const stripCSS = (el) => {
            el.style.transform = 'none';
            el.style.perspective = 'none';
            el.style.webkitBackdropFilter = 'none';
            el.style.backdropFilter = 'none';
            el.style.animation = 'none';
            el.style.transition = 'none';
            for (const child of el.children) {
                stripCSS(child);
            }
        };
        stripCSS(clone);

        // Give the card a solid background for clean capture
        clone.style.background = 'linear-gradient(160deg, #1a103680, #0f172a)';
        clone.style.border = '1px solid rgba(139, 92, 246, 0.15)';
        clone.style.borderRadius = '24px';
        clone.style.overflow = 'hidden';

        offscreen.appendChild(clone);
        document.body.appendChild(offscreen);

        // Wait a frame for layout to settle
        await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));

        const canvas = await html2canvas(clone, {
            backgroundColor: null,
            scale: 3,
            useCORS: true,
            logging: false,
            allowTaint: true,
        });

        // Clean up
        document.body.removeChild(offscreen);

        const link = document.createElement('a');
        link.download = `${DOM.nameInput.value.trim() || 'profile'}-card.png`;
        link.href = canvas.toDataURL('image/png');
        link.click();
        showToast('Card downloaded successfully! ✨', 'success');
    } catch (err) {
        console.error('Download error:', err);
        // Fallback: try simpler capture directly on the card
        try {
            const canvas = await html2canvas(DOM.card, {
                backgroundColor: '#0c0c24',
                scale: 2,
                useCORS: true,
                logging: false,
                allowTaint: true,
                ignoreElements: (el) => {
                    return el.classList && (
                        el.classList.contains('card-shimmer') ||
                        el.classList.contains('card-floating-particles') ||
                        el.classList.contains('card-light-effect')
                    );
                }
            });
            const link = document.createElement('a');
            link.download = `${DOM.nameInput.value.trim() || 'profile'}-card.png`;
            link.href = canvas.toDataURL('image/png');
            link.click();
            showToast('Card downloaded! (simplified mode) ✨', 'success');
        } catch (err2) {
            console.error('Fallback download error:', err2);
            showToast('Download failed. Try right-clicking the card → Save image.', 'error');
        }
    } finally {
        btn.innerHTML = origHTML;
        btn.disabled = !DOM.nameInput.value.trim();
    }
}

// ─── SAVE PROFILE (API) ────────────────────────
async function saveProfile() {
    const name = DOM.nameInput.value.trim();
    const course = DOM.courseInput.value.trim();
    const college = DOM.collegeInput.value.trim();
    const skills = DOM.skillsInput.value.trim();
    const contact = DOM.contactInput.value.trim();

    if (!name) {
        showToast('Please enter at least a name.', 'error');
        DOM.nameInput.focus();
        return;
    }

    const btn = DOM.saveBtn;
    const origHTML = btn.innerHTML;
    btn.innerHTML = '<span class="spinner"></span> <span>Saving…</span>';
    btn.disabled = true;

    const payload = {
        name,
        course,
        college,
        skills,
        contact,
        imagePath: currentPhotoData || ''
    };

    try {
        const res = await fetch(API_BASE, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload),
        });

        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        showToast('Profile saved to cloud! ☁️', 'success');
    } catch (err) {
        showToast('Could not save. Is the backend running on port 8080?', 'error');
        console.error(err);
    } finally {
        btn.innerHTML = origHTML;
        btn.disabled = false;
    }
}

// ─── LOAD SAVED PROFILES ───────────────────────
async function loadSavedProfiles() {
    DOM.savedGrid.innerHTML = `
        <div style="text-align:center;color:var(--text-secondary);grid-column:1/-1;padding:3rem;">
            <span class="spinner"></span> Loading profiles…
        </div>`;

    try {
        const res = await fetch(API_BASE);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const students = await res.json();
        renderSavedProfiles(students);
    } catch (err) {
        DOM.savedGrid.innerHTML = '';
        DOM.emptyState.style.display = '';
        DOM.emptyState.querySelector('h3').textContent = 'Connection Error';
        DOM.emptyState.querySelector('p').textContent = 'Could not connect to backend. Make sure Spring Boot is running on port 8080.';
        DOM.profileCount.textContent = '0';
    }
}

function renderSavedProfiles(students) {
    DOM.profileCount.textContent = students.length;

    if (students.length === 0) {
        DOM.savedGrid.innerHTML = '';
        DOM.emptyState.style.display = '';
        DOM.emptyState.querySelector('h3').textContent = 'No Profiles Yet';
        DOM.emptyState.querySelector('p').textContent = 'Save your first profile card to see it here!';
        return;
    }

    DOM.emptyState.style.display = 'none';

    DOM.savedGrid.innerHTML = students.map((s, idx) => {
        const skillsArr = (s.skills || '').split(',').map(sk => sk.trim()).filter(sk => sk);
        const avatarHTML = s.imagePath
            ? `<img src="${escapeHtml(s.imagePath)}" alt="${escapeHtml(s.name)}">`
            : '<i class="fas fa-user-graduate"></i>';

        return `
        <div class="saved-card-wrapper fade-in" data-id="${s.id}" style="animation-delay:${idx * 80}ms">
            <div class="saved-card-actions">
                <button class="btn-icon edit-btn" title="Edit" onclick="openEditModal(${s.id})"><i class="fas fa-pen"></i></button>
                <button class="btn-icon download-btn" title="Download" onclick="downloadSavedCard(this)"><i class="fas fa-download"></i></button>
                <button class="btn-icon delete-btn" title="Delete" onclick="openDeleteModal(${s.id})"><i class="fas fa-trash"></i></button>
            </div>
            <div class="profile-card" data-card-theme="neon">
                <div class="card-shimmer"></div>
                <div class="card-header">
                    <div class="card-avatar-ring">
                        <div class="card-avatar-glow"></div>
                        <div class="card-avatar">${avatarHTML}</div>
                    </div>
                </div>
                <div class="card-body">
                    <h3 class="card-name">${escapeHtml(s.name)}</h3>
                    <p class="card-course"><i class="fas fa-graduation-cap"></i> <span>${escapeHtml(s.course || '—')}</span></p>
                    <p class="card-college"><i class="fas fa-university"></i> <span>${escapeHtml(s.college || '—')}</span></p>
                    <div class="card-divider"><div class="divider-glow"></div></div>
                    <div class="card-skills">
                        ${skillsArr.length > 0
                ? skillsArr.map(sk => `<span class="skill-chip">${escapeHtml(sk)}</span>`).join('')
                : '<span class="skill-chip placeholder-chip">No skills listed</span>'
            }
                    </div>
                    <div class="card-divider"><div class="divider-glow"></div></div>
                    <p class="card-contact"><i class="fas fa-envelope"></i> <span>${escapeHtml(s.contact || '—')}</span></p>
                </div>
                <div class="card-footer">
                    <span class="card-watermark"><i class="fas fa-bolt"></i> StudentCard Generator</span>
                </div>
            </div>
        </div>`;
    }).join('');
}

// ─── DOWNLOAD SAVED CARD ────────────────────────
async function downloadSavedCard(btnEl) {
    const wrapper = btnEl.closest('.saved-card-wrapper');
    const card = wrapper.querySelector('.profile-card');
    const nameEl = card.querySelector('.card-name');

    try {
        const canvas = await html2canvas(card, {
            backgroundColor: null,
            scale: 3,
            useCORS: true,
            logging: false,
        });
        const link = document.createElement('a');
        link.download = `${nameEl.textContent || 'profile'}-card.png`;
        link.href = canvas.toDataURL('image/png');
        link.click();
        showToast('Card downloaded! ✨', 'success');
    } catch (err) {
        showToast('Download failed.', 'error');
    }
}

// ─── EDIT MODAL ─────────────────────────────────
function setupEditModal() {
    DOM.modalClose.addEventListener('click', closeEditModal);
    DOM.editCancelBtn.addEventListener('click', closeEditModal);
    DOM.editSaveBtn.addEventListener('click', submitEdit);
    DOM.editModal.addEventListener('click', (e) => {
        if (e.target === DOM.editModal) closeEditModal();
    });
}

async function openEditModal(id) {
    try {
        const res = await fetch(`${API_BASE}/${id}`);
        if (!res.ok) throw new Error();
        const s = await res.json();

        DOM.editId.value = s.id;
        DOM.editName.value = s.name || '';
        DOM.editCourse.value = s.course || '';
        DOM.editCollege.value = s.college || '';
        DOM.editSkills.value = s.skills || '';
        DOM.editContact.value = s.contact || '';

        DOM.editModal.style.display = '';
    } catch (err) {
        showToast('Could not load profile data.', 'error');
    }
}

function closeEditModal() {
    DOM.editModal.style.display = 'none';
}

async function submitEdit() {
    const id = DOM.editId.value;
    const payload = {
        name: DOM.editName.value.trim(),
        course: DOM.editCourse.value.trim(),
        college: DOM.editCollege.value.trim(),
        skills: DOM.editSkills.value.trim(),
        contact: DOM.editContact.value.trim(),
    };

    if (!payload.name) {
        showToast('Name is required.', 'error');
        return;
    }

    DOM.editSaveBtn.innerHTML = '<span class="spinner"></span> Updating…';
    DOM.editSaveBtn.disabled = true;

    try {
        const res = await fetch(`${API_BASE}/${id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload),
        });
        if (!res.ok) throw new Error();
        showToast('Profile updated! ✅', 'success');
        closeEditModal();
        loadSavedProfiles();
    } catch (err) {
        showToast('Update failed.', 'error');
    } finally {
        DOM.editSaveBtn.innerHTML = '<i class="fas fa-save"></i> Update';
        DOM.editSaveBtn.disabled = false;
    }
}

// ─── DELETE MODAL ───────────────────────────────
function setupDeleteModal() {
    DOM.deleteModalClose.addEventListener('click', closeDeleteModal);
    DOM.cancelDeleteBtn.addEventListener('click', closeDeleteModal);
    DOM.confirmDeleteBtn.addEventListener('click', confirmDelete);
    DOM.deleteModal.addEventListener('click', (e) => {
        if (e.target === DOM.deleteModal) closeDeleteModal();
    });
}

function openDeleteModal(id) {
    DOM.deleteId.value = id;
    DOM.deleteModal.style.display = '';
}

function closeDeleteModal() {
    DOM.deleteModal.style.display = 'none';
}

async function confirmDelete() {
    const id = DOM.deleteId.value;
    DOM.confirmDeleteBtn.innerHTML = '<span class="spinner"></span> Deleting…';
    DOM.confirmDeleteBtn.disabled = true;

    try {
        const res = await fetch(`${API_BASE}/${id}`, { method: 'DELETE' });
        if (!res.ok) throw new Error();
        showToast('Profile deleted.', 'success');
        closeDeleteModal();
        loadSavedProfiles();
    } catch (err) {
        showToast('Delete failed.', 'error');
    } finally {
        DOM.confirmDeleteBtn.innerHTML = '<i class="fas fa-trash"></i> Delete';
        DOM.confirmDeleteBtn.disabled = false;
    }
}

// ─── RESET FORM ─────────────────────────────────
function resetForm() {
    DOM.form.reset();
    currentPhotoData = null;
    DOM.photoPreview.style.display = 'none';
    DOM.photoPlaceholder.style.display = '';
    DOM.skillsPreview.innerHTML = '';
    updateLivePreview();
    updateCardAvatar();
    showToast('Form reset. 🔄', 'info');
}

// ─── REFRESH BUTTON ─────────────────────────────
DOM.refreshSaved.addEventListener('click', () => {
    const icon = DOM.refreshSaved.querySelector('i');
    icon.classList.add('fa-spin');
    loadSavedProfiles().finally(() => {
        setTimeout(() => icon.classList.remove('fa-spin'), 600);
    });
});

// ─── TOAST NOTIFICATION ─────────────────────────
function showToast(message, type = 'info') {
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    const icons = { success: 'fa-check-circle', error: 'fa-exclamation-circle', info: 'fa-info-circle' };
    toast.innerHTML = `<i class="fas ${icons[type] || icons.info}"></i> ${escapeHtml(message)}`;
    DOM.toastContainer.appendChild(toast);

    setTimeout(() => {
        toast.classList.add('toast-out');
        toast.addEventListener('animationend', () => toast.remove());
    }, 3500);
}

// ─── UTILITIES ──────────────────────────────────
function escapeHtml(str) {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
}

// Expose modal functions globally for inline onclick handlers
window.openEditModal = openEditModal;
window.openDeleteModal = openDeleteModal;
window.downloadSavedCard = downloadSavedCard;
