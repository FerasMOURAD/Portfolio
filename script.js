// --- LOGIQUE DE NAVIGATION ---
// Analogie C : C'est comme un switch/case géant pour afficher le bon écran
function naviguerVers(idSection) {
    // 1. On cache toutes les sections
    document.querySelectorAll('section').forEach(sec => {
        sec.classList.remove('active');
    });

    // 2. On affiche la section demandée
    const sectionVisee = document.getElementById(idSection);
    if (sectionVisee) {
        sectionVisee.classList.add('active');
    }

    // Sauvegarder la section courante dans localStorage
    localStorage.setItem('sectionCourante', idSection);

    // On ferme le menu mobile si ouvert (Bonus UX)
    const navbar = document.querySelector('.navbar-collapse');
    if (navbar.classList.contains('show')) {
        new bootstrap.Collapse(navbar).toggle();
    }

    // Remonter en haut de page
    window.scrollTo(0, 0);
}

// --- Restaurer la section après rafraîchissement ---
window.addEventListener('DOMContentLoaded', function () {
    const sectionSauvegardee = localStorage.getItem('sectionCourante');
    if (sectionSauvegardee) {
        naviguerVers(sectionSauvegardee);
        // Si c'était le CV, recharger aussi la langue
        if (sectionSauvegardee === 'cv') {
            const langueSauvegardee = localStorage.getItem('langueCV') || 'fr';
            afficherCV(langueSauvegardee);
        }
    }
});

// --- LOGIQUE DU CV ---
function afficherCV(langue) {
    const conteneur = document.getElementById('contenu-cv');

    // Sauvegarder la langue choisie
    localStorage.setItem('langueCV', langue);

    // On utilise innerHTML pour injecter la structure (DOM Manipulation)
    if (langue === 'fr') {
        conteneur.innerHTML = `
            <div class="row">
                <div class="col-md-8">
                    <h3 class="text-primary border-bottom pb-2">Expériences</h3>
                    <div class="mb-3">
                        <h5>Stagiaire Recherche</h5>
                        <span class="text-muted">Équipe "Calcul Formel et Haute Performance" – Laboratoire CRIStAL, Université de Lille | 06/2026 – 08/2026</span>
                        <ul>
                            <li>Implémenté et optimisé des algorithmes numériques en Python pour l'estimation de paramètres dans des systèmes dynamiques et biologiques.</li>
                            <li>Refactorisé un logiciel scientifique open-source : amélioration de la modularité, mise en place de suites de tests unitaires et fiabilisation de la stabilité numérique.</li>
                            <li>Réalisé des benchmarks comparatifs entre algorithmes d'optimisation et rédigé la documentation technique pour la reproductibilité.</li>
                        </ul>
                    </div>
                    <div class="mb-3">
                        <h5>Tuteur en Mathématiques</h5>
                        <span class="text-muted">Université de Lille | 09/2024 – Présent</span>
                        <ul>
                            <li>Enseignement structuré en probabilités, algèbre et calcul différentiel ; développement de l'écoute active et de la communication quantitative.</li>
                        </ul>
                    </div>
                    <div class="mb-3">
                        <h5>Assistant Gestion de Données &amp; Recrutement</h5>
                        <span class="text-muted">AlWassim Career Leaders – Saïda, Liban | 06/2022 – 08/2022</span>
                        <ul>
                            <li>Audité, standardisé et maintenu une base interne de candidats afin de garantir l'exhaustivité, l'intégrité et la traçabilité des données.</li>
                        </ul>
                    </div>

                    <h3 class="text-primary border-bottom pb-2 mt-4">Projets</h3>
                    <div class="mb-3">
                        <h5>Modélisation Prédictive &amp; Credit Scoring</h5>
                        <span class="text-muted">Projet personnel / R | 2026</span>
                        <ul>
                            <li>Analyse exploratoire des données (EDA) et feature engineering sur un portefeuille de prêts (jeu de données LendingClub) avec <em>tidyverse</em>.</li>
                            <li>Construction d'un pipeline de classification (SVM - Support Vector Machines) pour identifier les profils d'emprunteurs à risque et limiter les défauts.</li>
                            <li>Optimisation des hyperparamètres par validation croisée et évaluation des compromis de classification (Matrice de confusion, Précision/Rappel, ROC-AUC).</li>
                        </ul>
                    </div>

                    <div class="mb-3">
                        <h5>Accidents de la Route &amp; Analyse Spatiale</h5>
                        <span class="text-muted">Projet académique Capstone / R &amp; Python | 2026</span>
                        <ul>
                            <li>Rétro-ingénierie de schémas de BDD relationnelles et nettoyage de microdonnées nationales réelles d'accidents (<em>data.gouv.fr</em>) multi-tables.</li>
                            <li>Tests d'autocorrélation spatiale, régression linéaire multivariée et cartographie géospatiale sous R pour identifier les zones à risque.</li>
                            <li>Entraînement et optimisation de classifieurs ML supervisés (Random Forest, XGBoost) sous Python (<em>scikit-learn</em>) pour prédire la gravité des blessures.</li>
                        </ul>
                    </div>

                    <div class="mb-3">
                        <h5>Architecture de Base Relationnelle &amp; Requêtes SQL</h5>
                        <span class="text-muted">Projet académique / PostgreSQL | 2026</span>
                        <ul>
                            <li>Conception de schémas conceptuels et logiques avec contraintes strictes de clés étrangères et normalisation sur plus de 10 tables.</li>
                            <li>Développement de requêtes SQL analytiques complexes (jointures multi-tables, sous-requêtes, fonctions de fenêtrage <em>window functions</em> et vues).</li>
                            <li>Optimisation des performances des requêtes et mise en place de contrôles automatisés de validation pour prévenir les incohérences transactionnelles.</li>
                        </ul>
                    </div>

                    <h3 class="text-primary border-bottom pb-2 mt-4">Formation</h3>
                    <div class="mb-3">
                        <h5>Bachelor in Data Science (BUT Sciences de Données)</h5>
                        <span class="text-muted">Université de Lille, France | 2027</span>
                        <p class="small text-muted mt-1 mb-0">Enseignements : Business Intelligence, Bases relationnelles / NoSQL, Modélisation statistique avancée, Machine Learning, Gouvernance des données.</p>
                    </div>
                    <div class="mb-3">
                        <h5>Baccalauréat Libanais – Sciences de la Vie</h5>
                        <span class="text-muted">Lycée Rafic Hariri – Saïda, Liban</span>
                        <p class="mt-1 mb-0">Mention : Très Bien (High Honours)</p>
                    </div>
                </div>

                <div class="col-md-4 border-start">
                    <h4 class="text-success">Profil</h4>
                    <p class="small text-muted">
                        Étudiant en dernière année de Bachelor / BUT Sciences des Données avec un solide bagage en mathématiques, à la recherche d'un stage de 4 à 6 mois en tant que Data Analyst ou Junior Data Scientist à partir de février 2027. Polyvalent et rigoureux, alliant expertise Business Intelligence (Power BI, DAX, SQL, pipelines ETL) et programmation analytique (Python, R, Machine Learning).
                    </p>

                    <h4 class="text-success mt-4">Compétences Clés</h4>
                    <h5 class="text-primary">BI &amp; Analytics</h5>
                    <p class="small">Power BI (DAX), Power Query (ETL), Tableaux de bord KPI, Excel avancé (TCD, formules), EDA</p>

                    <h5 class="text-primary">Bases de Données &amp; Programmation</h5>
                    <p class="small">SQL (PostgreSQL, NoSQL), Python (Pandas, NumPy, Scikit-learn), R</p>

                    <h4 class="text-info mt-4">Langues</h4>
                    <p class="small">Anglais (C1 – Courant)<br>Français (C1 – Courant)<br>Arabe (Langue maternelle)</p>

                    <h4 class="text-warning mt-4">Certifications</h4>
                    <p class="small">
                        Power BI Bootcamp (Udemy) <a href="#" class="text-info small text-decoration-none ms-1" onclick="naviguerVers('certifications')">[Voir]</a><br>
                        Machine Learning &amp; Data Science with R (Udemy)<br>
                        PIX Niveau Avancé (2025) <a href="#" class="text-info small text-decoration-none ms-1" onclick="naviguerVers('certifications')">[Voir]</a><br>
                        Kanz AI Hackathon (2026) <a href="#" class="text-info small text-decoration-none ms-1" onclick="naviguerVers('certifications')">[Voir]</a>
                    </p>
                </div>
            </div>
        `;
    } else if (langue === 'en') {
        conteneur.innerHTML = `
            <div class="row">
                <div class="col-md-8">
                    <h3 class="text-primary border-bottom pb-2">Professional Experience</h3>
                    <div class="mb-3">
                        <h5>Research Intern</h5>
                        <span class="text-muted">"Calcul Formel et Haute Performance" Team — CRIStAL Research Lab, University of Lille | 06/2026 – 08/2026</span>
                        <ul>
                            <li>Implemented and optimized numerical Python algorithms for parameter estimation in dynamic physical and biological systems.</li>
                            <li>Refactored open-source scientific software: improved modularity, implemented unit test suites, and ensured numerical stability.</li>
                            <li>Conducted benchmark comparisons across optimization algorithms and authored technical documentation for reproducibility.</li>
                        </ul>
                    </div>
                    <div class="mb-3">
                        <h5>Mathematics Tutor</h5>
                        <span class="text-muted">University of Lille | 09/2024 – Present</span>
                        <ul>
                            <li>Delivered structured instruction in probability, algebra, and calculus; developed active listening and quantitative communication skills.</li>
                        </ul>
                    </div>
                    <div class="mb-3">
                        <h5>Data Management &amp; Recruitment Assistant</h5>
                        <span class="text-muted">AlWassim Career Leaders – Saida, Lebanon | 06/2022 – 08/2022</span>
                        <ul>
                            <li>Audited, standardized, and maintained an internal candidate database to guarantee data completeness, integrity, and traceability.</li>
                        </ul>
                    </div>

                    <h3 class="text-primary border-bottom pb-2 mt-4">Projects</h3>
                    <div class="mb-3">
                        <h5>Predictive Modeling &amp; Credit Scoring</h5>
                        <span class="text-muted">Personal Project / R | 2026</span>
                        <ul>
                            <li>Conducted exploratory data analysis (EDA) and feature engineering on a financial loan portfolio (LendingClub dataset) using <em>tidyverse</em>.</li>
                            <li>Built a classification pipeline (Support Vector Machines – SVM) to identify high-risk borrower profiles and mitigate default risk.</li>
                            <li>Tuned hyperparameters via cross-validation and evaluated classification trade-offs (Confusion Matrix, Precision/Recall, ROC-AUC).</li>
                        </ul>
                    </div>

                    <div class="mb-3">
                        <h5>Road Traffic Crash Modeling &amp; Spatial Analytics</h5>
                        <span class="text-muted">Academic Capstone Project / R &amp; Python | 2026</span>
                        <ul>
                            <li>Reverse-engineered relational database schemas and cleaned real national crash microdata (<em>data.gouv.fr</em>) across multi-table sources.</li>
                            <li>Conducted spatial autocorrelation tests, multivariate linear regression, and geospatial mapping in R to identify crash hotspots.</li>
                            <li>Trained and tuned supervised ML classifiers (Random Forest, XGBoost) in Python (<em>scikit-learn</em>) to predict injury severity levels.</li>
                        </ul>
                    </div>

                    <div class="mb-3">
                        <h5>Relational Database Architecture &amp; SQL Querying</h5>
                        <span class="text-muted">Academic Project / PostgreSQL | 2026</span>
                        <ul>
                            <li>Designed conceptual and logical data schemas with strict foreign key constraints and normalization standards across 10+ tables.</li>
                            <li>Developed complex analytical SQL queries (multi-table joins, subqueries, window functions, and views) to enforce data integrity.</li>
                            <li>Optimized query performance and implemented automated data validation checks to prevent transactional inconsistencies.</li>
                        </ul>
                    </div>

                    <h3 class="text-primary border-bottom pb-2 mt-4">Education</h3>
                    <div class="mb-3">
                        <h5>Bachelor in Data Science</h5>
                        <span class="text-muted">University of Lille, France | 2027</span>
                        <p class="small text-muted mt-1 mb-0">Coursework: Business Intelligence, Relational/Non Relational Databases, Advanced Statistical Modeling, Machine Learning, Data Governance.</p>
                    </div>
                    <div class="mb-3">
                        <h5>Lebanese Baccalaureate – Life Sciences</h5>
                        <span class="text-muted">Rafic Hariri High School – Saida, Lebanon</span>
                        <p class="mt-1 mb-0">Honors: Highest Distinction (Graduated with High Honours)</p>
                    </div>
                </div>

                <div class="col-md-4 border-start">
                    <h4 class="text-success">Profile</h4>
                    <p class="small text-muted">
                        Final-year Bachelor of Data Science student with a strong background in mathematics, seeking a 4-to-6-month internship as a Data Analyst or Junior Data Scientist starting February 2027. Versatile and rigorous, combining business intelligence expertise (Power BI, DAX, SQL, ETL pipelines) with analytical programming (Python, R, Machine Learning, API integration).
                    </p>

                    <h4 class="text-success mt-4">Core Competencies</h4>
                    <h5 class="text-primary">BI &amp; Analytics</h5>
                    <p class="small">Power BI (DAX), Power Query (ETL), KPI Dashboards, Advanced Excel (Pivot Tables, Lookups), EDA</p>

                    <h5 class="text-primary">Databases &amp; Programming</h5>
                    <p class="small">SQL (PostgreSQL, NoSQL), Python (Pandas, NumPy, Scikit-learn), R</p>

                    <h4 class="text-info mt-4">Languages</h4>
                    <p class="small">English (C1 – Fluent)<br>French (C1 – Fluent)<br>Arabic (Native)</p>

                    <h4 class="text-warning mt-4">Certifications</h4>
                    <p class="small">
                        Power BI Bootcamp (Udemy) <a href="#" class="text-info small text-decoration-none ms-1" onclick="naviguerVers('certifications')">[View]</a><br>
                        Machine Learning &amp; Data Science with R (Udemy)<br>
                        PIX Advanced Level (2025) <a href="#" class="text-info small text-decoration-none ms-1" onclick="naviguerVers('certifications')">[View]</a><br>
                        Kanz AI Hackathon (2026) <a href="#" class="text-info small text-decoration-none ms-1" onclick="naviguerVers('certifications')">[View]</a>
                    </p>
                </div>
            </div>
        `;
    }
}

// --- TOGGLE MLD ACCORDION ---
function toggleMLD() {
    const content = document.getElementById('mld-accordion');
    const btn = document.querySelector('.btn-mld-toggle');
    content.classList.toggle('show');
    btn.classList.toggle('active');
}

// --- LIGHTBOX ---
function openLightbox(src) {
    const overlay = document.getElementById('lightbox');
    const img = document.getElementById('lightbox-img');
    img.src = src;
    overlay.classList.add('active');
    document.body.style.overflow = 'hidden';
}

function closeLightbox() {
    const overlay = document.getElementById('lightbox');
    overlay.classList.remove('active');
    document.body.style.overflow = '';
}

document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') closeLightbox();
});

// Attach click to all project images
document.addEventListener('DOMContentLoaded', function () {
    document.querySelectorAll('.project-img').forEach(function (img) {
        img.addEventListener('click', function () {
            openLightbox(this.src);
        });
    });
});

// --- BOUTON RETOUR EN HAUT (Scroll event) ---
window.onscroll = function () {
    const btn = document.getElementById("btn-back-to-top");
    if (btn) {
        if (document.body.scrollTop > 200 || document.documentElement.scrollTop > 200) {
            btn.style.display = "block";
        } else {
            btn.style.display = "none";
        }
    }
};
