/**
 * PORTFOLIO APPLICATION - FRONTEND AVEC SUPPORT BILINGUE (FR / EN)
 * Feras MOURAD | BUT Sciences des Données
 * Consomme l'API REST Express & SQLite
 */

// Configuration de l'API Backend & Mode Statique (GitHub Pages)
const API_BASE_URL = 'http://localhost:5000/api';
let staticDataCache = null;

async function getStaticData() {
    if (staticDataCache) return staticDataCache;
    const res = await fetch('data.json?v=20261222', { cache: 'no-cache' });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    staticDataCache = await res.json();
    return staticDataCache;
}

async function fetchEndpoint(key) {
    const isLocal = ['localhost', '127.0.0.1'].includes(window.location.hostname);
    if (isLocal) {
        try {
            const ctrl = new AbortController();
            const timer = setTimeout(() => ctrl.abort(), 1200);
            const res = await fetch(`${API_BASE_URL}/${key}`, { signal: ctrl.signal });
            clearTimeout(timer);
            if (res.ok) return await res.json();
        } catch (_) {
            // Fallback sur data.json si le serveur local n'est pas lancé
        }
    }
    const data = await getStaticData();
    return data[key];
}

// Cache des données
let allProjects = [];
let allCompetences = [];
let allExperiences = [];
let allFormations = [];
let allCertifications = [];
let currentProfil = null;

// Langue courante : 'fr' ou 'en' (détection automatique navigateur + support ?lang=en/fr)
const urlParams = new URLSearchParams(window.location.search);
let currentLang = urlParams.get('lang') || localStorage.getItem('portfolio-lang') || (navigator.language && navigator.language.toLowerCase().startsWith('fr') ? 'fr' : 'en');

// Filtre interactif par compétence APC (null = tous les projets, ou C1..C4 via URL ?filter=C1 ou ?filter=1)
const filterParam = urlParams.get('filter');
let currentCompetenceFilter = filterParam ? parseInt(filterParam.replace(/\D/g, ''), 10) || null : null;

const competenceMeta = {
    1: { icon: '📊', short_fr: 'C1 • Business Intelligence', short_en: 'C1 • Business Intelligence' },
    2: { icon: '🤖', short_fr: 'C2 • Machine Learning & EDA', short_en: 'C2 • Machine Learning & EDA' },
    3: { icon: '🗄️', short_fr: 'C3 • Architecture BDD & SQL', short_en: 'C3 • Database Architecture & SQL' },
    4: { icon: '🎯', short_fr: 'C4 • Communication & Restitution', short_en: 'C4 • Scientific Communication' }
};

// ============================================================
// 1. DICTIONNAIRES DE TRADUCTION (FR / EN)
// ============================================================
const translations = {
    fr: {
        nav_about: "À propos",
        nav_projects: "Projets",
        nav_timeline: "Parcours",
        nav_contact: "Contact",
        btn_contact: "Me contacter",
        hero_status: "Disponible Mars 2027 • Data Science & Machine Learning",
        hero_subtitle: "Data Scientist & Data Analyst • <strong>Bachelor of Data Science</strong> - Université de Lille",
        obj_label: "Mon Objectif Professionnel",
        obj_text: "Devenir Machine Learning Engineer / Data Scientist en concevant, optimisant et déployant des architectures prédictives robustes de bout en bout, de l'ingénierie des données et la modélisation statistique avancée jusqu'à la mise en production de modèles d'IA scalables.",
        hero_cta_projects: "Explorer mes réalisations ↓",
        hero_cta_skills: "Mon parcours",
        card_role: "Sciences des Données & Machine Learning",
        pres_sub: "Démarche Universitaire & Professionnelle",
        pres_title: "Présentation du Portfolio",
        pres_intro: "Ce portfolio numérique retrace mon parcours d'apprentissage dans le cadre du BUT Sciences des Données. Il démontre l'acquisition progressive de compétences par la mise en pratique lors de réalisations concrètes (SAE et projets personnels).",
        pillar1_title: "Collecte & Traitement de Données",
        pillar1_desc: "Structuration de bases SQL, manipulation de données massives avec Python (Pandas/Polars) et R, nettoyage et validation de la qualité des données.",
        pillar2_title: "Modélisation Statistique & IA",
        pillar2_desc: "Mise en place d'algorithmes de Machine Learning (classification, régression, clustering), tests d'hypothèses et analyses prédictives fiables.",
        pillar3_title: "Restitution & Data Visualisation",
        pillar3_desc: "Conception de tableaux de bord décisionnels interactifs (Power BI), restitution d'analyses à des équipes techniques ou métiers.",
        projects_sub: "Réalisations & Travaux",
        projects_title: "Projets Techniques & Académiques",
        projects_intro: "Découvrez mes réalisations techniques. Cliquez sur un projet pour explorer l'étude de cas détaillée.",
        filter_all: "Tous les projets",
        card_tools_label: "Technologies :",
        card_comp_label: "Compétences :",
        card_view_details: "Explorer l'étude de cas",
        timeline_sub: "Trajectoire",
        timeline_title: "Formations, Expériences & Certifications",
        timeline_intro: "Mon parcours académique, mes expériences professionnelles en entreprise et mes certifications.",
        timeline_exp_title: "Expériences Professionnelles",
        timeline_edu_title: "Formations & Diplômes",
        timeline_cert_title: "Certifications Obtenues",
        contact_sub: "Me Contacter",
        contact_title: "Discutons de vos projets Data",
        contact_intro: "Toujours ouvert aux échanges techniques et aux opportunités professionnelles. Mes coordonnées sont à votre disposition ci-dessous.",
        contact_email_title: "Email Professionnel",
        contact_tel_title: "Téléphone",
        contact_li_title: "LinkedIn",
        contact_gh_title: "GitHub",
        footer_sub: "Portfolio Data Science • Université de Lille"
    },
    en: {
        nav_about: "About",
        nav_projects: "Projects",
        nav_timeline: "Experience",
        nav_contact: "Contact",
        btn_contact: "Get in touch",
        hero_status: "Available March 2027 • Data Science & Machine Learning",
        hero_greeting: "Hello, I am",
        hero_subtitle: "Data Scientist & Data Analyst • <strong>Bachelor of Data Science</strong> - University of Lille",
        obj_label: "My Professional Objective",
        obj_text: "Grow as a Machine Learning Engineer / Data Scientist by designing, optimizing, and deploying high-performance predictive architectures end-to-end, from advanced data engineering to scalable production AI pipelines.",
        hero_cta_projects: "Explore My Projects ↓",
        hero_cta_skills: "Career & Resume",
        card_role: "Data Science & Machine Learning",
        pres_sub: "Academic & Professional Journey",
        pres_title: "Portfolio Overview",
        pres_intro: "This digital portfolio documents my learning curve and achievements throughout the Bachelor of Data Science. It demonstrates progressive mastery of core competencies grounded in real project execution.",
        pillar1_title: "Data Engineering & Processing",
        pillar1_desc: "Relational database structuring (SQL), high-performance data wrangling in Python (Pandas) and R (tidyverse), data quality assurance.",
        pillar2_title: "Statistical Modeling & AI",
        pillar2_desc: "Supervised and unsupervised Machine Learning pipelines (SVM, Random Forest, XGBoost), hypothesis testing, predictive scoring.",
        pillar3_title: "Business Intelligence & Data Viz",
        pillar3_desc: "Interactive executive KPI dashboards (Power BI, DAX), translating technical analytics into actionable business decisions.",
        projects_sub: "Featured Work & Projects",
        projects_title: "Technical & Academic Projects",
        projects_intro: "Discover my technical projects. Click on any project to explore the full case study.",
        filter_all: "All Projects",
        card_tools_label: "Technologies:",
        card_comp_label: "Competencies:",
        card_view_details: "Explore Case Study",
        timeline_sub: "Trajectory",
        timeline_title: "Education, Professional Experience & Certifications",
        timeline_intro: "My academic degrees, research/work experiences, and industry certifications.",
        timeline_exp_title: "Professional Experience",
        timeline_edu_title: "Education & Degrees",
        timeline_cert_title: "Earned Certifications",
        contact_sub: "Get in Touch",
        contact_title: "Let's Discuss Data",
        contact_intro: "Always open to technical exchanges and professional opportunities. Feel free to reach out directly through the contacts below.",
        contact_email_title: "Professional Email",
        contact_tel_title: "Phone",
        contact_li_title: "LinkedIn",
        contact_gh_title: "GitHub",
        footer_sub: "Data Science Portfolio • University of Lille"
    }
};

// Traductions en anglais des données dynamiques (directement issues du CV)
const englishOverrides = {
    presentation: "Data Science student aspiring to be a Machine Learning Engineer, with a strong foundation in applied mathematics at the University of Lille. Passionate about machine learning algorithms and scalable data systems, I combine predictive modeling (Python, R, Scikit-learn, XGBoost), database architecture (SQL, ETL pipelines), and numerical software optimization. Bilingual in Arabic and French, and fluent in English (C1, TOEIC 920), I bridge mathematical rigor with robust production-grade engineering.",

    projects: {
        1: {
            nom_projet: "Road Traffic Crash Modeling & Spatial Analytics",
            duree: "Academic Capstone Project",
            description: "Reverse-engineered relational database schemas and cleaned real national crash microdata (data.gouv.fr) across multi-table sources. Conducted spatial autocorrelation tests, multivariate linear regression, and geospatial mapping in R to identify crash hotspots. Trained and tuned supervised ML classifiers (Random Forest, XGBoost) in Python (scikit-learn) to predict injury severity levels."
        },
        2: {
            nom_projet: "Predictive Modeling & Credit Scoring",
            duree: "In Progress • Coming Soon",
            description: "Personal project currently in active development: building an exploratory analytics and credit default scoring pipeline (LendingClub dataset) using Support Vector Machines (SVM), cross-validation, and ROC-AUC evaluation. Code and benchmarks coming soon."
        },
        3: {
            nom_projet: "Relational Database Architecture & SQL Querying",
            duree: "Academic Project",
            description: "Designed conceptual and logical data schemas with strict foreign key constraints and normalization standards across 10+ tables. Developed complex analytical SQL queries (multi-table joins, subqueries, window functions, and views) to enforce data integrity. Optimized query performance and implemented automated data validation checks to prevent transactional inconsistencies."
        },
        4: {
            nom_projet: "Business Intelligence & Interactive Power BI Dashboards",
            duree: "Personal Project",
            description: "Designed interactive executive dashboards in Power BI featuring automated Power Query (M) ETL workflows, DAX KPI modeling, hierarchical matrices with conditional formatting, treemaps, and multi-criteria dynamic slicers."
        },
        5: {
            nom_projet: "Polyglot NoSQL Migration — LinkIt (SQLite → MongoDB & Neo4j)",
            duree: "Academic Project • Data Science S5",
            date: "December 2026",
            description: "End-to-end audit, polyglot schema design, and Python ETL migration of 549,334 rows from SQLite into MongoDB and Neo4j (shared key). Automated integrity validation (21/21 checks passed) and benchmark across 14 queries against raw and indexed SQLite (up to ×294 speedup on multi-hop shortest paths)."
        }
    },

    experiences: {
        1: {
            role: "Research Intern ('Calcul Formel et Haute Performance' Team)",
            nom_entreprise: "CRIStAL Research Lab (CNRS / Univ. Lille)",
            adresse_entreprise: "Villeneuve-d'Ascq, France",
            responsabilites: "Implemented and optimized numerical Python algorithms for parameter estimation in dynamic physical and biological systems. Refactored open-source scientific software: improved modularity, implemented unit test suites, and ensured numerical stability. Conducted benchmark comparisons across optimization algorithms and authored technical documentation for reproducibility."
        },
        5: {
            role: "Scientific Research Intern (HPC Systems & Data Processing)",
            nom_entreprise: "CRIStAL Research Lab",
            adresse_entreprise: "Lille, France",
            responsabilites: "Developed and optimized automated Python data pipelines to ingest, clean, and validate massive computational time series on the Grid5000 distributed HPC cluster. Implemented parameter estimation algorithms, conducted multivariate correlation analysis, and refactored scientific modules into clean OOP architectures with automated pytest suites."
        },
        2: {
            role: "Mathematics Tutor",
            nom_entreprise: "University of Lille",
            adresse_entreprise: "Lille, France",
            responsabilites: "Delivered structured instruction in probability, algebra, and calculus; developed active listening and quantitative communication skills."
        },
        4: {
            role: "Mathematics Tutor",
            nom_entreprise: "Private Tutoring",
            adresse_entreprise: "",
            responsabilites: "Delivered structured tutoring sessions in linear algebra and mathematical analysis for undergraduate students. Developed active listening and quantitative communication skills."
        },
        3: {
            role: "Data Management & Recruitment Assistant",
            nom_entreprise: "AlWassim Career Leaders",
            adresse_entreprise: "HR Consulting & Executive Search - Saida, Lebanon",
            responsabilites: "Audited, standardized, and maintained an internal candidate database to guarantee data completeness, integrity, and traceability."
        }
    },

    competences: {
        1: "Business Intelligence & Executive Reporting (Power BI, DAX, ETL, KPI Dashboards)",
        2: "Exploratory Data Analysis & Predictive Machine Learning (EDA, Python, R, Scikit-learn, Feature Engineering)",
        3: "Relational Database Architecture & Advanced SQL (PostgreSQL, Analytical Queries, Schema Design)",
        4: "Quantitative Communication & Stakeholder Alignment (English C1, French C1, Business Restitution)"
    },

    formations: {
        1: { nom_formation: "Bachelor in Data Science", ou: "University of Lille, France" },
        2: { nom_formation: "Lebanese Baccalaureate – Life Sciences (Graduated with High Honours)", ou: "Rafic Hariri High School, Lebanon" }
    }
};

document.addEventListener('DOMContentLoaded', () => {
    initTheme();
    initLanguage();
    initMobileMenu();
    loadAllPortfolioData();
    initModalEvents();
});

// ============================================================
// 2. GESTION DU THÈME SOMBRE / CLAIR
// ============================================================
function initTheme() {
    const themeToggleBtn = document.getElementById('theme-toggle');
    const themeIcon = document.getElementById('theme-icon');
    const currentTheme = localStorage.getItem('portfolio-theme') || 'dark';

    document.documentElement.setAttribute('data-theme', currentTheme);
    updateThemeIcon(currentTheme, themeIcon);

    themeToggleBtn.addEventListener('click', () => {
        const activeTheme = document.documentElement.getAttribute('data-theme');
        const newTheme = activeTheme === 'dark' ? 'light' : 'dark';
        document.documentElement.setAttribute('data-theme', newTheme);
        localStorage.setItem('portfolio-theme', newTheme);
        updateThemeIcon(newTheme, themeIcon);
    });
}

function updateThemeIcon(theme, iconEl) {
    if (!iconEl) return;
    iconEl.textContent = theme === 'dark' ? '🌙' : '☀️';
}

// ============================================================
// 3. GESTION DU BILINGUISME (FR / EN)
// ============================================================
function initLanguage() {
    const langBtn = document.getElementById('lang-toggle');
    const langLabel = document.getElementById('lang-label');

    updateLanguageUI(currentLang);

    if (langBtn) {
        langBtn.addEventListener('click', () => {
            currentLang = currentLang === 'fr' ? 'en' : 'fr';
            localStorage.setItem('portfolio-lang', currentLang);
            updateLanguageUI(currentLang);

            // Re-render UI
            applyStaticTranslations(currentLang);
            renderProfil();
            renderProjects(allProjects);
            renderExperiences();
            renderFormations();
            renderCertifications();
        });
    }
}

function updateLanguageUI(lang) {
    const langLabel = document.getElementById('lang-label');
    if (langLabel) {
        // Le bouton affiche la langue vers laquelle on peut basculer
        langLabel.textContent = lang === 'fr' ? '🇬🇧 EN' : '🇫🇷 FR';
    }
    document.documentElement.setAttribute('lang', lang);
}

function applyStaticTranslations(lang) {
    const t = translations[lang];
    if (!t) return;

    // Navigation
    const navLinks = document.querySelectorAll('.nav-menu .nav-link');
    if (navLinks.length >= 3) {
        navLinks[0].textContent = t.nav_projects;
        navLinks[1].textContent = t.nav_timeline;
        navLinks[2].textContent = t.nav_contact;
    }
    const navBtnContact = document.querySelector('.nav-actions .btn-primary');
    if (navBtnContact) navBtnContact.textContent = t.btn_contact;

    // Hero
    const heroStatus = document.querySelector('#hero-status span:last-child');
    if (heroStatus) heroStatus.textContent = t.hero_status;

    const heroGreeting = document.getElementById('hero-name');
    if (heroGreeting) {
        heroGreeting.innerHTML = `<span class="gradient-text" id="profil-full-name">Feras MOURAD</span>`;
    }

    const heroSubtitle = document.getElementById('profil-titre');
    if (heroSubtitle) heroSubtitle.innerHTML = t.hero_subtitle;

    const objLabel = document.querySelector('.objective-label');
    if (objLabel) objLabel.textContent = t.obj_label;

    const heroCta1 = document.getElementById('hero-cta-btn1') || document.querySelector('.hero-cta a:nth-child(1)');
    if (heroCta1) heroCta1.textContent = t.hero_cta_projects;
    const heroCta2 = document.getElementById('hero-cta-btn2') || document.querySelector('.hero-cta a:nth-child(2)');
    if (heroCta2) heroCta2.textContent = t.hero_cta_skills;

    const cardRole = document.querySelector('.card-role');
    if (cardRole) cardRole.textContent = t.card_role;

    // Projets & Compétences Section
    const projSub = document.querySelector('#projets .section-subtitle');
    if (projSub) projSub.textContent = t.projects_sub;
    const projTitle = document.querySelector('#projets .section-title');
    if (projTitle) projTitle.textContent = t.projects_title;
    const projIntro = document.querySelector('#projets .section-intro');
    if (projIntro) projIntro.textContent = t.projects_intro;

    // Parcours Section
    const timeSub = document.querySelector('#parcours .section-subtitle');
    if (timeSub) timeSub.textContent = t.timeline_sub;
    const timeTitle = document.querySelector('#parcours .section-title');
    if (timeTitle) timeTitle.textContent = t.timeline_title;
    const timeIntro = document.querySelector('#parcours .section-intro');
    if (timeIntro) timeIntro.textContent = t.timeline_intro;

    const colHeaders = document.querySelectorAll('#parcours .col-header h3');
    if (colHeaders.length >= 3) {
        colHeaders[0].textContent = t.timeline_exp_title;
        colHeaders[1].textContent = t.timeline_edu_title;
        colHeaders[2].textContent = t.timeline_cert_title;
    }

    // Contact Section
    const contactSub = document.querySelector('#contact .section-subtitle');
    if (contactSub) contactSub.textContent = t.contact_sub;
    const contactTitle = document.querySelector('#contact .contact-header h2');
    if (contactTitle) contactTitle.textContent = t.contact_title;
    const contactIntro = document.querySelector('#contact .contact-header p');
    if (contactIntro) contactIntro.textContent = t.contact_intro;

    const methodTitles = document.querySelectorAll('.method-title');
    if (methodTitles.length >= 4) {
        methodTitles[0].textContent = t.contact_email_title;
        methodTitles[1].textContent = t.contact_tel_title;
        methodTitles[2].textContent = t.contact_li_title;
        methodTitles[3].textContent = t.contact_gh_title;
    }

    const footerSub = document.querySelector('.footer-sub');
    if (footerSub) {
        footerSub.innerHTML = `${t.footer_sub} • <a href="admin.html" style="color:inherit; opacity:0.55; text-decoration:none;" title="Administration">Admin</a>`;
    }
}

function initMobileMenu() {
    const mobileBtn = document.getElementById('mobile-menu-btn');
    const navMenu = document.getElementById('nav-menu');

    if (mobileBtn && navMenu) {
        mobileBtn.addEventListener('click', () => {
            const isVisible = navMenu.style.display === 'flex';
            navMenu.style.display = isVisible ? 'none' : 'flex';
            if (!isVisible) {
                navMenu.style.flexDirection = 'column';
                navMenu.style.position = 'absolute';
                navMenu.style.top = '72px';
                navMenu.style.left = '0';
                navMenu.style.width = '100%';
                navMenu.style.background = 'var(--bg-secondary)';
                navMenu.style.padding = '1.5rem';
                navMenu.style.borderBottom = '1px solid var(--border-color)';
            }
        });
    }
}

// ============================================================
// 4. CHARGEMENT ASYNCHRONE DEPUIS L'API REST
// ============================================================
async function loadAllPortfolioData() {
    try {
        await Promise.all([
            fetchProfil(),
            fetchCompetences(),
            fetchProjets(),
            fetchExperiences(),
            fetchFormations(),
            fetchCertifications()
        ]);
        applyStaticTranslations(currentLang);
    } catch (err) {
        console.error("Erreur lors du chargement des données de l'API :", err);
    }
}

// A. Profil & Objectif
async function fetchProfil() {
    try {
        currentProfil = await fetchEndpoint('profil');
        renderProfil();
    } catch (err) {
        console.warn("Impossible de charger le profil :", err);
    }
}

function renderProfil() {
    if (!currentProfil) return;
    const t = translations[currentLang];

    document.getElementById('profil-full-name').textContent = `${currentProfil.prenom} ${currentProfil.nom}`;
    document.getElementById('card-name').textContent = `${currentProfil.prenom} ${currentProfil.nom}`;

    // Objectif
    document.getElementById('profil-objectif').textContent = t.obj_text;

    // Présentation bilingue
    document.getElementById('profil-presentation').textContent = currentLang === 'en'
        ? englishOverrides.presentation
        : currentProfil.presentation;

    if (currentProfil.image) {
        document.getElementById('profil-image').src = currentProfil.image;
    }

    if (currentProfil.contact) {
        const parts = currentProfil.contact.split('|').map(s => s.trim());
        for (let part of parts) {
            if (part.includes('@')) {
                const emailEl = document.getElementById('profil-email');
                if (emailEl) {
                    emailEl.textContent = part;
                    emailEl.href = `mailto:${part}`;
                }
            } else if (part.includes('github.com')) {
                const ghLink = document.getElementById('hero-github-link');
                if (ghLink) ghLink.href = part.startsWith('http') ? part : `https://${part}`;
            } else if (part.includes('linkedin.com')) {
                const liLink = document.getElementById('hero-linkedin-link');
                if (liLink) liLink.href = part.startsWith('http') ? part : `https://${part}`;
                const liContact = document.getElementById('contact-linkedin-link');
                if (liContact) liContact.href = part.startsWith('http') ? part : `https://${part}`;
            } else if (/[\d\s+]{8,}/.test(part)) {
                const telEl = document.getElementById('profil-tel');
                if (telEl) telEl.textContent = part;
            }
        }
    }
}

// B. Compétences BUT SD
async function fetchCompetences() {
    try {
        allCompetences = await fetchEndpoint('competences');
    } catch (err) {
        console.warn("Erreur lors de la récupération des compétences :", err);
    }
}

function renderCompetences() {
    // Les compétences sont désormais directement affichées sur les fiches et pages projets
}

const shortCompMap = {
    fr: {
        1: "Business Intelligence",
        2: "Exploration & ML",
        3: "Architecture BDD & SQL",
        4: "Communication & Restitution"
    },
    en: {
        1: "Business Intelligence",
        2: "Exploration & ML",
        3: "Database Architecture & SQL",
        4: "Scientific Communication"
    }
};

// C. Projets & Réalisations
async function fetchProjets() {
    try {
        allProjects = await fetchEndpoint('projets');
        renderProjects(allProjects);
    } catch (err) {
        const container = document.getElementById('projets-list');
        if (container) container.innerHTML = `<p class="error">Erreur lors de la récupération des projets (${err.message})</p>`;
    }
}

function renderProjects(projects) {
    const container = document.getElementById('projets-list');
    const t = translations[currentLang];

    if (!projects || projects.length === 0) {
        container.innerHTML = `<p class="text-muted">${currentLang === 'en' ? 'No projects recorded yet.' : 'Aucun projet enregistré pour le moment.'}</p>`;
        return;
    }

    container.innerHTML = projects.map(p => {
        const ov = (currentLang === 'en' && englishOverrides.projects[p.id_projet]) ? englishOverrides.projects[p.id_projet] : {};
        const isEn = currentLang === 'en';
        const title = isEn ? (p.nom_projet_en || ov.nom_projet || p.nom_projet) : p.nom_projet;
        const desc = isEn ? (p.description_en || ov.description || p.description || p.Description || '') : (p.description || p.Description || '');
        const duree = isEn ? (p.duree_en || ov.duree || p.duree || p.Duree || 'Capstone') : (p.duree || p.Duree || 'SAE');
        const toolsRaw = p.Outils_utilises || p.outils_utilises || '';
        const tools = toolsRaw ? toolsRaw.split(',').map(tool => tool.trim()) : [];
        const image = p.Images_projet || p.images_projet || 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=800&q=80';

        // Compétences BUT SD concises
        const compLabels = p.competences && p.competences.length > 0
            ? p.competences.map(c => (shortCompMap[currentLang] && shortCompMap[currentLang][c.id_competence]) || c.nom_competence).join(', ')
            : '';

        const date = isEn ? (p.date_en || ov.date || p.quand || p.Date || '2026') : (p.quand || p.Date || '2026');
        return `
            <article class="project-card" onclick="window.location.href='projet.html?id=${p.id_projet}'" id="project-card-${p.id_projet}">
                <div class="project-img-wrapper">
                    <img src="${image}" alt="${escapeHtml(title)}" class="project-img" loading="lazy">
                    <span class="project-duration-badge">${escapeHtml(duree)}</span>
                </div>
                <div class="project-body">
                    <span class="project-date">${escapeHtml(date)}</span>
                    <h3 class="project-title">${escapeHtml(title)}</h3>
                    <p class="project-desc">${escapeHtml(truncate(desc, 105))}</p>
                    
                    <div class="project-tools">
                        ${tools.slice(0, 4).map(tool => `<span class="tool-tag">${escapeHtml(tool)}</span>`).join('')}
                        ${tools.length > 4 ? `<span class="tool-tag text-muted">+${tools.length - 4}</span>` : ''}
                    </div>

                    ${compLabels ? `
                        <div class="project-card-comp-line">
                            <span class="comp-line-label">${isEn ? 'Competencies' : 'Compétences'} :</span>
                            <span class="comp-line-names">${escapeHtml(compLabels)}</span>
                        </div>
                    ` : ''}

                    <div class="project-card-footer">
                        <span>${t.card_view_details}</span>
                        <span>→</span>
                    </div>
                </div>
            </article>
        `;
    }).join('');
}

// D. Expériences Professionnelles
async function fetchExperiences() {
    try {
        allExperiences = await fetchEndpoint('experiences');
        renderExperiences();
    } catch (err) {
        const container = document.getElementById('experiences-list');
        container.innerHTML = `<p class="error">Erreur (${err.message})</p>`;
    }
}

function renderExperiences() {
    const container = document.getElementById('experiences-list');
    if (!allExperiences || allExperiences.length === 0) {
        container.innerHTML = '<p class="text-muted">Aucune expérience enregistrée.</p>';
        return;
    }

    container.innerHTML = allExperiences.map(exp => {
        const ov = (currentLang === 'en' && englishOverrides.experiences[exp.id_experience]) ? englishOverrides.experiences[exp.id_experience] : {};
        const isEn = currentLang === 'en';
        const role = isEn ? (exp.role_en || ov.role || exp.role) : exp.role;
        const company = isEn ? (exp.nom_entreprise_en || ov.nom_entreprise || exp.nom_entreprise) : exp.nom_entreprise;
        const address = isEn ? (exp.adresse_entreprise_en || ov.adresse_entreprise || exp.adresse_entreprise) : exp.adresse_entreprise;
        const resp = isEn ? (exp.responsabilites_en || ov.responsabilites || exp.responsabilites) : exp.responsabilites;

        return `
            <div class="timeline-item">
                <div class="timeline-dot"></div>
                <span class="timeline-date">${escapeHtml(exp.quand || exp.duree || '')}</span>
                <h4 class="timeline-title">${escapeHtml(role)}</h4>
                <div class="timeline-subtitle">🏢 ${escapeHtml(company)}${address && address.trim() ? ` • <span class="text-muted">${escapeHtml(address)}</span>` : ''}</div>
                <p class="timeline-desc">${escapeHtml(resp || '')}</p>
            </div>
        `;
    }).join('');
}

// E. Formations & Diplômes
async function fetchFormations() {
    try {
        allFormations = await fetchEndpoint('formations');
        renderFormations();
    } catch (err) {
        const container = document.getElementById('formations-list');
        container.innerHTML = `<p class="error">Erreur (${err.message})</p>`;
    }
}

function renderFormations() {
    const container = document.getElementById('formations-list');
    if (!allFormations) return;

    container.innerHTML = allFormations.map(f => {
        const ov = (currentLang === 'en' && englishOverrides.formations[f.id_formation]) ? englishOverrides.formations[f.id_formation] : {};
        const isEn = currentLang === 'en';
        const nom = isEn ? (f.nom_formation_en || ov.nom_formation || f.nom_formation) : f.nom_formation;
        const ou = isEn ? (f.ou_en || ov.ou || f.ou) : f.ou;
        const annee = (f.annee_graduation && f.annee_graduation.trim()) ? f.annee_graduation.trim() : (f.id_formation === 1 ? '2027' : '');

        return `
            <div class="timeline-item">
                <div class="timeline-dot"></div>
                ${annee ? `<span class="timeline-date">${escapeHtml(annee)}</span>` : ''}
                <h4 class="timeline-title">${escapeHtml(nom)}</h4>
                <div class="timeline-subtitle">🏛️ ${escapeHtml(ou || '')}</div>
            </div>
        `;
    }).join('');
}

// F. Certifications
async function fetchCertifications() {
    try {
        allCertifications = await fetchEndpoint('certifications');
        renderCertifications();
    } catch (err) {
        const container = document.getElementById('certifications-list');
        container.innerHTML = `<p class="error">Erreur (${err.message})</p>`;
    }
}

function renderCertifications() {
    const container = document.getElementById('certifications-list');
    if (!allCertifications) return;

    const isEn = currentLang === 'en';
    container.innerHTML = allCertifications.map(c => {
        const nom = isEn ? (c.nom_certif_en || c.nom_certif) : c.nom_certif;
        const desc = isEn ? (c.description_en || c.description) : c.description;

        return `
            <div class="certif-card">
                <div class="certif-info">
                    <h4>${escapeHtml(nom)}</h4>
                    <p>${escapeHtml(desc || '')}</p>
                </div>
                <span class="certif-year">${escapeHtml(c.quand || '')}</span>
            </div>
        `;
    }).join('');
}


// ============================================================
// 6. MODAL DÉTAIL PROJET (BILINGUE)
// ============================================================
function openProjectModalById(id) {
    const project = allProjects.find(p => p.id_projet === id);
    if (!project) return;

    const modal = document.getElementById('project-modal');
    const content = document.getElementById('modal-content');
    const ov = (currentLang === 'en' && englishOverrides.projects[project.id_projet]) ? englishOverrides.projects[project.id_projet] : {};
    const isEn = currentLang === 'en';

    const title = isEn ? (project.nom_projet_en || ov.nom_projet || project.nom_projet) : project.nom_projet;
    const desc = isEn ? (project.description_en || ov.description || project.description || project.Description || '') : (project.description || project.Description || '');
    const duree = isEn ? (project.duree_en || ov.duree || project.duree || project.Duree || 'SAE') : (project.duree || project.Duree || 'SAE');
    const tools = project.outils_utilises ? project.outils_utilises.split(',').map(t => t.trim()) : [];

    content.innerHTML = `
        <div style="margin-bottom:1.5rem;">
            <span class="badge" style="margin-bottom:0.5rem;">${escapeHtml(duree)} • ${escapeHtml(project.quand || project.Date || '2026')}</span>
            <h2 style="font-size:1.8rem; margin-top:0.25rem;">${escapeHtml(title)}</h2>
        </div>

        ${project.images_projet ? `
            <div style="height:240px; border-radius:12px; overflow:hidden; margin-bottom:1.5rem;">
                <img src="${project.images_projet}" alt="${escapeHtml(title)}" style="width:100%; height:100%; object-fit:cover;">
            </div>
        ` : ''}

        <div style="margin-bottom:1.5rem;">
            <h4 style="font-size:1.05rem; margin-bottom:0.5rem; color:var(--accent-cyan);">
                ${currentLang === 'en' ? 'Detailed Technical Summary' : 'Description détaillée de la réalisation'}
            </h4>
            <p style="color:var(--text-secondary); line-height:1.7;">${escapeHtml(desc)}</p>
        </div>

        <div style="margin-bottom:1.5rem;">
            <h4 style="font-size:1.05rem; margin-bottom:0.5rem; color:var(--accent-cyan);">
                ${currentLang === 'en' ? 'Technologies & Tools Mobilized' : 'Technologies & Outils mobilisés'}
            </h4>
            <div style="display:flex; flex-wrap:wrap; gap:0.5rem;">
                ${tools.map(t => `<span class="tool-tag" style="font-size:0.85rem; padding:0.35rem 0.7rem;">${escapeHtml(t)}</span>`).join('')}
            </div>
        </div>

        ${project.competences && project.competences.length > 0 ? `
            <div style="margin-bottom:1.5rem;">
                <h4 style="font-size:1.05rem; margin-bottom:0.5rem; color:var(--accent-primary);">
                    ${currentLang === 'en' ? 'Validated Competencies (Evidence)' : 'Compétences BUT démontrées par ce projet'}
                </h4>
                <div style="display:flex; flex-direction:column; gap:0.5rem;">
                    ${project.competences.map(c => {
        const cName = isEn
            ? (c.nom_competence_en || (englishOverrides.competences && englishOverrides.competences[c.id_competence]) || c.nom_competence)
            : c.nom_competence;
        return `
                            <div style="background:rgba(99,102,241,0.1); border:1px solid rgba(99,102,241,0.25); border-radius:8px; padding:0.75rem 1rem;">
                                <strong style="color:var(--text-primary); font-size:0.95rem;">✓ ${escapeHtml(cName)}</strong>
                            </div>
                        `;
    }).join('')}
                </div>
            </div>
        ` : ''}

        <div style="display:flex; justify-content:flex-end; gap:0.75rem; margin-top:2rem; padding-top:1rem; border-top:1px solid var(--border-color);">
            <button class="btn btn-primary" onclick="closeModal()">${currentLang === 'en' ? 'Close' : 'Fermer'}</button>
        </div>
    `;

    modal.classList.add('active');
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
}

function closeModal() {
    const modal = document.getElementById('project-modal');
    modal.classList.remove('active');
    modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = 'auto';
}

function initModalEvents() {
    const modal = document.getElementById('project-modal');
    const closeBtn = document.getElementById('modal-close');
    const overlay = document.getElementById('modal-overlay');

    if (closeBtn) closeBtn.addEventListener('click', closeModal);
    if (overlay) overlay.addEventListener('click', closeModal);

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && modal.classList.contains('active')) {
            closeModal();
        }
    });
}

// Utilitaires
function escapeHtml(str) {
    if (!str) return '';
    return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;');
}

function truncate(str, max = 100) {
    if (!str) return '';
    return str.length > max ? str.substring(0, max) + '...' : str;
}
