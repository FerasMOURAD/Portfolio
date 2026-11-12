/**
 * PORTFOLIO ADMIN LOGIC
 * CRUD complet vers l'API Express & SQLite
 */

const API_BASE_URL = 'http://localhost:5000/api';
const ADMIN_PASSWORD = 'admin2026';

let globalCompetences = [];
let globalProjects = [];
let globalExperiences = [];
let globalFormations = [];
let globalCertifications = [];

document.addEventListener('DOMContentLoaded', () => {
    checkAuth();
    initTabs();
    initForms();
});

// ============================================================
// 1. AUTHENTIFICATION SIMPLE
// ============================================================
function checkAuth() {
    const urlParams = new URLSearchParams(window.location.search);
    if (urlParams.get('auth') === ADMIN_PASSWORD) {
        sessionStorage.setItem('portfolio_admin_auth', 'true');
    }
    const isLogged = sessionStorage.getItem('portfolio_admin_auth') === 'true';
    const loginOverlay = document.getElementById('login-overlay');
    const adminApp = document.getElementById('admin-app');

    if (isLogged) {
        loginOverlay.style.display = 'none';
        adminApp.style.display = 'block';
        loadAdminData();
    } else {
        loginOverlay.style.display = 'flex';
        adminApp.style.display = 'none';
    }

    // Login Form Submit
    document.getElementById('login-form').addEventListener('submit', (e) => {
        e.preventDefault();
        const enteredPass = document.getElementById('admin-pass').value;
        if (enteredPass === ADMIN_PASSWORD) {
            sessionStorage.setItem('portfolio_admin_auth', 'true');
            loginOverlay.style.display = 'none';
            adminApp.style.display = 'block';
            showToast('✅ Bienvenue dans l\'espace administrateur !');
            loadAdminData();
        } else {
            alert('❌ Mot de passe incorrect (par défaut : admin2026)');
        }
    });

    // Logout
    document.getElementById('btn-logout').addEventListener('click', () => {
        sessionStorage.removeItem('portfolio_admin_auth');
        window.location.reload();
    });
}

// ============================================================
// 2. GESTION DES ONGLETS
// ============================================================
function initTabs() {
    const tabs = document.querySelectorAll('.admin-tab');
    tabs.forEach(tab => {
        tab.addEventListener('click', () => {
            tabs.forEach(t => t.classList.remove('active'));
            document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));

            tab.classList.add('active');
            const targetId = tab.getAttribute('data-tab');
            const targetContent = document.getElementById(targetId);
            if (targetContent) targetContent.classList.add('active');
        });
    });

    const initialTab = new URLSearchParams(window.location.search).get('tab') || (window.location.hash ? window.location.hash.substring(1) : null);
    if (initialTab) {
        const targetBtn = document.querySelector(`.admin-tab[data-tab="${initialTab}"]`);
        if (targetBtn) targetBtn.click();
    }
}

// ============================================================
// 3. CHARGEMENT DES DONNÉES DANS LE BACK-OFFICE
// ============================================================
async function loadAdminData() {
    await Promise.all([
        loadAdminProfil(),
        loadAdminCompetences(),
        loadAdminProjets(),
        loadAdminExperiences(),
        loadAdminFormations(),
        loadAdminCertifications()
    ]);
}

// A. Profil
async function loadAdminProfil() {
    try {
        const res = await fetch(`${API_BASE_URL}/profil`);
        const p = await res.json();
        document.getElementById('profil-nom').value = p.nom || '';
        document.getElementById('profil-prenom').value = p.prenom || '';
        document.getElementById('profil-objectif-input').value = p.objectif || '';
        document.getElementById('profil-pres-input').value = p.presentation || '';
        document.getElementById('profil-contact-input').value = p.contact || '';
        document.getElementById('profil-img-input').value = p.image || '';
    } catch (err) {
        showToast('Erreur chargement profil : ' + err.message, true);
    }
}

// ============================================================
// RÉORDONNANCEMENT DYNAMIQUE DES ÉLÉMENTS (TOUTES TABLES)
// ============================================================
async function moveItem(type, index, direction) {
    const listMap = {
        projets: { getList: () => globalProjects, idField: 'id_projet', render: renderProjectsTable },
        competences: { getList: () => globalCompetences, idField: 'id_competence', render: renderCompetencesTable },
        experiences: { getList: () => globalExperiences, idField: 'id_experience', render: renderExperiencesList },
        formations: { getList: () => globalFormations, idField: 'id_formation', render: renderFormationsList },
        certifications: { getList: () => globalCertifications, idField: 'id_certif', render: renderCertificationsList }
    };

    const target = listMap[type];
    if (!target) return;

    const list = target.getList();
    const newIndex = index + direction;
    if (newIndex < 0 || newIndex >= list.length) return;

    // Échanger les deux éléments
    const temp = list[index];
    list[index] = list[newIndex];
    list[newIndex] = temp;

    // Re-rendre immédiatement pour un feedback visuel instantané
    target.render();

    // Persister via l'API REST
    const ids = list.map(item => item[target.idField]);
    try {
        const res = await fetch(`${API_BASE_URL}/reorder/${type}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ ids })
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        showToast('✅ Ordre mis à jour avec succès !');
    } catch (err) {
        showToast('❌ Erreur lors du réordonnancement : ' + err.message, true);
    }
}

// B. Compétences
async function loadAdminCompetences() {
    try {
        const res = await fetch(`${API_BASE_URL}/competences`);
        globalCompetences = await res.json();
        renderCompetencesTable();

        // Remplir les cases à cocher du formulaire projet
        const checkboxContainer = document.getElementById('project-competences-checkboxes');
        if (checkboxContainer) {
            checkboxContainer.innerHTML = globalCompetences.map(c => `
                <label class="checkbox-label">
                    <input type="checkbox" name="proj_competence" value="${c.id_competence}">
                    <span><strong>C${c.id_competence} :</strong> ${escapeHtml(c.nom_competence)}</span>
                </label>
            `).join('');
        }
    } catch (err) {
        console.error(err);
    }
}

function renderCompetencesTable() {
    const tbody = document.getElementById('admin-competences-table-body');
    if (!tbody) return;
    if (globalCompetences.length === 0) {
        tbody.innerHTML = '<tr><td colspan="7" class="text-center">Aucune compétence enregistrée.</td></tr>';
        return;
    }
    tbody.innerHTML = globalCompetences.map((c, idx) => `
        <tr>
            <td>
                <div class="order-controls">
                    <button type="button" class="btn-order" onclick="moveItem('competences', ${idx}, -1)" ${idx === 0 ? 'disabled' : ''} title="Monter">▲</button>
                    <button type="button" class="btn-order" onclick="moveItem('competences', ${idx}, 1)" ${idx === globalCompetences.length - 1 ? 'disabled' : ''} title="Descendre">▼</button>
                </div>
            </td>
            <td><strong>C${c.id_competence}</strong></td>
            <td>${escapeHtml(c.nom_competence)}</td>
            <td>${escapeHtml(c.obtenue_ou || '')}</td>
            <td>${escapeHtml(c.quand || '')}</td>
            <td>${c.projets_qui_illustrent ? c.projets_qui_illustrent.length : 0} projet(s)</td>
            <td class="table-actions">
                <button class="btn btn-sm btn-edit" onclick="editCompetence(${c.id_competence})">Modifier</button>
                <button class="btn btn-sm btn-danger" onclick="deleteCompetence(${c.id_competence})">Supprimer</button>
            </td>
        </tr>
    `).join('');
}

// C. Projets
async function loadAdminProjets() {
    try {
        const res = await fetch(`${API_BASE_URL}/projets`);
        globalProjects = await res.json();
        renderProjectsTable();
    } catch (err) {
        console.error(err);
    }
}

function renderProjectsTable() {
    const tbody = document.getElementById('admin-projects-table-body');
    if (!tbody) return;
    if (globalProjects.length === 0) {
        tbody.innerHTML = '<tr><td colspan="7" class="text-center">Aucun projet enregistré.</td></tr>';
        return;
    }
    tbody.innerHTML = globalProjects.map((p, idx) => `
        <tr>
            <td>
                <div class="order-controls">
                    <button type="button" class="btn-order" onclick="moveItem('projets', ${idx}, -1)" ${idx === 0 ? 'disabled' : ''} title="Monter">▲</button>
                    <button type="button" class="btn-order" onclick="moveItem('projets', ${idx}, 1)" ${idx === globalProjects.length - 1 ? 'disabled' : ''} title="Descendre">▼</button>
                </div>
            </td>
            <td><strong>#${p.id_projet}</strong></td>
            <td><strong>${escapeHtml(p.nom_projet)}</strong></td>
            <td>${escapeHtml(p.quand || p.Date || '')}</td>
            <td><small>${escapeHtml(p.outils_utilises || '')}</small></td>
            <td>
                ${p.competences ? p.competences.map(c => `<span class="badge" style="margin:2px;">C${c.id_competence}</span>`).join('') : '-'}
            </td>
            <td class="table-actions">
                <button class="btn btn-sm btn-edit" onclick="editProject(${p.id_projet})">Modifier</button>
                <button class="btn btn-sm btn-danger" onclick="deleteProject(${p.id_projet})">Supprimer</button>
            </td>
        </tr>
    `).join('');
}

// D. Expériences
async function loadAdminExperiences() {
    try {
        const res = await fetch(`${API_BASE_URL}/experiences`);
        globalExperiences = await res.json();
        renderExperiencesList();
    } catch (err) {
        console.error(err);
    }
}

function renderExperiencesList() {
    const container = document.getElementById('admin-experiences-list');
    if (!container) return;
    if (globalExperiences.length === 0) {
        container.innerHTML = '<p class="text-muted">Aucune expérience enregistrée.</p>';
        return;
    }
    container.innerHTML = globalExperiences.map((e, idx) => `
        <div style="display:flex; justify-content:space-between; align-items:center; background:rgba(255,255,255,0.03); border:1px solid var(--border-color); padding:0.8rem 1.2rem; border-radius:8px; margin-bottom:0.6rem; gap:1rem;">
            <div style="display:flex; align-items:center; gap:0.9rem;">
                <div class="order-controls">
                    <button type="button" class="btn-order" onclick="moveItem('experiences', ${idx}, -1)" ${idx === 0 ? 'disabled' : ''} title="Monter">▲</button>
                    <button type="button" class="btn-order" onclick="moveItem('experiences', ${idx}, 1)" ${idx === globalExperiences.length - 1 ? 'disabled' : ''} title="Descendre">▼</button>
                </div>
                <div>
                    <strong>${escapeHtml(e.role)}</strong> chez <em>${escapeHtml(e.nom_entreprise)}</em> (${escapeHtml(e.quand || e.duree || '')})
                    <p style="font-size:0.85rem; color:var(--text-secondary); margin:0;">${escapeHtml(e.responsabilites || '')}</p>
                </div>
            </div>
            <div style="display:flex; gap:0.4rem;">
                <button class="btn btn-sm btn-edit" onclick="editExperience(${e.id_experience})">Modifier</button>
                <button class="btn btn-sm btn-danger" onclick="deleteExperience(${e.id_experience})">Supprimer</button>
            </div>
        </div>
    `).join('');
}

// E. Formations
async function loadAdminFormations() {
    try {
        const res = await fetch(`${API_BASE_URL}/formations`);
        globalFormations = await res.json();
        renderFormationsList();
    } catch (err) {
        console.error(err);
    }
}

function renderFormationsList() {
    const container = document.getElementById('admin-formations-list');
    if (!container) return;
    if (globalFormations.length === 0) {
        container.innerHTML = '<p class="text-muted">Aucune formation enregistrée.</p>';
        return;
    }
    container.innerHTML = globalFormations.map((f, idx) => `
        <div style="display:flex; justify-content:space-between; align-items:center; background:rgba(255,255,255,0.03); border:1px solid var(--border-color); padding:0.7rem 1rem; border-radius:8px; margin-bottom:0.5rem; font-size:0.9rem; gap:0.8rem;">
            <div style="display:flex; align-items:center; gap:0.8rem;">
                <div class="order-controls">
                    <button type="button" class="btn-order" onclick="moveItem('formations', ${idx}, -1)" ${idx === 0 ? 'disabled' : ''} title="Monter">▲</button>
                    <button type="button" class="btn-order" onclick="moveItem('formations', ${idx}, 1)" ${idx === globalFormations.length - 1 ? 'disabled' : ''} title="Descendre">▼</button>
                </div>
                <div>
                    <strong>${escapeHtml(f.nom_formation)}</strong>${f.annee_graduation ? ` (${escapeHtml(f.annee_graduation)})` : ''}
                    <div style="color:var(--text-muted); font-size:0.8rem;">${escapeHtml(f.ou || '')}</div>
                </div>
            </div>
            <div style="display:flex; gap:0.4rem;">
                <button class="btn btn-sm btn-edit" onclick="editFormation(${f.id_formation})" style="padding:0.25rem 0.6rem; font-size:0.8rem;">Modifier</button>
                <button class="btn btn-sm btn-danger" onclick="deleteFormation(${f.id_formation})" style="padding:0.25rem 0.6rem; font-size:0.8rem;">✕</button>
            </div>
        </div>
    `).join('');
}

// F. Certifications
async function loadAdminCertifications() {
    try {
        const res = await fetch(`${API_BASE_URL}/certifications`);
        globalCertifications = await res.json();
        renderCertificationsList();
    } catch (err) {
        console.error(err);
    }
}

function renderCertificationsList() {
    const container = document.getElementById('admin-certifications-list');
    if (!container) return;
    if (globalCertifications.length === 0) {
        container.innerHTML = '<p class="text-muted">Aucune certification enregistrée.</p>';
        return;
    }
    container.innerHTML = globalCertifications.map((c, idx) => `
        <div style="display:flex; justify-content:space-between; align-items:center; background:rgba(255,255,255,0.03); border:1px solid var(--border-color); padding:0.7rem 1rem; border-radius:8px; margin-bottom:0.5rem; font-size:0.9rem; gap:0.8rem;">
            <div style="display:flex; align-items:center; gap:0.8rem;">
                <div class="order-controls">
                    <button type="button" class="btn-order" onclick="moveItem('certifications', ${idx}, -1)" ${idx === 0 ? 'disabled' : ''} title="Monter">▲</button>
                    <button type="button" class="btn-order" onclick="moveItem('certifications', ${idx}, 1)" ${idx === globalCertifications.length - 1 ? 'disabled' : ''} title="Descendre">▼</button>
                </div>
                <div>
                    <strong>${escapeHtml(c.nom_certif)}</strong> - <span class="badge">${escapeHtml(c.quand || '')}</span>
                    <div style="color:var(--text-secondary); font-size:0.8rem;">${escapeHtml(c.description || '')}</div>
                </div>
            </div>
            <div style="display:flex; gap:0.4rem;">
                <button class="btn btn-sm btn-edit" onclick="editCertification(${c.id_certif})" style="padding:0.25rem 0.6rem; font-size:0.8rem;">Modifier</button>
                <button class="btn btn-sm btn-danger" onclick="deleteCertification(${c.id_certif})" style="padding:0.25rem 0.6rem; font-size:0.8rem;">✕</button>
            </div>
        </div>
    `).join('');
}

// ============================================================
// 4. GESTION DES FORMULAIRES (AJOUT & MODIFICATION)
// ============================================================
function initForms() {
    // 1. Profil Submit (PUT)
    document.getElementById('form-profil').addEventListener('submit', async (e) => {
        e.preventDefault();
        const payload = {
            nom: document.getElementById('profil-nom').value,
            prenom: document.getElementById('profil-prenom').value,
            objectif: document.getElementById('profil-objectif-input').value,
            presentation: document.getElementById('profil-pres-input').value,
            contact: document.getElementById('profil-contact-input').value,
            image: document.getElementById('profil-img-input').value
        };

        try {
            const res = await fetch(`${API_BASE_URL}/profil`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });
            if (!res.ok) throw new Error('Erreur HTTP ' + res.status);
            showToast('✅ Profil et Objectif sauvegardés dans la BDD SQLite !');
        } catch (err) {
            showToast('❌ Erreur : ' + err.message, true);
        }
    });

    // 2. Projet Submit (POST ou PUT)
    document.getElementById('form-projet').addEventListener('submit', async (e) => {
        e.preventDefault();
        const editId = document.getElementById('projet-id-hidden').value;

        // Récupérer les compétences cochées
        const checkedBoxes = document.querySelectorAll('input[name="proj_competence"]:checked');
        const compIds = Array.from(checkedBoxes).map(cb => parseInt(cb.value));

        const payload = {
            nom_projet: document.getElementById('proj-nom').value,
            nom_projet_en: document.getElementById('proj-nom-en').value,
            Date: document.getElementById('proj-date').value,
            Duree: document.getElementById('proj-duree').value,
            duree_en: document.getElementById('proj-duree-en').value,
            Description: document.getElementById('proj-desc').value,
            description_en: document.getElementById('proj-desc-en').value,
            Outils_utilises: document.getElementById('proj-outils').value,
            Images_projet: document.getElementById('proj-image').value,
            competence_ids: compIds
        };

        const isEditing = Boolean(editId);
        const url = isEditing ? `${API_BASE_URL}/projets/${editId}` : `${API_BASE_URL}/projets`;
        const method = isEditing ? 'PUT' : 'POST';

        try {
            const res = await fetch(url, {
                method: method,
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });
            if (!res.ok) throw new Error('Erreur HTTP ' + res.status);

            showToast(isEditing ? '✅ Projet modifié dans SQLite !' : '✅ Projet ajouté avec succès !');
            resetProjectForm();
            loadAdminProjets();
            loadAdminCompetences();
        } catch (err) {
            showToast('❌ Erreur : ' + err.message, true);
        }
    });

    document.getElementById('btn-cancel-project-edit').addEventListener('click', resetProjectForm);

    // 3. Compétence Submit (POST ou PUT)
    document.getElementById('form-competence').addEventListener('submit', async (e) => {
        e.preventDefault();
        const editId = document.getElementById('comp-id-hidden').value;
        const payload = {
            nom_competence: document.getElementById('comp-nom').value,
            nom_competence_en: document.getElementById('comp-nom-en').value,
            obtenue_ou: document.getElementById('comp-ou').value,
            quand: document.getElementById('comp-quand').value
        };

        const isEditing = Boolean(editId);
        const url = isEditing ? `${API_BASE_URL}/competences/${editId}` : `${API_BASE_URL}/competences`;
        const method = isEditing ? 'PUT' : 'POST';

        try {
            const res = await fetch(url, {
                method: method,
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });
            if (!res.ok) throw new Error('Erreur HTTP ' + res.status);
            showToast(isEditing ? '✅ Compétence mise à jour !' : '✅ Compétence ajoutée à la BDD !');
            resetCompetenceForm();
            loadAdminCompetences();
            loadAdminProjets();
        } catch (err) {
            showToast('❌ Erreur : ' + err.message, true);
        }
    });

    const btnCancelComp = document.getElementById('btn-cancel-comp-edit');
    if (btnCancelComp) btnCancelComp.addEventListener('click', resetCompetenceForm);

    // 4. Expérience Submit (POST ou PUT)
    document.getElementById('form-experience').addEventListener('submit', async (e) => {
        e.preventDefault();
        const editId = document.getElementById('exp-id-hidden').value;
        const payload = {
            role: document.getElementById('exp-role').value,
            role_en: document.getElementById('exp-role-en').value,
            nom_entreprise: document.getElementById('exp-entreprise').value,
            nom_entreprise_en: document.getElementById('exp-entreprise-en').value,
            adresse: document.getElementById('exp-adresse').value,
            adresse_en: document.getElementById('exp-adresse-en').value,
            quand: document.getElementById('exp-duree').value,
            responsabilites: document.getElementById('exp-resp').value,
            responsabilites_en: document.getElementById('exp-resp-en').value
        };

        const isEditing = Boolean(editId);
        const url = isEditing ? `${API_BASE_URL}/experiences/${editId}` : `${API_BASE_URL}/experiences`;
        const method = isEditing ? 'PUT' : 'POST';

        try {
            const res = await fetch(url, {
                method: method,
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });
            if (!res.ok) throw new Error('Erreur HTTP ' + res.status);
            showToast(isEditing ? '✅ Expérience mise à jour !' : '✅ Expérience ajoutée à la BDD !');
            resetExperienceForm();
            loadAdminExperiences();
        } catch (err) {
            showToast('❌ Erreur : ' + err.message, true);
        }
    });

    const btnCancelExp = document.getElementById('btn-cancel-exp-edit');
    if (btnCancelExp) btnCancelExp.addEventListener('click', resetExperienceForm);

    // 5. Formation Submit (POST ou PUT)
    document.getElementById('form-formation').addEventListener('submit', async (e) => {
        e.preventDefault();
        const editId = document.getElementById('form-id-hidden').value;
        const payload = {
            nom_formation: document.getElementById('form-nom').value,
            nom_formation_en: document.getElementById('form-nom-en').value,
            ou: document.getElementById('form-ou').value,
            ou_en: document.getElementById('form-ou-en').value,
            annee_graduation: document.getElementById('form-annee').value
        };

        const isEditing = Boolean(editId);
        const url = isEditing ? `${API_BASE_URL}/formations/${editId}` : `${API_BASE_URL}/formations`;
        const method = isEditing ? 'PUT' : 'POST';

        try {
            const res = await fetch(url, {
                method: method,
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });
            if (!res.ok) throw new Error('Erreur');
            showToast(isEditing ? '✅ Formation mise à jour !' : '✅ Formation ajoutée !');
            resetFormationForm();
            loadAdminFormations();
        } catch (err) {
            showToast('❌ Erreur : ' + err.message, true);
        }
    });

    const btnCancelFormation = document.getElementById('btn-cancel-formation-edit');
    if (btnCancelFormation) btnCancelFormation.addEventListener('click', resetFormationForm);

    // 6. Certification Submit (POST ou PUT)
    document.getElementById('form-certification').addEventListener('submit', async (e) => {
        e.preventDefault();
        const editId = document.getElementById('cert-id-hidden').value;
        const payload = {
            nom_certif: document.getElementById('cert-nom').value,
            nom_certif_en: document.getElementById('cert-nom-en').value,
            quand: document.getElementById('cert-quand').value,
            description: document.getElementById('cert-desc').value,
            description_en: document.getElementById('cert-desc-en').value
        };

        const isEditing = Boolean(editId);
        const url = isEditing ? `${API_BASE_URL}/certifications/${editId}` : `${API_BASE_URL}/certifications`;
        const method = isEditing ? 'PUT' : 'POST';

        try {
            const res = await fetch(url, {
                method: method,
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });
            if (!res.ok) throw new Error('Erreur');
            showToast(isEditing ? '✅ Certification mise à jour !' : '✅ Certification ajoutée !');
            resetCertificationForm();
            loadAdminCertifications();
        } catch (err) {
            showToast('❌ Erreur : ' + err.message, true);
        }
    });

    const btnCancelCert = document.getElementById('btn-cancel-cert-edit');
    if (btnCancelCert) btnCancelCert.addEventListener('click', resetCertificationForm);
}

// ============================================================
// 5. ACTIONS DE MODIFICATION & SUPPRESSION (CRUD)
// ============================================================
window.editProject = function(id) {
    const p = globalProjects.find(item => item.id_projet === id);
    if (!p) return;

    document.getElementById('projet-id-hidden').value = p.id_projet;
    document.getElementById('proj-nom').value = p.nom_projet || '';
    document.getElementById('proj-nom-en').value = p.nom_projet_en || '';
    document.getElementById('proj-date').value = p.quand || p.Date || '';
    document.getElementById('proj-duree').value = p.duree || p.Duree || '';
    document.getElementById('proj-duree-en').value = p.duree_en || '';
    document.getElementById('proj-desc').value = p.description || p.Description || '';
    document.getElementById('proj-desc-en').value = p.description_en || '';
    document.getElementById('proj-outils').value = p.outils_utilises || '';
    document.getElementById('proj-image').value = p.images_projet || '';

    // Cocher les compétences correspondantes
    const linkedIds = p.competences ? p.competences.map(c => c.id_competence) : [];
    document.querySelectorAll('input[name="proj_competence"]').forEach(cb => {
        cb.checked = linkedIds.includes(parseInt(cb.value));
    });

    document.getElementById('project-form-title').textContent = `Modifier le projet : ${p.nom_projet}`;
    document.getElementById('btn-save-project').textContent = '💾 Mettre à jour ce projet';
    document.getElementById('btn-cancel-project-edit').style.display = 'inline-block';

    // Scroller vers le formulaire
    document.getElementById('form-projet').scrollIntoView({ behavior: 'smooth' });
};

function resetProjectForm() {
    document.getElementById('projet-id-hidden').value = '';
    document.getElementById('form-projet').reset();
    document.getElementById('proj-nom-en').value = '';
    document.getElementById('proj-duree-en').value = '';
    document.getElementById('proj-desc-en').value = '';
    document.getElementById('project-form-title').textContent = 'Ajouter un nouveau Projet';
    document.getElementById('btn-save-project').textContent = '➕ Ajouter ce projet à la BDD';
    document.getElementById('btn-cancel-project-edit').style.display = 'none';
}

// B. Compétences Edit & Reset
window.editCompetence = function(id) {
    const c = globalCompetences.find(item => item.id_competence === id);
    if (!c) return;

    document.getElementById('comp-id-hidden').value = c.id_competence;
    document.getElementById('comp-nom').value = c.nom_competence || '';
    document.getElementById('comp-nom-en').value = c.nom_competence_en || '';
    document.getElementById('comp-ou').value = c.obtenue_ou || '';
    document.getElementById('comp-quand').value = c.quand || '';

    document.getElementById('comp-form-title').textContent = `Modifier la compétence C${c.id_competence}`;
    document.getElementById('btn-save-comp').textContent = '💾 Mettre à jour la compétence';
    const btnCancel = document.getElementById('btn-cancel-comp-edit');
    if (btnCancel) btnCancel.style.display = 'inline-block';
    document.getElementById('form-competence').scrollIntoView({ behavior: 'smooth' });
};

function resetCompetenceForm() {
    document.getElementById('comp-id-hidden').value = '';
    document.getElementById('form-competence').reset();
    document.getElementById('comp-nom-en').value = '';
    document.getElementById('comp-form-title').textContent = 'Ajouter une Compétence';
    document.getElementById('btn-save-comp').textContent = '➕ Ajouter la compétence';
    const btnCancel = document.getElementById('btn-cancel-comp-edit');
    if (btnCancel) btnCancel.style.display = 'none';
}

// C. Expériences Edit & Reset
window.editExperience = function(id) {
    const e = globalExperiences.find(item => item.id_experience === id);
    if (!e) return;

    document.getElementById('exp-id-hidden').value = e.id_experience;
    document.getElementById('exp-role').value = e.role || '';
    document.getElementById('exp-role-en').value = e.role_en || '';
    document.getElementById('exp-entreprise').value = e.nom_entreprise || '';
    document.getElementById('exp-entreprise-en').value = e.nom_entreprise_en || '';
    document.getElementById('exp-adresse').value = e.adresse_entreprise || '';
    document.getElementById('exp-adresse-en').value = e.adresse_entreprise_en || '';
    document.getElementById('exp-duree').value = e.quand || e.duree || '';
    document.getElementById('exp-resp').value = e.responsabilites || '';
    document.getElementById('exp-resp-en').value = e.responsabilites_en || '';

    document.getElementById('exp-form-title').textContent = `Modifier l'expérience : ${e.role}`;
    document.getElementById('btn-save-exp').textContent = '💾 Mettre à jour l\'expérience';
    const btnCancel = document.getElementById('btn-cancel-exp-edit');
    if (btnCancel) btnCancel.style.display = 'inline-block';
    document.getElementById('form-experience').scrollIntoView({ behavior: 'smooth' });
};

function resetExperienceForm() {
    document.getElementById('exp-id-hidden').value = '';
    document.getElementById('form-experience').reset();
    document.getElementById('exp-role-en').value = '';
    document.getElementById('exp-entreprise-en').value = '';
    document.getElementById('exp-adresse-en').value = '';
    document.getElementById('exp-resp-en').value = '';
    document.getElementById('exp-form-title').textContent = 'Ajouter une Expérience Professionnelle';
    document.getElementById('btn-save-exp').textContent = '➕ Ajouter l\'expérience';
    const btnCancel = document.getElementById('btn-cancel-exp-edit');
    if (btnCancel) btnCancel.style.display = 'none';
}

// D. Formations Edit & Reset
window.editFormation = function(id) {
    const f = globalFormations.find(item => item.id_formation === id);
    if (!f) return;

    document.getElementById('form-id-hidden').value = f.id_formation;
    document.getElementById('form-nom').value = f.nom_formation || '';
    document.getElementById('form-nom-en').value = f.nom_formation_en || '';
    document.getElementById('form-ou').value = f.ou || '';
    document.getElementById('form-ou-en').value = f.ou_en || '';
    document.getElementById('form-annee').value = f.annee_graduation || '';

    document.getElementById('formation-form-title').textContent = 'Modifier Formation';
    document.getElementById('btn-save-formation').textContent = '💾 Mettre à jour';
    const btnCancel = document.getElementById('btn-cancel-formation-edit');
    if (btnCancel) btnCancel.style.display = 'inline-block';
    document.getElementById('form-formation').scrollIntoView({ behavior: 'smooth' });
};

function resetFormationForm() {
    document.getElementById('form-id-hidden').value = '';
    document.getElementById('form-formation').reset();
    document.getElementById('form-nom-en').value = '';
    document.getElementById('form-ou-en').value = '';
    document.getElementById('formation-form-title').textContent = '+ Ajouter une Formation';
    document.getElementById('btn-save-formation').textContent = 'Ajouter Formation';
    const btnCancel = document.getElementById('btn-cancel-formation-edit');
    if (btnCancel) btnCancel.style.display = 'none';
}

// E. Certifications Edit & Reset
window.editCertification = function(id) {
    const c = globalCertifications.find(item => item.id_certif === id);
    if (!c) return;

    document.getElementById('cert-id-hidden').value = c.id_certif;
    document.getElementById('cert-nom').value = c.nom_certif || '';
    document.getElementById('cert-nom-en').value = c.nom_certif_en || '';
    document.getElementById('cert-quand').value = c.quand || '';
    document.getElementById('cert-desc').value = c.description || '';
    document.getElementById('cert-desc-en').value = c.description_en || '';

    document.getElementById('cert-form-title').textContent = 'Modifier Certification';
    document.getElementById('btn-save-cert').textContent = '💾 Mettre à jour';
    const btnCancel = document.getElementById('btn-cancel-cert-edit');
    if (btnCancel) btnCancel.style.display = 'inline-block';
    document.getElementById('form-certification').scrollIntoView({ behavior: 'smooth' });
};

function resetCertificationForm() {
    document.getElementById('cert-id-hidden').value = '';
    document.getElementById('form-certification').reset();
    document.getElementById('cert-nom-en').value = '';
    document.getElementById('cert-desc-en').value = '';
    document.getElementById('cert-form-title').textContent = '+ Ajouter une Certification';
    document.getElementById('btn-save-cert').textContent = 'Ajouter Certification';
    const btnCancel = document.getElementById('btn-cancel-cert-edit');
    if (btnCancel) btnCancel.style.display = 'none';
}

// ============================================================
// 6. AUTO-TRADUCTION EN ANGLAIS (ENDPOINT /api/translate)
// ============================================================
async function callTranslateAPI(fields) {
    try {
        const res = await fetch(`${API_BASE_URL}/translate`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ fields, from: 'fr', to: 'en' })
        });
        if (!res.ok) throw new Error('Erreur HTTP ' + res.status);
        const data = await res.json();
        return data.fields || {};
    } catch (err) {
        console.error('Erreur traduction:', err);
        showToast('⚠️ Impossible de joindre le service de traduction : ' + err.message, true);
        return {};
    }
}

window.autoTranslateProject = async function() {
    const btn = document.getElementById('btn-trans-project');
    const nom = document.getElementById('proj-nom').value;
    const duree = document.getElementById('proj-duree').value;
    const desc = document.getElementById('proj-desc').value;

    if (!nom && !desc) {
        showToast('⚠️ Remplissez au moins le nom ou la description en français d\'abord', true);
        return;
    }

    btn.disabled = true;
    const originalText = btn.innerHTML;
    btn.innerHTML = '⏳ Traduction en cours...';

    const res = await callTranslateAPI({ nom, duree, desc });
    if (res.nom) document.getElementById('proj-nom-en').value = res.nom;
    if (res.duree) document.getElementById('proj-duree-en').value = res.duree;
    if (res.desc) document.getElementById('proj-desc-en').value = res.desc;

    btn.disabled = false;
    btn.innerHTML = originalText;
    showToast('✨ Traduction anglaise générée avec succès !');
};

window.autoTranslateCompetence = async function() {
    const btn = document.getElementById('btn-trans-comp');
    const nom = document.getElementById('comp-nom').value;
    if (!nom) {
        showToast('⚠️ Remplissez l\'intitulé de la compétence d\'abord', true);
        return;
    }
    btn.disabled = true;
    const originalText = btn.innerHTML;
    btn.innerHTML = '⏳ Traduction...';

    const res = await callTranslateAPI({ nom });
    if (res.nom) document.getElementById('comp-nom-en').value = res.nom;

    btn.disabled = false;
    btn.innerHTML = originalText;
    showToast('✨ Traduction anglaise générée !');
};

window.autoTranslateExperience = async function() {
    const btn = document.getElementById('btn-trans-exp');
    const role = document.getElementById('exp-role').value;
    const entreprise = document.getElementById('exp-entreprise').value;
    const adresse = document.getElementById('exp-adresse').value;
    const resp = document.getElementById('exp-resp').value;
    if (!role && !resp && !entreprise && !adresse) {
        showToast('⚠️ Remplissez les champs de l\'expérience d\'abord', true);
        return;
    }
    btn.disabled = true;
    const originalText = btn.innerHTML;
    btn.innerHTML = '⏳ Traduction en cours...';

    const res = await callTranslateAPI({ role, entreprise, adresse, resp });
    if (res.role) document.getElementById('exp-role-en').value = res.role;
    if (res.entreprise) document.getElementById('exp-entreprise-en').value = res.entreprise;
    if (res.adresse) document.getElementById('exp-adresse-en').value = res.adresse;
    if (res.resp) document.getElementById('exp-resp-en').value = res.resp;

    btn.disabled = false;
    btn.innerHTML = originalText;
    showToast('✨ Traduction anglaise générée !');
};

window.autoTranslateFormation = async function() {
    const btn = document.getElementById('btn-trans-form');
    const nom = document.getElementById('form-nom').value;
    const ou = document.getElementById('form-ou').value;
    if (!nom) {
        showToast('⚠️ Remplissez le nom du diplôme d\'abord', true);
        return;
    }
    btn.disabled = true;
    const originalText = btn.innerHTML;
    btn.innerHTML = '⏳...';

    const res = await callTranslateAPI({ nom, ou });
    if (res.nom) document.getElementById('form-nom-en').value = res.nom;
    if (res.ou) document.getElementById('form-ou-en').value = res.ou;

    btn.disabled = false;
    btn.innerHTML = originalText;
    showToast('✨ Traduction générée !');
};

window.autoTranslateCertification = async function() {
    const btn = document.getElementById('btn-trans-cert');
    const nom = document.getElementById('cert-nom').value;
    const desc = document.getElementById('cert-desc').value;
    if (!nom) {
        showToast('⚠️ Remplissez l\'intitulé de la certification d\'abord', true);
        return;
    }
    btn.disabled = true;
    const originalText = btn.innerHTML;
    btn.innerHTML = '⏳...';

    const res = await callTranslateAPI({ nom, desc });
    if (res.nom) document.getElementById('cert-nom-en').value = res.nom;
    if (res.desc) document.getElementById('cert-desc-en').value = res.desc;

    btn.disabled = false;
    btn.innerHTML = originalText;
    showToast('✨ Traduction générée !');
};

window.deleteProject = async function(id) {
    if (!confirm('Êtes-vous sûr de vouloir supprimer ce projet de la base de données ?')) return;

    try {
        const res = await fetch(`${API_BASE_URL}/projets/${id}`, { method: 'DELETE' });
        if (!res.ok) throw new Error('Erreur suppression');
        showToast('🗑️ Projet supprimé de la BDD !');
        loadAdminProjets();
        loadAdminCompetences();
    } catch (err) {
        showToast('❌ Erreur : ' + err.message, true);
    }
};

window.deleteCompetence = async function(id) {
    if (!confirm('Supprimer cette compétence ? Les liaisons avec les projets seront également retirées.')) return;

    try {
        const res = await fetch(`${API_BASE_URL}/competences/${id}`, { method: 'DELETE' });
        if (!res.ok) throw new Error('Erreur suppression');
        showToast('🗑️ Compétence supprimée de la BDD !');
        loadAdminCompetences();
        loadAdminProjets();
    } catch (err) {
        showToast('❌ Erreur : ' + err.message, true);
    }
};

window.deleteExperience = async function(id) {
    if (!confirm('Supprimer cette expérience ?')) return;

    try {
        const res = await fetch(`${API_BASE_URL}/experiences/${id}`, { method: 'DELETE' });
        if (!res.ok) throw new Error('Erreur suppression');
        showToast('🗑️ Expérience supprimée !');
        loadAdminExperiences();
    } catch (err) {
        showToast('❌ Erreur : ' + err.message, true);
    }
};

window.deleteFormation = async function(id) {
    if (!confirm('Supprimer cette formation ?')) return;

    try {
        const res = await fetch(`${API_BASE_URL}/formations/${id}`, { method: 'DELETE' });
        if (!res.ok) throw new Error('Erreur suppression');
        showToast('🗑️ Formation supprimée !');
        loadAdminFormations();
    } catch (err) {
        showToast('❌ Erreur : ' + err.message, true);
    }
};

window.deleteCertification = async function(id) {
    if (!confirm('Supprimer cette certification ?')) return;

    try {
        const res = await fetch(`${API_BASE_URL}/certifications/${id}`, { method: 'DELETE' });
        if (!res.ok) throw new Error('Erreur suppression');
        showToast('🗑️ Certification supprimée !');
        loadAdminCertifications();
    } catch (err) {
        showToast('❌ Erreur : ' + err.message, true);
    }
};

// Toast notification
function showToast(message, isError = false) {
    const toast = document.getElementById('toast');
    toast.textContent = message;
    toast.className = 'toast active' + (isError ? ' error' : '');
    setTimeout(() => {
        toast.className = 'toast';
    }, 3500);
}

function escapeHtml(str) {
    if (!str) return '';
    return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;');
}
