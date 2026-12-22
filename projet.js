/**
 * ÉTUDE DE CAS PROJET (CASE STUDY) - LOGIQUE DYNAMIQUE & BILINGUE
 * Feras MOURAD 
 */

const API_BASE_URL = 'http://localhost:5000/api';
let staticDataCache = null;

async function fetchEndpoint(key) {
    const isLocal = ['localhost', '127.0.0.1'].includes(window.location.hostname);
    if (isLocal) {
        try {
            const ctrl = new AbortController();
            const timer = setTimeout(() => ctrl.abort(), 1200);
            const res = await fetch(`${API_BASE_URL}/${key}`, { signal: ctrl.signal });
            clearTimeout(timer);
            if (res.ok) return await res.json();
        } catch (_) {}
    }
    if (!staticDataCache) {
        const res = await fetch('data.json?v=20261222c', { cache: 'no-cache' });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        staticDataCache = await res.json();
    }
    return staticDataCache[key];
}

const urlParams = new URLSearchParams(window.location.search);
let currentLang = urlParams.get('lang') || localStorage.getItem('portfolio-lang') || (navigator.language && navigator.language.toLowerCase().startsWith('fr') ? 'fr' : 'en');
const currentProjectId = parseInt(urlParams.get('id') || '1', 10);

let allProjects = [];
let currentProject = null;

// ============================================================
// 1. DICTIONNAIRES STATIQUES (FR / EN)
// ============================================================
const uiTranslations = {
    fr: {
        page_title_suffix: "Étude de Cas • Feras MOURAD",
        nav_back: "← Retour aux projets",
        nav_parcours: "Parcours",
        nav_contact: "Contact",
        btn_contact: "Me contacter",
        back_projects: "Retour aux projets",
        role_label: "Cadre & Rôle",
        stack_label: "Technologies Clés",
        comps_label: "Compétences BUT",
        period_label: "Période",
        sec_context: "Contexte & Problématique Métier",
        sec_arch: "Architecture des Données & Modélisation",
        sec_method: "Démarche Technique & Algorithmes",
        sec_results: "Résultats, Analyse d'Impact & Livrables",
        sec_apc: "Compétences Démontrées & Preuves Académiques",
        apc_sub: "Approche Par Compétences • BUT SD",
        btn_github: "Consulter sur GitHub",
        btn_bottom_back: "← Retour aux réalisations",
        nav_prev: "Projet Précédent",
        nav_next: "Projet Suivant"
    },
    en: {
        page_title_suffix: "Case Study • Feras MOURAD",
        nav_back: "← Back to Projects",
        nav_parcours: "Experience",
        nav_contact: "Contact",
        btn_contact: "Get in touch",
        back_projects: "Back to Projects",
        role_label: "Role & Scope",
        stack_label: "Key Stack",
        comps_label: "Competencies",
        period_label: "Period",
        sec_context: "Context & Business Problem",
        sec_arch: "Data Architecture & Modeling",
        sec_method: "Technical Approach & Algorithms",
        sec_results: "Results, Impact & Deliverables",
        sec_apc: "Demonstrated Competencies & Academic Evidence",
        apc_sub: "Competency-Based Approach • Data Science",
        btn_github: "View on GitHub",
        btn_bottom_back: "← Back to All Projects",
        nav_prev: "Previous Project",
        nav_next: "Next Project"
    }
};

// Contenu technique approfondi pour les études de cas (FR & EN)
const projectCaseStudies = {
    1: {
        fr: {
            lead: "Projet complet de bout en bout sur les accidents corporels en France (BAAC / ONISR) articulé en 3 volets : (1) statistique, économétrie & spatialisation sous R (2024), (2) Machine Learning prédictif & classification sous Python, et (3) plateforme décisionnelle SQL Server / SSIS / Power BI multi-années (2021–2025).",
            context: `
                <p>La sécurité routière constitue un enjeu majeur de santé publique. Ce projet universitaire (BUT Sciences des Données, Université de Lille, réalisé en binôme avec Arsène Tognifode) exploite les bases officielles <strong>BAAC / ONISR</strong> (<code>data.gouv.fr</code>) enrichies des populations légales <strong>INSEE</strong> selon deux périmètres complémentaires : <strong>50 486 accidents</strong> en France métropolitaine continentale (2024, 94 départements) pour la modélisation statistique &amp; ML, et <strong>5 millésimes consolidés (2021–2025)</strong> pour la plateforme décisionnelle.</p>
                <div class="cs-key-points">
                    <div class="cs-point-card">
                        <strong>📊 Volet 1 — Statistique &amp; Spatial (R)</strong>
                        <p>Tests non paramétriques, régression linéaire multiple (<code>stepAIC</code>, erreurs robustes HC3) et autocorrélation spatiale départementale (Moran <em>I</em>, Geary <em>C</em>).</p>
                    </div>
                    <div class="cs-point-card">
                        <strong>🤖 Volet 2 — Data Mining &amp; ML (Python)</strong>
                        <p>Comparaison stricte (<code>kNN</code>, Random Forest, XGBoost) sur le même split train/test que R (<code>35 340 / 15 146</code>), étude d'ablation et prolongement en classification d'alerte.</p>
                    </div>
                    <div class="cs-point-card">
                        <strong>🏢 Volet 3 — Décisionnel, ETL &amp; BI</strong>
                        <p>Chaîne complète SQL Server (<code>STAGING → ODS → DWH</code>), double ETL <strong>SSIS + Python API</strong> (276 137 accidents, 0 écart) et rapport interactif <strong>Power BI 5 pages</strong>.</p>
                    </div>
                </div>
            `,
            architecture: `
                <p>Les quatre sources brutes (<em>Caractéristiques, Lieux, Véhicules, Usagers</em>) ont fait l'objet d'une rétroconception complète (dictionnaire de données, MCD/MLD en 3NF avec <strong>28 tables de référence <code>REF_*</code></strong>) puis d'une modélisation en <strong>constellation de Kimball</strong> sous SQL Server :</p>
                <ul>
                    <li><strong>Architecture 3 couches (SQL Server) :</strong> <code>BAAC_STAGING</code> (DSA brute typée <code>NVARCHAR</code>, idempotente par année) → <code>BAAC_ODS</code> (données nettoyées, typées et indexées) → <code>BAAC_DWH</code> (<strong>1 901 809 lignes</strong> réconciliées, <code>0</code> écart sur les 4 axes).</li>
                    <li><strong>Constellation Kimball (7 dimensions + 2 faits) :</strong> <code>FAIT_ACCIDENT</code> (grain accident : <strong>276 137</strong> lignes), <code>FAIT_VICTIME</code> (grain usager : <strong>633 262</strong> lignes), membres sentinelles <code>tk_* = -1</code> pour absorber les délits de fuite / piétons sans <code>NULL</code>.</li>
                    <li><strong>Table pont <code>BRIDGE_ACCIDENT_LIEU</code> (2023+) :</strong> résout les ~28,8 % d'accidents aux carrefours multi-voies via une pondération Kimball (<code>poids_lieu = 1 / nb_lieux</code>) et une règle déterministe de voie principale sur <code>FAIT_ACCIDENT</code> (aucun double-comptage dans Power BI).</li>
                    <li><strong>Double ETL harmonisé :</strong> <strong>5 packages SSIS</strong> (<code>.dtsx</code> complets et incrémentaux) + pipeline <strong>Python automatisé</strong> (API v2 <code>data.gouv.fr</code>, reprise sur incident, chargement transactionnel ODS → DWH).</li>
                </ul>
                <div class="cs-figure-box">
                    <img src="assets/projects/accidents/modele_decisionnel.png" alt="Modèle Décisionnel Entrepôt de Données">
                    <span class="cs-figure-caption">Modèle décisionnel en constellation (Kimball) : FAIT_ACCIDENT, FAIT_VICTIME et dimensions partagées (entrepôt BAAC 2021–2025)</span>
                </div>
            `,
            methodology: `
                <p>Une méthodologie unifiée garantit la comparabilité stricte entre R, Python et SQL Server :</p>
                <ul>
                    <li><strong>Statistique &amp; Spatialisation (R — 2024) :</strong> préparation/imputations contextuelles sans suppression (<code>n = 50 486</code>), tests de Wilcoxon, Kruskal-Wallis, χ² / V de Cramer, régression linéaire multiple avec sélection <code>stepAIC</code>, erreurs robustes <strong>HC3</strong> et tests de Wald. Autocorrélation spatiale par contiguïté <em>queen</em> (<code>474</code> liens, 94 départements) : <strong>Moran I = 0,235</strong> (<em>p = 1,7×10⁻⁴</em>) et <strong>Geary C = 0,764</strong>, entièrement absorbés dans les résidus (<strong>I = 0,014</strong>, <em>p = 0,71</em>).</li>
                    <li><strong>Data Mining &amp; Machine Learning (Python — <code>Data_mining.ipynb</code>) :</strong> encodage propre (<code>18</code> variables → <code>34</code> colonnes, <code>drop_first=True</code>), validation croisée à 5 plis sans fuite (<code>StandardScaler</code> uniquement sur les 3 variables continues pour <code>kNN</code>), réglage de <code>kNN</code> (<code>k=11</code>), <code>Random Forest</code> (<code>300</code> arbres, <code>d=10</code>, <code>mf=0,5</code>) et <code>XGBoost</code> (<code>200</code> arbres, <code>d=4</code>, <code>lr=0,10</code>). Importance par permutation regroupée (10 répétitions) et étude d'ablation.</li>
                    <li><strong>Prolongement Classification (Python — <code>Classification_gravite.ipynb</code>) :</strong> reformulation opérationnelle en niveaux d'alerte (<code>1</code> vs <code>2+</code> victimes via <code>XGBClassifier</code>) et optimisation du seuil par validation croisée pour le dimensionnement des secours.</li>
                    <li><strong>Recette &amp; BI (SQL Server &amp; Power BI) :</strong> contrôles tripartites <code>STG / ODS / DWH</code> (<code>05_recette_tripartite_STG_ODS_DWH.sql</code> → <code>0</code> écart), mesures DAX dédiées, thème JSON sur mesure et référentiel géographique <code>REF_DEPARTEMENTS.csv</code> (107 départements &amp; DROM-COM).</li>
                </ul>
                <div class="cs-figure-box">
                    <img src="assets/projects/accidents/carte_residus.png" alt="Carte du résidu moyen du modèle linéaire par département">
                    <span class="cs-figure-caption">Volet R — Résidu moyen du modèle linéaire par département (Moran I = 0,014, p = 0,71 : plus d'autocorrélation spatiale détectable)</span>
                </div>
                <details class="cs-accordion">
                    <summary class="cs-accordion-summary">💻 Voir l'extrait de code R : Modélisation, Sélection AIC &amp; Erreurs robustes HC3</summary>
                    <div class="cs-accordion-content">
                        <pre class="cs-code-block"><code><span class="cs-code-comment"># 1. Estimation du modèle linéaire complet et sélection pas-à-pas par AIC</span>
<span class="cs-code-keyword">mod_complet</span> &lt;- <span class="cs-code-func">lm</span>(nb_victimes ~ . , <span class="cs-code-keyword">data</span> = train_set)
<span class="cs-code-keyword">mod_optimal</span> &lt;- MASS::<span class="cs-code-func">stepAIC</span>(mod_complet, direction = <span class="cs-code-string">"both"</span>, trace = <span class="cs-code-keyword">FALSE</span>)

<span class="cs-code-comment"># 2. Correction de l'hétéroscédasticité par matrice de variance-covariance robuste HC3</span>
<span class="cs-code-keyword">cov_hc3</span> &lt;- sandwich::<span class="cs-code-func">vcovHC</span>(mod_optimal, type = <span class="cs-code-string">"HC3"</span>)
<span class="cs-code-keyword">test_robuste</span> &lt;- lmtest::<span class="cs-code-func">coeftest</span>(mod_optimal, vcov = cov_hc3)

<span class="cs-code-comment"># 3. Évaluation out-of-sample sur l'échantillon test indépendant (n = 15 146)</span>
<span class="cs-code-keyword">pred_test</span> &lt;- <span class="cs-code-func">predict</span>(mod_optimal, newdata = test_set)
<span class="cs-code-keyword">rmse_test</span> &lt;- <span class="cs-code-func">sqrt</span>(<span class="cs-code-func">mean</span>((test_set$nb_victimes - pred_test)^<span class="cs-code-number">2</span>))
<span class="cs-code-keyword">mae_test</span>  &lt;- <span class="cs-code-func">mean</span>(<span class="cs-code-func">abs</span>(test_set$nb_victimes - pred_test))</code></pre>
                        <p class="cs-accordion-note"><strong>💡 Note économétrique :</strong> Face au rejet de l'homoscédasticité (Breusch-Pagan, <em>BP = 12 969</em>), les erreurs standard robustes HC3 corrigent l'inférence sans biaiser les estimateurs MCO. À nombre d'usagers et types de véhicules fixés, la saison n'a pas d'effet propre (test de Wald HC3 : <em>p = 0,73</em>).</p>
                    </div>
                </details>
            `,
            results: `
                <p><strong>1. Comparatif Régression (R &amp; Python ML) — Jeu de test commun (<em>n = 15 146</em> accidents) :</strong></p>
                <div class="cs-table-container">
                    <table class="cs-benchmark-table">
                        <thead>
                            <tr>
                                <th>Modèle / Configuration</th>
                                <th>RMSE CV (5 plis)</th>
                                <th>RMSE (Test)</th>
                                <th>MAE (Test)</th>
                                <th>R² (Test)</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr>
                                <td><strong>Moyenne seule (Baseline)</strong></td>
                                <td>0,8595</td>
                                <td><span class="cs-metric-val">0,8293</span></td>
                                <td>0,5092</td>
                                <td><span class="cs-badge-neutral">Référence</span></td>
                            </tr>
                            <tr>
                                <td><strong>Régression linéaire (<code>nb_usagers</code> seul)</strong></td>
                                <td>0,6632</td>
                                <td><span class="cs-metric-val">0,6504</span></td>
                                <td>0,4115</td>
                                <td>38,5 %</td>
                            </tr>
                            <tr>
                                <td><strong>kNN (<code>k = 11</code>, var. continues std.)</strong></td>
                                <td>0,6413</td>
                                <td><span class="cs-metric-val">0,6203</span></td>
                                <td>0,3034</td>
                                <td>44,0 %</td>
                            </tr>
                            <tr>
                                <td><strong>Régression linéaire (18 variables R)</strong></td>
                                <td>0,6212</td>
                                <td><span class="cs-metric-val">0,6087</span></td>
                                <td>0,3177</td>
                                <td>46,1 %</td>
                            </tr>
                            <tr>
                                <td><strong>Random Forest (<code>n=300, d=10, mf=0,5</code>)</strong></td>
                                <td>0,6194</td>
                                <td><span class="cs-metric-val">0,5878</span></td>
                                <td>0,2911</td>
                                <td><span class="cs-badge-gain">49,8 %</span></td>
                            </tr>
                            <tr class="highlight-row">
                                <td><strong>XGBoost (<code>n=200, d=4, lr=0,10</code>)</strong></td>
                                <td>0,6059</td>
                                <td><span class="cs-metric-val">0,5792</span></td>
                                <td>0,2913</td>
                                <td><span class="cs-badge-gain">✓ 51,2 %</span></td>
                            </tr>
                        </tbody>
                    </table>
                </div>

                <div class="cs-figures-grid cs-figures-stack">
                    <div class="cs-figure-box">
                        <img src="assets/projects/accidents/ml_comparaison.png" alt="Comparaison ML RMSE et MAE">
                        <span class="cs-figure-caption">Volet Python ML — Erreurs RMSE et MAE brutes sur le jeu de test (n = 15 146)</span>
                    </div>
                    <div class="cs-figure-box">
                        <img src="assets/projects/accidents/ml_importance_xgb.png" alt="Importance par permutation XGBoost">
                        <span class="cs-figure-caption">Volet Python ML — Importance par permutation regroupée (XGBoost, Top 12)</span>
                    </div>
                </div>

                <ul>
                    <li><strong>Ablation &amp; confirmation métier :</strong> retirer totalement <code>saison</code> et <code>atm_label</code> améliore même légèrement <code>XGBoost</code> (<strong>RMSE = 0,5742, R² = 52,1 %</strong>), confirmant les tests de Wald HC3 de la partie R.</li>
                    <li><strong>Diagnostic stratifié des erreurs :</strong> les accidents à 1 usager (17,4 % du test) ont une erreur quasi nulle (<code>RMSE = 0,016</code>), tandis que les <strong>2,3 %</strong> d'accidents à 6 usagers ou plus (bus/cars) concentrent <strong>40,1 %</strong> de la SSE.</li>
                    <li><strong>Prolongement classification (<code>XGBClassifier</code>, <code>1</code> vs <code>2+</code> victimes) :</strong> <strong>ROC-AUC = 0,911</strong>, Accuracy = 85,4 % (seuil 0,50) ; au seuil optimisé CV <code>0,34</code> → <strong>Recall = 79,7 %</strong> (<code>F1 = 0,6771</code>).</li>
                </ul>

                <div class="cs-figures-grid cs-figures-stack">
                    <div class="cs-figure-box">
                        <img src="assets/projects/accidents/diag_modele.png" alt="Diagnostic des résidus">
                        <span class="cs-figure-caption">Volet R — Diagnostics de régression et validation des résidus</span>
                    </div>
                    <div class="cs-figure-box">
                        <img src="assets/projects/accidents/quanti_vma.png" alt="Régression VMA">
                        <span class="cs-figure-caption">Volet R — Vitesse Maximale Autorisée (VMA) vs Nombre de victimes</span>
                    </div>
                </div>

                <p><strong>2. Restitution Décisionnelle Power BI (2021–2025 — 5 pages interactives, <code>BAAC_DWH</code>) :</strong></p>
                <div class="cs-key-points">
                    <div class="cs-point-card">
                        <strong>📈 Volumes Consolidés (0 écart)</strong>
                        <p><strong>276 137</strong> accidents • <strong>633 262</strong> usagers • <strong>364 474</strong> victimes • <strong>17 114</strong> tués • <strong>96 351</strong> hospitalisés.</p>
                    </div>
                    <div class="cs-point-card">
                        <strong>🚨 Enseignements Clés BI</strong>
                        <p>La nuit éclairée divise la létalité par <strong>3,8</strong> (3,77 vs 14,41 tués / 100 acc.). En voiture, le taux de décès chute de <strong>20,79 %</strong> sans ceinture à <strong>1,68 %</strong> avec ceinture (biais de déclaration documenté).</p>
                    </div>
                </div>
                <div class="cs-figures-grid cs-figures-stack">
                    <div class="cs-figure-box">
                        <img src="assets/projects/accidents/powerbi_page1_vue_ensemble.png" alt="Power BI Vue d'ensemble 2021-2025">
                        <span class="cs-figure-caption">Volet BI (Page 1) — Vue d'ensemble 2021–2025 : KPIs, saisonnalité, heure et matrice de létalité</span>
                    </div>
                    <div class="cs-figure-box">
                        <img src="assets/projects/accidents/powerbi_page3_conditions_routes.png" alt="Power BI Conditions et Routes">
                        <span class="cs-figure-caption">Volet BI (Page 3) — Luminosité, météo, réseau routier et typologie de collision</span>
                    </div>
                </div>
            `,
            evidences: [
                {
                    comp: "C1 • Business Intelligence & Reporting Décisionnel",
                    text: "Entrepôt SQL Server en constellation (2021–2025, 1,9 M lignes), double ETL SSIS + Python API, table pont multi-voies (BRIDGE_ACCIDENT_LIEU), recette tripartite à 0 écart et tableau de bord Power BI interactif 5 pages (DAX)."
                },
                {
                    comp: "C2 • Exploration de Données & Modélisation Prédictive",
                    text: "Analyse statistique et spatiale complète sous R (stepAIC, HC3, Moran I, Geary C), puis benchmark ML Python rigoureux (kNN, Random Forest, XGBoost), étude d'ablation, importance par permutation et classification ROC-AUC = 0,911."
                },
                {
                    comp: "C3 • Architecture de Bases de Données & SQL Avancé",
                    text: "Rétroconception 3NF des fichiers BAAC (4 tables pivots + 28 REF_*), architecture 3 couches (STAGING / ODS / DWH), indexation des chargements incrémentaux et requêtes T-SQL d'audit qualité."
                }
            ]
        },
        en: {
            lead: "End-to-end capstone project on French road traffic accidents (BAAC / ONISR) across 3 integrated tracks: (1) statistical, econometric & spatial modeling in R (2024), (2) predictive Machine Learning & classification in Python, and (3) multi-year SQL Server / SSIS / Power BI platform (2021–2025).",
            context: `
                <p>Road safety is a critical public health priority. Conducted in partnership with Arsène Tognifode (BUT Data Science, University of Lille), this project leverages official <strong>BAAC / ONISR</strong> open data (<code>data.gouv.fr</code>) enriched with <strong>INSEE</strong> population figures across two scopes: <strong>50,486 continental crashes</strong> (2024, 94 departments) for statistical &amp; ML modeling, and <strong>5 consolidated years (2021–2025)</strong> for the Business Intelligence warehouse.</p>
                <div class="cs-key-points">
                    <div class="cs-point-card">
                        <strong>📊 Track 1 — Stats &amp; Spatial (R)</strong>
                        <p>Non-parametric hypothesis tests, multivariate linear regression (<code>stepAIC</code>, HC3 robust SEs), and departmental spatial autocorrelation (Moran's <em>I</em>, Geary's <em>C</em>).</p>
                    </div>
                    <div class="cs-point-card">
                        <strong>🤖 Track 2 — Data Mining &amp; ML (Python)</strong>
                        <p>Fair comparison (<code>kNN</code>, Random Forest, XGBoost) on the exact same R train/test split (<code>35,340 / 15,146</code>), ablation study, and severity classification extension.</p>
                    </div>
                    <div class="cs-point-card">
                        <strong>🏢 Track 3 — BI Warehouse &amp; ETL</strong>
                        <p>3-layer SQL Server stack (<code>STAGING → ODS → DWH</code>), dual <strong>SSIS + Python API</strong> ETL (276,137 crashes, 0 discrepancy), and <strong>5-page Power BI</strong> reporting suite.</p>
                    </div>
                </div>
            `,
            architecture: `
                <p>The four raw sources (<em>Characteristics, Locations, Vehicles, Users</em>) were reverse-engineered into a 3NF schema (data dictionary, MCD/MLD with <strong>28 <code>REF_*</code> lookup tables</strong>) and rebuilt as a <strong>Kimball constellation warehouse</strong> in SQL Server:</p>
                <ul>
                    <li><strong>3-Layer SQL Server Architecture:</strong> <code>BAAC_STAGING</code> (raw <code>NVARCHAR</code> DSA, idempotent per year) → <code>BAAC_ODS</code> (cleansed, typed, indexed) → <code>BAAC_DWH</code> (<strong>1,901,809 reconciled rows</strong>, <code>0</code> variance across all 4 axes).</li>
                    <li><strong>Kimball Constellation (7 dimensions + 2 facts):</strong> <code>FAIT_ACCIDENT</code> (crash grain: <strong>276,137</strong> rows), <code>FAIT_VICTIME</code> (person grain: <strong>633,262</strong> rows), sentinel members <code>tk_* = -1</code> eliminating <code>NULL</code> FKs for hit-and-runs/pedestrians.</li>
                    <li><strong><code>BRIDGE_ACCIDENT_LIEU</code> Bridge Table (2023+):</strong> handles ~28.8% multi-road intersection crashes with Kimball weighting (<code>poids_lieu = 1 / nb_lieux</code>) plus a deterministic primary-road rule on <code>FAIT_ACCIDENT</code> (strictly additive KPIs in Power BI).</li>
                    <li><strong>Dual Harmonized ETL:</strong> <strong>5 SSIS packages</strong> (full &amp; incremental <code>.dtsx</code>) + automated <strong>Python pipeline</strong> (<code>data.gouv.fr</code> API v2, incident recovery, transactional ODS → DWH loader).</li>
                </ul>
                <div class="cs-figure-box">
                    <img src="assets/projects/accidents/modele_decisionnel.png" alt="Dimensional Data Warehouse Schema">
                    <span class="cs-figure-caption">Kimball Constellation Schema: FAIT_ACCIDENT, FAIT_VICTIME, and shared dimensions (BAAC 2021–2025 warehouse)</span>
                </div>
            `,
            methodology: `
                <p>A unified methodology ensured strict parity across R, Python, and SQL Server:</p>
                <ul>
                    <li><strong>Statistical &amp; Spatial Analytics (R — 2024):</strong> contextual imputations with zero dropped crashes (<code>n = 50,486</code>), Wilcoxon, Kruskal-Wallis, χ² / Cramér's V tests, <code>stepAIC</code> OLS with <strong>HC3</strong> robust errors &amp; Wald tests. Queen-contiguity spatial autocorrelation (<code>474</code> links, 94 departments): <strong>Moran's I = 0.235</strong> (<em>p = 1.7×10⁻⁴</em>) and <strong>Geary's C = 0.764</strong>, completely absorbed in model residuals (<strong>I = 0.014</strong>, <em>p = 0.71</em>).</li>
                    <li><strong>Data Mining &amp; ML (Python — <code>Data_mining.ipynb</code>):</strong> leak-free 5-fold CV (<code>18</code> features → <code>34</code> cols, <code>StandardScaler</code> only on continuous vars for <code>kNN</code>), tuned <code>kNN</code> (<code>k=11</code>), <code>Random Forest</code> (<code>300</code> trees, <code>d=10</code>, <code>mf=0.5</code>), and <code>XGBoost</code> (<code>200</code> trees, <code>d=4</code>, <code>lr=0.10</code>). Grouped permutation importance (10 repeats) and ablation study.</li>
                    <li><strong>Operational Classification Extension (Python — <code>Classification_gravite.ipynb</code>):</strong> binary alert-level modeling (<code>1</code> vs <code>2+</code> victims using <code>XGBClassifier</code>) with CV-tuned decision threshold for emergency dispatch sizing.</li>
                    <li><strong>Reconciliation &amp; BI (SQL Server &amp; Power BI):</strong> tripartite <code>STG / ODS / DWH</code> audit (<code>05_recette_tripartite_STG_ODS_DWH.sql</code> → <code>0</code> variance), custom DAX measures, JSON theme, and <code>REF_DEPARTEMENTS.csv</code> mapping (107 departments &amp; overseas territories).</li>
                </ul>
                <div class="cs-figure-box">
                    <img src="assets/projects/accidents/carte_residus.png" alt="Departmental Mean Residual Map">
                    <span class="cs-figure-caption">R Track — Linear model mean residual by department (Moran's I = 0.014, p = 0.71: spatial autocorrelation fully absorbed)</span>
                </div>
                <details class="cs-accordion">
                    <summary class="cs-accordion-summary">💻 View R Implementation Snippet: Model Selection (stepAIC) &amp; Robust HC3 Errors</summary>
                    <div class="cs-accordion-content">
                        <pre class="cs-code-block"><code><span class="cs-code-comment"># 1. Full linear model estimation &amp; stepwise AIC variable selection</span>
<span class="cs-code-keyword">mod_full</span> &lt;- <span class="cs-code-func">lm</span>(nb_victimes ~ . , <span class="cs-code-keyword">data</span> = train_set)
<span class="cs-code-keyword">mod_optimal</span> &lt;- MASS::<span class="cs-code-func">stepAIC</span>(mod_full, direction = <span class="cs-code-string">"both"</span>, trace = <span class="cs-code-keyword">FALSE</span>)

<span class="cs-code-comment"># 2. Heteroskedasticity correction via HC3 robust covariance matrix (sandwich)</span>
<span class="cs-code-keyword">cov_hc3</span> &lt;- sandwich::<span class="cs-code-func">vcovHC</span>(mod_optimal, type = <span class="cs-code-string">"HC3"</span>)
<span class="cs-code-keyword">robust_test</span> &lt;- lmtest::<span class="cs-code-func">coeftest</span>(mod_optimal, vcov = cov_hc3)

<span class="cs-code-comment"># 3. Out-of-sample evaluation on hold-out test set (n = 15,146)</span>
<span class="cs-code-keyword">pred_test</span> &lt;- <span class="cs-code-func">predict</span>(mod_optimal, newdata = test_set)
<span class="cs-code-keyword">rmse_test</span> &lt;- <span class="cs-code-func">sqrt</span>(<span class="cs-code-func">mean</span>((test_set$nb_victimes - pred_test)^<span class="cs-code-number">2</span>))
<span class="cs-code-keyword">mae_test</span>  &lt;- <span class="cs-code-func">mean</span>(<span class="cs-code-func">abs</span>(test_set$nb_victimes - pred_test))</code></pre>
                        <p class="cs-accordion-note"><strong>💡 Econometric insight:</strong> Following homoskedasticity rejection (Breusch-Pagan test, <em>BP = 12,969</em>), HC3 robust standard errors adjust inference without biasing OLS point estimates. Controlling for users involved and vehicle types, season shows no independent effect (HC3 Wald test: <em>p = 0.73</em>).</p>
                    </div>
                </details>
            `,
            results: `
                <p><strong>1. Regression Benchmark (R &amp; Python ML) — Shared Test Set (<em>n = 15,146</em> crashes):</strong></p>
                <div class="cs-table-container">
                    <table class="cs-benchmark-table">
                        <thead>
                            <tr>
                                <th>Model / Configuration</th>
                                <th>CV RMSE (5-fold)</th>
                                <th>Test RMSE</th>
                                <th>Test MAE</th>
                                <th>Test R²</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr>
                                <td><strong>Mean Baseline</strong></td>
                                <td>0.8595</td>
                                <td><span class="cs-metric-val">0.8293</span></td>
                                <td>0.5092</td>
                                <td><span class="cs-badge-neutral">Baseline</span></td>
                            </tr>
                            <tr>
                                <td><strong>Linear Regression (<code>nb_usagers</code> only)</strong></td>
                                <td>0.6632</td>
                                <td><span class="cs-metric-val">0.6504</span></td>
                                <td>0.4115</td>
                                <td>38.5%</td>
                            </tr>
                            <tr>
                                <td><strong>kNN (<code>k = 11</code>, std. continuous)</strong></td>
                                <td>0.6413</td>
                                <td><span class="cs-metric-val">0.6203</span></td>
                                <td>0.3034</td>
                                <td>44.0%</td>
                            </tr>
                            <tr>
                                <td><strong>Linear Regression (18 R features)</strong></td>
                                <td>0.6212</td>
                                <td><span class="cs-metric-val">0.6087</span></td>
                                <td>0.3177</td>
                                <td>46.1%</td>
                            </tr>
                            <tr>
                                <td><strong>Random Forest (<code>n=300, d=10, mf=0.5</code>)</strong></td>
                                <td>0.6194</td>
                                <td><span class="cs-metric-val">0.5878</span></td>
                                <td>0.2911</td>
                                <td><span class="cs-badge-gain">49.8%</span></td>
                            </tr>
                            <tr class="highlight-row">
                                <td><strong>XGBoost (<code>n=200, d=4, lr=0.10</code>)</strong></td>
                                <td>0.6059</td>
                                <td><span class="cs-metric-val">0.5792</span></td>
                                <td>0.2913</td>
                                <td><span class="cs-badge-gain">✓ 51.2%</span></td>
                            </tr>
                        </tbody>
                    </table>
                </div>

                <div class="cs-figures-grid cs-figures-stack">
                    <div class="cs-figure-box">
                        <img src="assets/projects/accidents/ml_comparaison.png" alt="ML Benchmark RMSE and MAE">
                        <span class="cs-figure-caption">Python ML Track — Raw test RMSE and MAE across baselines, OLS, and ML models (n = 15,146)</span>
                    </div>
                    <div class="cs-figure-box">
                        <img src="assets/projects/accidents/ml_importance_xgb.png" alt="XGBoost Permutation Importance">
                        <span class="cs-figure-caption">Python ML Track — Grouped permutation importance (XGBoost, Top 12 features)</span>
                    </div>
                </div>

                <ul>
                    <li><strong>Ablation confirms econometrics:</strong> dropping <code>saison</code> and <code>atm_label</code> slightly improves <code>XGBoost</code> (<strong>RMSE = 0.5742, R² = 52.1%</strong>), matching the R HC3 Wald test findings.</li>
                    <li><strong>Stratified error diagnosis:</strong> single-user crashes (17.4% of test) achieve near-zero error (<code>RMSE = 0.016</code>), while <strong>2.3%</strong> of crashes with 6+ users (buses/coaches) drive <strong>40.1%</strong> of total SSE.</li>
                    <li><strong>Classification extension (<code>XGBClassifier</code>, <code>1</code> vs <code>2+</code> victims):</strong> <strong>ROC-AUC = 0.911</strong>, Accuracy = 85.4% (threshold 0.50); CV-tuned threshold <code>0.34</code> → <strong>Recall = 79.7%</strong> (<code>F1 = 0.6771</code>).</li>
                </ul>

                <div class="cs-figures-grid cs-figures-stack">
                    <div class="cs-figure-box">
                        <img src="assets/projects/accidents/diag_modele.png" alt="Model diagnostic plots">
                        <span class="cs-figure-caption">R Track — Statistical regression diagnostics &amp; residual assumptions testing</span>
                    </div>
                    <div class="cs-figure-box">
                        <img src="assets/projects/accidents/quanti_vma.png" alt="Speed limit vs casualties">
                        <span class="cs-figure-caption">R Track — Empirical relationship between Speed Limit (VMA) and casualty count</span>
                    </div>
                </div>

                <p><strong>2. Power BI Executive Reporting (2021–2025 — 5 interactive pages, <code>BAAC_DWH</code>):</strong></p>
                <div class="cs-key-points">
                    <div class="cs-point-card">
                        <strong>📈 Reconciled Totals (0 variance)</strong>
                        <p><strong>276,137</strong> crashes • <strong>633,262</strong> users • <strong>364,474</strong> victims • <strong>17,114</strong> fatalities • <strong>96,351</strong> hospitalized.</p>
                    </div>
                    <div class="cs-point-card">
                        <strong>🚨 Key BI Insights</strong>
                        <p>Street lighting cuts nighttime lethality by <strong>3.8×</strong> (3.77 vs 14.41 fatalities / 100 crashes). In cars, lethality drops from <strong>20.79%</strong> unbelted to <strong>1.68%</strong> belted (reporting bias documented).</p>
                    </div>
                </div>
                <div class="cs-figures-grid cs-figures-stack">
                    <div class="cs-figure-box">
                        <img src="assets/projects/accidents/powerbi_page1_vue_ensemble.png" alt="Power BI Overview 2021-2025">
                        <span class="cs-figure-caption">BI Track (Page 1) — 2021–2025 Executive Overview: KPIs, monthly/hourly trends &amp; lethality matrix</span>
                    </div>
                    <div class="cs-figure-box">
                        <img src="assets/projects/accidents/powerbi_page3_conditions_routes.png" alt="Power BI Conditions & Roads">
                        <span class="cs-figure-caption">BI Track (Page 3) — Lighting, weather, road network &amp; collision lethality breakdown</span>
                    </div>
                </div>
            `,
            evidences: [
                {
                    comp: "C1 • Business Intelligence & Executive Reporting",
                    text: "SQL Server Kimball constellation warehouse (2021–2025, 1.9M rows), dual SSIS + Python API ETL, multi-road bridge table (BRIDGE_ACCIDENT_LIEU), zero-variance reconciliation, and 5-page Power BI dashboard (DAX)."
                },
                {
                    comp: "C2 • Exploratory Data Analysis & Predictive Machine Learning",
                    text: "End-to-end R statistical & spatial modeling (stepAIC, HC3, Moran's I, Geary's C) paired with leak-free Python ML benchmarking (kNN, Random Forest, XGBoost), ablation study, permutation importance, and ROC-AUC = 0.911 classifier."
                },
                {
                    comp: "C3 • Relational Database Architecture & Advanced SQL",
                    text: "3NF reverse-engineering of BAAC files (4 core entities + 28 REF_* lookup tables), 3-layer STAGING/ODS/DWH design, incremental loading indexes, and T-SQL data quality audits."
                }
            ]
        }
    },

    2: {
        fr: {
            lead: "🚧 Projet en cours de développement — Pipeline d'analyse exploratoire et de scoring financier (Support Vector Machines) sur le jeu de données LendingClub. L'étude complète et le dépôt GitHub seront publiés prochainement.",
            context: `
                <p><em>Statut : En cours de réalisation (publication prévue prochainement).</em></p>
                <p>Ce projet personnel vise à concevoir un pipeline complet d'évaluation du risque de défaut de crédit à partir du jeu de données public LendingClub, afin d'appliquer les méthodes d'apprentissage supervisé (SVM) à une problématique financière réelle.</p>
                <div class="cs-key-points">
                    <div class="cs-point-card">
                        <strong>🚧 Statut Actuel</strong>
                        <p>Préparation des données et implémentation du pipeline en cours sous R (tidyverse). Les résultats définitifs et graphiques seront publiés dès finalisation.</p>
                    </div>
                    <div class="cs-point-card">
                        <strong>⚖️ Enjeu Métier Visé</strong>
                        <p>Arbitrer le seuil de décision selon le coût asymétrique des faux positifs (prêt accordé à un emprunteur défaillant) et des faux négatifs.</p>
                    </div>
                </div>
            `,
            architecture: `
                <p>Architecture prévue du pipeline de données sous R (tidyverse) :</p>
                <ul>
                    <li><strong>Audit et Nettoyage :</strong> Traitement des ratios d'endettement (DTI), durées d'emploi et imputation des valeurs manquantes.</li>
                    <li><strong>Feature Engineering :</strong> Construction d'indicateurs composites croisant montant du prêt, taux d'intérêt et historique de crédit.</li>
                    <li><strong>Mise à l'échelle & Séparation :</strong> Standardisation des variables numériques et découpage stratifié Train / Test (80/20).</li>
                </ul>
            `,
            methodology: `
                <p>Approche de modélisation prévue avec les <strong>Support Vector Machines (SVM)</strong> :</p>
                <ul>
                    <li><strong>Exploration du Noyau Radial (RBF Kernel) :</strong> Modélisation des frontières de décision non linéaires entre profils sains et risqués.</li>
                    <li><strong>Validation Croisée :</strong> Optimisation des hyperparamètres (<em>C</em> et <em>gamma</em>) sur grille par validation croisée.</li>
                    <li><strong>Courbes ROC & Precision-Recall :</strong> Calibration du seuil de coupure selon la fonction de coût financière.</li>
                </ul>
            `,
            results: `
                <p><strong>⏳ Résultats à venir (To Be Displayed) :</strong> Ce projet est en cours de réalisation. Les métriques finales (AUC-ROC, matrice de confusion, graphiques d'évaluation) ainsi que le lien direct vers le dépôt GitHub complet seront affichés ici dès la fin du développement.</p>
            `,
            evidences: [
                {
                    comp: "C2 • Exploration de Données & Modélisation Prédictive",
                    text: "Projet personnel en cours visant à mettre en pratique la classification SVM non linéaire, la validation croisée et l'évaluation ROC-AUC sous R."
                },
                {
                    comp: "C4 • Communication Scientifique & Restitution Métier",
                    text: "Documentation transparente de la feuille de route analytique avant publication finale des livrables."
                }
            ]
        },
        en: {
            lead: "🚧 Project Currently in Development — Exploratory analytics and credit default scoring pipeline (Support Vector Machines) on the LendingClub dataset. Full case study, benchmarks, and GitHub repository coming soon.",
            context: `
                <p><em>Status: Work in progress (to be published soon).</em></p>
                <p>This personal project aims to build an end-to-end credit default risk scoring pipeline on public LendingClub loan microdata, applying supervised machine learning (SVM) to asymmetric financial risk decisions.</p>
                <div class="cs-key-points">
                    <div class="cs-point-card">
                        <strong>🚧 Current Status</strong>
                        <p>Pipeline implementation and exploratory workflow currently underway in R (tidyverse). Verified benchmarks and plots will be published upon completion.</p>
                    </div>
                    <div class="cs-point-card">
                        <strong>⚖️ Target Business Challenge</strong>
                        <p>Calibrate classification thresholds around asymmetric loss costs between approving a defaulting borrower and rejecting a qualified applicant.</p>
                    </div>
                </div>
            `,
            architecture: `
                <p>Planned R (tidyverse) data preprocessing architecture:</p>
                <ul>
                    <li><strong>Data Cleansing:</strong> Parsing debt-to-income (DTI) ratios, credit history length, and handling missing fields.</li>
                    <li><strong>Feature Engineering:</strong> Creating solvency indicators across loan amount, interest grade, and credit utilization.</li>
                    <li><strong>Scaling &amp; Splitting:</strong> Standardizing numeric predictors and applying stratified 80/20 Train/Test splitting.</li>
                </ul>
            `,
            methodology: `
                <p>Planned modeling approach using <strong>Support Vector Machines (SVM)</strong>:</p>
                <ul>
                    <li><strong>RBF Kernel Exploration:</strong> Capturing non-linear risk decision boundaries in high-dimensional financial feature spaces.</li>
                    <li><strong>Cross-Validation Tuning:</strong> Grid-search optimization of regularization <em>C</em> and Gaussian kernel width <em>gamma</em>.</li>
                    <li><strong>ROC &amp; Precision-Recall Calibration:</strong> Evaluating threshold trade-offs directly aligned with credit risk costs.</li>
                </ul>
            `,
            results: `
                <p><strong>⏳ Results Coming Soon (To Be Displayed):</strong> This project is actively in progress. Final out-of-sample evaluation metrics (ROC-AUC, confusion matrix, diagnostic charts) and the dedicated GitHub repository link will be published here once completed.</p>
            `,
            evidences: [
                {
                    comp: "C2 • Exploratory Data Analysis & Predictive Machine Learning",
                    text: "Ongoing personal project applying non-linear SVM classification, hyperparameter tuning, and ROC-AUC evaluation in R."
                },
                {
                    comp: "C4 • Quantitative Communication & Stakeholder Alignment",
                    text: "Transparent roadmap documenting problem framing and planned evaluation methodology prior to final release."
                }
            ]
        }
    },

    3: {
        fr: {
            lead: "Conception complète, normalisation relationnelle 3FN et requêtage analytique avancé sous PostgreSQL pour le système d'information d'une compagnie aérienne (AEROLINE).",
            context: `
                <p>Les compagnies aériennes gèrent des volumes de flux transactionnels intenses : réservations instantanées, gestion des équipages, planification des appareils et billetterie. Ce projet universitaire SAE avait pour mission de concevoir de zéro une architecture de base de données relationnelle robuste, normalisée et exempte de toute redondance.</p>
                <div class="cs-key-points">
                    <div class="cs-point-card">
                        <strong>🎯 Défi de Modélisation</strong>
                        <p>Élaborer un Modèle Conceptuel (MCD) respectant des règles de gestion complexes (rotations, escales, habilitations des pilotes, statuts passagers).</p>
                    </div>
                    <div class="cs-point-card">
                        <strong>🛡️ Intégrité & Résistance</strong>
                        <p>Garantir l'absence stricte d'incohérences (double réservation de siège, vol sans commandant de bord) via des contraintes relationnelles fortes.</p>
                    </div>
                </div>
            `,
            architecture: `
                <p>La conception a suivi une démarche formelle et rigoureuse selon la méthode Merise :</p>
                <ul>
                    <li><strong>Dictionnaire de Données & Règles de Gestion :</strong> Définition exhaustive des entités, domaines et dépendances fonctionnelles.</li>
                    <li><strong>Modèle Conceptuel de Données (MCD) :</strong> Structuration de plus de 10 entités (Avion, Vol, Escale, Pilote, Réservation, Passager, etc.) avec cardinalités précises.</li>
                    <li><strong>Passage au Modèle Logique (MLD) :</strong> Normalisation stricte en 3ème Forme Normale (3FN) éliminant toute dépendance transitive.</li>
                    <li><strong>Schéma Physique sous PostgreSQL :</strong> Définition des types, clés primaires composites, clés étrangères avec clauses d'intégrité (ON DELETE RESTRICT/CASCADE) et contraintes CHECK.</li>
                </ul>
                <div class="cs-figures-grid">
                    <div class="cs-figure-box" style="grid-column: 1 / -1;">
                        <img src="assets/projects/sql/mcd.png" alt="Diagramme UML et Modèle Conceptuel AEROLINE">
                        <span class="cs-figure-caption">Modèle Conceptuel & Diagramme UML du système d'information AEROLINE (12+ entités & cardinalités)</span>
                    </div>
                </div>
            `,
            methodology: `
                <p>Le développement SQL a mobilisé les techniques analytiques et d'optimisation les plus avancées :</p>
                <ul>
                    <li><strong>Requêtes Analytiques Complexes :</strong> Jointures multi-tables, calcul de taux d'occupation des appareils et agrégations financières par vol.</li>
                    <li><strong>Fonctions de Fenêtrage (Window Functions) :</strong> Utilisation de <code>RANK()</code>, <code>DENSE_RANK()</code>, <code>OVER (PARTITION BY ... ORDER BY ...)</code> pour classer les trajets les plus rentables.</li>
                    <li><strong>Expressions de Table Communes (CTE) :</strong> Structuration modulaire des requêtes pour faciliter la lisibilité et la maintenance applicative.</li>
                    <li><strong>Optimisation des Performances :</strong> Analyse des plans d'exécution avec <code>EXPLAIN ANALYZE</code> et création d'index B-Tree ciblés pour diviser les temps de réponse sur les recherches de billets.</li>
                </ul>
                <details class="cs-accordion">
                    <summary class="cs-accordion-summary">💻 Voir l'extrait SQL PostgreSQL : CTE & Window Functions (Taux d'occupation des vols)</summary>
                    <div class="cs-accordion-content">
                        <pre class="cs-code-block"><code><span class="cs-code-keyword">WITH</span> flight_occupancy <span class="cs-code-keyword">AS</span> (
    <span class="cs-code-keyword">SELECT</span>
        v.id_vol,
        v.ref_vol,
        ta.nb_sieges,
        <span class="cs-code-func">COUNT</span>(b.id_billet) <span class="cs-code-keyword">AS</span> billets_valides,
        <span class="cs-code-func">ROUND</span>(100.0 * <span class="cs-code-func">COUNT</span>(b.id_billet) / ta.nb_sieges, 2) <span class="cs-code-keyword">AS</span> taux_remplissage
    <span class="cs-code-keyword">FROM</span> vol v
    <span class="cs-code-keyword">JOIN</span> avion a <span class="cs-code-keyword">ON</span> v.id_avion = a.id_avion
    <span class="cs-code-keyword">JOIN</span> type_avion ta <span class="cs-code-keyword">ON</span> a.code_type = ta.code_type
    <span class="cs-code-keyword">LEFT JOIN</span> billet b <span class="cs-code-keyword">ON</span> v.id_vol = b.id_vol <span class="cs-code-keyword">AND</span> b.validation = <span class="cs-code-keyword">TRUE</span>
    <span class="cs-code-keyword">GROUP BY</span> v.id_vol, v.ref_vol, ta.nb_sieges
)
<span class="cs-code-keyword">SELECT</span>
    *,
    <span class="cs-code-func">DENSE_RANK</span>() <span class="cs-code-keyword">OVER</span> (<span class="cs-code-keyword">ORDER BY</span> taux_remplissage <span class="cs-code-keyword">DESC</span>) <span class="cs-code-keyword">AS</span> rang_rentabilite
<span class="cs-code-keyword">FROM</span> flight_occupancy;</code></pre>
                    </div>
                </details>
            `,
            results: `
                <p>Le système AEROLINE a validé l'ensemble des jeux d'essais transactionnels et analytiques, prouvant la fiabilité intégrale de l'architecture.</p>
                <div class="cs-key-points">
                    <div class="cs-point-card">
                        <strong>⚡ Performance & Fiabilité</strong>
                        <p>Temps d'exécution des requêtes analytiques de reporting optimisés sous la barre des 15 ms sur des jeux de données simulés volumineux.</p>
                    </div>
                    <div class="cs-point-card">
                        <strong>📑 Documentation Complète</strong>
                        <p>Dossier technique d'architecture comprenant MCD graphique, scripts SQL commentés et guide des requêtes analytiques décisionnelles.</p>
                    </div>
                </div>
            `,
            evidences: [
                {
                    comp: "C3 • Architecture de Bases de Données & SQL Avancé",
                    text: "Conception complète de MCD/MLD normalisés (3FN), implémentation de contraintes d'intégrité relationnelle sous PostgreSQL, indexation et requêtage analytique de pointe (Window Functions, CTE, vues matérialisées)."
                },
                {
                    comp: "C4 • Communication Scientifique & Restitution Métier",
                    text: "Rédaction d'une documentation technique claire, schémas relationnels commentés et restitution didactique des choix d'architecture logicielle."
                }
            ]
        },
        en: {
            lead: "Comprehensive database architecture, 3NF relational normalization, and advanced analytical SQL querying under PostgreSQL for airline management (AEROLINE).",
            context: `
                <p>Commercial airlines handle critical, concurrent transactional streams: real-time ticketing, crew scheduling, aircraft maintenance rotations, and passenger boarding. This academic project designed a bulletproof, normalized relational database engine from scratch.</p>
                <div class="cs-key-points">
                    <div class="cs-point-card">
                        <strong>🎯 Architectural Challenge</strong>
                        <p>Establish a conceptual schema (ERD/MCD) enforcing strict operational logic (layovers, multi-pilot flight crew certification, seat allocations).</p>
                    </div>
                    <div class="cs-point-card">
                        <strong>🛡️ Data Integrity Guarantee</strong>
                        <p>Eliminate data anomalies (double bookings, unscheduled flights, orphan records) through rigorous relational foreign key constraints.</p>
                    </div>
                </div>
            `,
            architecture: `
                <p>The schema was engineered following formal database design principles (Merise methodology):</p>
                <ul>
                    <li><strong>Data Dictionary & Business Rules:</strong> Cataloged functional dependencies, data domains, and entity constraints.</li>
                    <li><strong>Conceptual Data Model (ERD/MCD):</strong> Structured 10+ core entities (Aircraft, Flight, Layover, Crew, Booking, Passenger, Ticket) with exact cardinalities.</li>
                    <li><strong>Logical Model Normalization:</strong> Enforced Third Normal Form (3NF) to systematically eradicate transitive redundancies.</li>
                    <li><strong>Physical DDL on PostgreSQL:</strong> Deployed schemas with primary keys, indexes, foreign key cascades, and domain CHECK rules.</li>
                </ul>
                <div class="cs-figures-grid">
                    <div class="cs-figure-box" style="grid-column: 1 / -1;">
                        <img src="assets/projects/sql/mcd.png" alt="AEROLINE UML Relational Diagram">
                        <span class="cs-figure-caption">AEROLINE Conceptual Data Model &amp; UML Schema (12+ normalized entities and cardinalities)</span>
                    </div>
                </div>
            `,
            methodology: `
                <p>SQL implementation leveraged high-performance analytics and optimization techniques:</p>
                <ul>
                    <li><strong>Complex Analytical Queries:</strong> Multi-join aggregation of flight load factors, fuel margins, and revenue per route.</li>
                    <li><strong>Advanced Window Functions:</strong> Leveraged <code>RANK()</code>, <code>LEAD()</code>, and <code>PARTITION BY</code> clauses to analyze passenger travel frequency and booking dynamics.</li>
                    <li><strong>Common Table Expressions (CTE):</strong> Modularized multi-stage query execution for maintainable analytics pipelines.</li>
                    <li><strong>Query Optimization:</strong> Analyzed execution plans with <code>EXPLAIN ANALYZE</code> and applied targeted B-Tree indexes to accelerate high-frequency searches.</li>
                </ul>
                <details class="cs-accordion">
                    <summary class="cs-accordion-summary">💻 View PostgreSQL Snippet: CTE &amp; Window Functions (Flight Load Factor Ranking)</summary>
                    <div class="cs-accordion-content">
                        <pre class="cs-code-block"><code><span class="cs-code-keyword">WITH</span> flight_occupancy <span class="cs-code-keyword">AS</span> (
    <span class="cs-code-keyword">SELECT</span>
        v.id_vol,
        v.ref_vol,
        ta.nb_sieges,
        <span class="cs-code-func">COUNT</span>(b.id_billet) <span class="cs-code-keyword">AS</span> valid_tickets,
        <span class="cs-code-func">ROUND</span>(100.0 * <span class="cs-code-func">COUNT</span>(b.id_billet) / ta.nb_sieges, 2) <span class="cs-code-keyword">AS</span> load_factor_pct
    <span class="cs-code-keyword">FROM</span> vol v
    <span class="cs-code-keyword">JOIN</span> avion a <span class="cs-code-keyword">ON</span> v.id_avion = a.id_avion
    <span class="cs-code-keyword">JOIN</span> type_avion ta <span class="cs-code-keyword">ON</span> a.code_type = ta.code_type
    <span class="cs-code-keyword">LEFT JOIN</span> billet b <span class="cs-code-keyword">ON</span> v.id_vol = b.id_vol <span class="cs-code-keyword">AND</span> b.validation = <span class="cs-code-keyword">TRUE</span>
    <span class="cs-code-keyword">GROUP BY</span> v.id_vol, v.ref_vol, ta.nb_sieges
)
<span class="cs-code-keyword">SELECT</span>
    *,
    <span class="cs-code-func">DENSE_RANK</span>() <span class="cs-code-keyword">OVER</span> (<span class="cs-code-keyword">ORDER BY</span> load_factor_pct <span class="cs-code-keyword">DESC</span>) <span class="cs-code-keyword">AS</span> occupancy_rank
<span class="cs-code-keyword">FROM</span> flight_occupancy;</code></pre>
                    </div>
                </details>
            `,
            results: `
                <p>The AEROLINE database passed all ACID transaction tests and high-volume analytical simulations with complete referential stability.</p>
                <div class="cs-key-points">
                    <div class="cs-point-card">
                        <strong>⚡ Sub-15ms Query Speed</strong>
                        <p>Optimized execution plans across high-density simulated flight schedules with targeted indexing and precomputed views.</p>
                    </div>
                    <div class="cs-point-card">
                        <strong>📑 Architecture Deliverables</strong>
                        <p>Comprehensive engineering technical dossier featuring ER diagrams, commented SQL scripts, and analytical documentation.</p>
                    </div>
                </div>
            `,
            evidences: [
                {
                    comp: "C3 • Relational Database Architecture & Advanced SQL",
                    text: "Complete end-to-end 3NF normalized schema design, PostgreSQL implementation with relational integrity constraints, index optimization, and advanced analytical SQL (Window Functions, CTEs)."
                },
                {
                    comp: "C4 • Quantitative Communication & Stakeholder Alignment",
                    text: "Thorough architectural documentation, annotated database diagrams, and structured technical reporting."
                }
            ]
        }
    },

    4: {
        fr: {
            lead: "Conception d'un rapport décisionnel multi-pages sous Power BI (thème sombre sur mesure) combinant ETL Power Query (M), mesures DAX, matrices hiérarchiques conditionnelles, Treemaps et filtrage dynamique.",
            context: `
                <p>Pour piloter simultanément le portefeuille clients, la masse salariale et la criticité opérationnelle sur plusieurs départements (<em>Operações, Financeiro, Comercial, Administrativo, Logística</em>), ce tableau de bord Power BI consolide les données contractuelles et RH en indicateurs exécutifs immédiatement exploitables.</p>
                <div class="cs-key-points">
                    <div class="cs-point-card">
                        <strong>🎯 Suivi Exécutif & RH</strong>
                        <p>Suivi consolidé de 321 clients actifs, d'une valeur annuelle globale de <strong>R$ 80.4M</strong> et d'une masse salariale de <strong>R$ 12.1M</strong>.</p>
                    </div>
                    <div class="cs-point-card">
                        <strong>⚡ Filtrage Dynamique Multi-Axes</strong>
                        <p>Croisement instantané par période (curseur annuel 1900–2020), par département, par statut (<em>Efetivo vs Terceiro</em>) et par criticité.</p>
                    </div>
                </div>
            `,
            architecture: `
                <p>Le modèle analytique repose sur une architecture en étoile alimentée par des transformations automatisées :</p>
                <ul>
                    <li><strong>Préparation & Nettoyage (Power Query M) :</strong> Harmonisation des dates d'embauche, normalisation des départements et typage des montants contractuels et salariaux.</li>
                    <li><strong>Mesures DAX & Classement Dynamique :</strong> Calcul de la valeur annuelle totale, du panier moyen (<em>Valor Médio</em>), de la répartition des effectifs et identification dynamique du client à plus forte valeur (<code>TOPN</code> / mesures DAX).</li>
                    <li><strong>Identité Visuelle & Thème JSON :</strong> Application d'un thème sombre personnalisé cohérent avec branding d'entreprise intégré.</li>
                </ul>
            `,
            methodology: `
                <p>Le rapport se décline en deux vues complémentaires facilitant le passage de la synthèse globale à l'analyse granulaire :</p>
                <ul>
                    <li><strong>Vue Générale (Executive Overview) :</strong> Synthèse par département, cartes KPI, histogramme empilé de criticité, répartition <em>Efetivo / Terceiro</em> (46,75 % / 53,25 %) et série mensuelle des recrutements par niveau hiérarchique.</li>
                    <li><strong>Vue Analytique & Drill-down :</strong> Curseur de plage d'années, segments à cases à cocher par pôle, Treemap de hiérarchie (<em>Coordenador, Analista, Gerente, Diretor</em>) et matrice dépliable avec barres de données et alertes couleur conditionnelles.</li>
                </ul>
            `,
            results: `
                <p>Les deux vues offrent un pilotage complet et visuel, permettant d'isoler immédiatement les écarts de valeur moyenne et de criticité selon chaque département :</p>
                <div class="cs-figures-grid">
                    <div class="cs-figure-box">
                        <img src="assets/projects/powerbi/dashboard_overview.jpg" alt="Vue globale Power BI Seppirus">
                        <span class="cs-figure-caption">Vue Exécutive : KPIs globaux (R$ 80.4M / R$ 12.1M), répartition par pôle, criticité et saisonnalité mensuelle</span>
                    </div>
                    <div class="cs-figure-box">
                        <img src="assets/projects/powerbi/dashboard_drillthrough.jpg" alt="Vue Analytique Matrice et Treemap">
                        <span class="cs-figure-caption">Vue Analytique : matrice conditionnelle dépliable, Treemap par niveau, segments dynamiques et top client</span>
                    </div>
                </div>
            `,
            evidences: [
                {
                    comp: "C1 • Business Intelligence & Reporting Décisionnel",
                    text: "Maîtrise avancée de Power BI Desktop : thèmes visuels sur mesure, mesures DAX, matrices hiérarchiques avec mise en forme conditionnelle, Treemaps et segments interactifs."
                },
                {
                    comp: "C4 • Communication Scientifique & Restitution Métier",
                    text: "Structuration claire d'indicateurs financiers et RH pour permettre une lecture exécutive immédiate sans surcharge cognitive."
                }
            ]
        },
        en: {
            lead: "Multi-page Power BI executive reporting suite featuring custom dark-mode branding, Power Query (M) ETL pipelines, DAX KPI modeling, conditional hierarchical matrices, Treemaps, and dynamic cross-filtering.",
            context: `
                <p>To monitor client portfolio value, workforce distribution, and operational criticality simultaneously across five departments (<em>Operações, Financeiro, Comercial, Administrativo, Logística</em>), this Power BI solution turns multi-table corporate records into an intuitive decision-support interface.</p>
                <div class="cs-key-points">
                    <div class="cs-point-card">
                        <strong>🎯 Executive & Workforce KPIs</strong>
                        <p>Consolidated tracking across 321 active clients, <strong>R$ 80.4M</strong> in total annual contract value, and <strong>R$ 12.1M</strong> in total payroll.</p>
                    </div>
                    <div class="cs-point-card">
                        <strong>⚡ Interactive Cross-Filtering</strong>
                        <p>Instant slicing by year range (1900–2020), business area, workforce type (<em>Efetivo vs. Terceiro</em>), and criticality status.</p>
                    </div>
                </div>
            `,
            architecture: `
                <p>The analytical layer was built on clean semantic modeling and repeatable ETL routines:</p>
                <ul>
                    <li><strong>ETL & Cleansing (Power Query M):</strong> Standardized contract and hiring dates, normalized department entities, and enforced strict currency data typing.</li>
                    <li><strong>DAX Modeling & Dynamic Ranking:</strong> Authored custom DAX measures for total contract value, average client value (<em>Valor Médio</em>), workforce splits, and dynamic top-value client identification.</li>
                    <li><strong>Custom Visual Theme:</strong> Applied a unified dark corporate palette with custom header branding for high visual contrast.</li>
                </ul>
            `,
            methodology: `
                <p>The workbook is organized into two complementary pages bridging high-level synthesis with interactive exploration:</p>
                <ul>
                    <li><strong>Executive Overview Page:</strong> Department summary matrix, headline KPI cards, stacked criticality bar chart, workforce pie breakdown (46.75% vs. 53.25%), and monthly stacked area trend by seniority level.</li>
                    <li><strong>Deep-Dive Matrix &amp; Slicers Page:</strong> Year range slider, multi-select area checkboxes, seniority Treemap (<em>Coordenador, Analista, Gerente, Diretor</em>), and expandable matrix enhanced with conditional data bars and color scales.</li>
                </ul>
            `,
            results: `
                <p>The finished Power BI dashboards provide seamless navigation between portfolio totals and department-level variance analysis:</p>
                <div class="cs-figures-grid">
                    <div class="cs-figure-box">
                        <img src="assets/projects/powerbi/dashboard_overview.jpg" alt="Power BI Executive Overview">
                        <span class="cs-figure-caption">Executive Overview: Headline KPIs (R$ 80.4M / R$ 12.1M), department criticality bars, workforce split, and monthly area chart</span>
                    </div>
                    <div class="cs-figure-box">
                        <img src="assets/projects/powerbi/dashboard_drillthrough.jpg" alt="Power BI Matrix & Treemap View">
                        <span class="cs-figure-caption">Interactive Breakdown: Expandable conditional matrix, seniority Treemap, dynamic slicers, and top client card</span>
                    </div>
                </div>
            `,
            evidences: [
                {
                    comp: "C1 • Business Intelligence & Executive Reporting",
                    text: "Advanced Power BI execution combining custom themes, DAX measures, conditional hierarchical matrices, Treemaps, and interactive slicers."
                },
                {
                    comp: "C4 • Quantitative Communication & Stakeholder Alignment",
                    text: "Translating multi-departmental financial and HR records into clear, cohesive executive dashboards."
                }
            ]
        }
    },

    5: {
        fr: {
            lead: "Audit, modélisation polyglotte et migration ETL complète d'un réseau social de développeurs (LinkIt) depuis SQLite vers MongoDB et Neo4j (549 334 lignes), validée par 21 contrôles automatisés et un benchmark rigoureux de 14 requêtes face à SQLite brut et SQLite indexé.",
            context: `
                <p>Le réseau social <strong>LinkIt</strong> repose initialement sur une base unique SQLite (<code>linkit_source.db</code>, 55,9 Mo, 549 334 lignes réparties sur 8 tables métier). L'objectif de cette preuve de concept (BUT Sciences des Données – S5, Université de Lille) était d'évaluer objectivement — <strong>par la mesure et non par simple intuition</strong> — si une architecture polyglotte <strong>MongoDB + Neo4j</strong> justifie le passage du relationnel au NoSQL.</p>
                <div class="cs-key-points">
                    <div class="cs-point-card">
                        <strong>📦 Volume &amp; Audit Initial</strong>
                        <p>Développement validé sur une mini base (<strong>55 064</strong> lignes) puis déployé sur la base complète (<strong>549 334</strong> lignes) : <strong>0 index secondaire</strong> détecté sur les clés de jointure et 0 clé étrangère cassée.</p>
                    </div>
                    <div class="cs-point-card">
                        <strong>✅ Rigueur de Validation</strong>
                        <p><strong>21/21 contrôles automatisés OK</strong> (complétude, cohérence, intégrité) et <strong>28/28 tests de parité</strong> confirmant l'égalité exacte <code>SQL == NoSQL</code>.</p>
                    </div>
                </div>
                <div class="cs-table-container">
                    <table class="cs-benchmark-table">
                        <thead>
                            <tr>
                                <th>Anomalie détectée (<code>01_audit_sqlite.py</code>)</th>
                                <th>Volume</th>
                                <th>Détail &amp; stratégie retenue</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr>
                                <td><strong><code>posts.title</code> manquant</strong></td>
                                <td class="cs-metric-val">3 547 (8,87 %)</td>
                                <td>2 847 NULL + 700 <code>""</code> → balisé <code>anomalies.missing_title</code></td>
                            </tr>
                            <tr>
                                <td><strong><code>comments.content</code> manquant</strong></td>
                                <td class="cs-metric-val">3 626 (4,03 %)</td>
                                <td>1 823 NULL + 1 803 <code>""</code> → balisé <code>is_empty: true</code> (exclu en Q8)</td>
                            </tr>
                            <tr>
                                <td><strong>Profils incomplets (<code>city / bio / company</code>)</strong></td>
                                <td class="cs-metric-val">814 / 378 / 300</td>
                                <td>Valeurs NULL conservées (filtrées sur <code>city IS NOT NULL</code> en V1)</td>
                            </tr>
                            <tr>
                                <td><strong>Formats de dates hétérogènes</strong></td>
                                <td class="cs-metric-val">3 formats TEXT</td>
                                <td>Normalisés par <code>parse_dt()</code> en <code>ISODate</code> (300 107 dates)</td>
                            </tr>
                            <tr>
                                <td><strong>Auto-likes &amp; chronologie incohérente</strong></td>
                                <td class="cs-metric-val">11 / ~50 %</td>
                                <td>Balisé <code>is_self_like</code> ; 49 948 likes et 44 897 comm. antérieurs au post conservés</td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            `,
            architecture: `
                <p>Le partitionnement repose sur une <strong>clé d'identification partagée</strong> (<code>_id</code> MongoDB = <code>id</code> Neo4j) afin d'exploiter chaque moteur là où il excelle tout en limitant la duplication :</p>
                <div class="cs-figure-box">
                    <img src="assets/projects/linkit/linkit_architecture.svg" alt="Architecture polyglotte LinkIt SQLite vers MongoDB et Neo4j">
                    <span class="cs-figure-caption">Architecture cible : SQLite (source) → Pipeline ETL Python → MongoDB (documents &amp; agrégations) + Neo4j (graphe social &amp; chemins multi-sauts)</span>
                </div>
                <div class="cs-table-container">
                    <table class="cs-benchmark-table">
                        <thead>
                            <tr>
                                <th>Table SQLite</th>
                                <th>MongoDB (<code>linkit</code>)</th>
                                <th>Neo4j (<code>linkit</code>)</th>
                                <th>Justification d'architecture</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr>
                                <td><strong><code>users</code></strong></td>
                                <td><code>users</code> (profil complet)</td>
                                <td><code>:User {id, pseudo, city, created_at}</code></td>
                                <td>Texte dans Mongo ; squelette minimal dans Neo4j (<code>city</code> sert pour V1)</td>
                            </tr>
                            <tr>
                                <td><strong><code>posts</code> + <code>tags</code></strong></td>
                                <td><code>posts</code> (+ <code>author</code>, <code>tags[]</code>, compteurs)</td>
                                <td><code>:Post {id, likes_count, created_at}</code> + <code>[:WROTE]</code></td>
                                <td>Tags bornés à 4/post imbriqués → supprime 2 jointures en Q6</td>
                            </tr>
                            <tr>
                                <td><strong><code>comments</code></strong></td>
                                <td><code>comments</code> (+ <code>is_empty</code>)</td>
                                <td>—</td>
                                <td>Collection dédiée (évite la limite 16 Mo en cas de post viral)</td>
                            </tr>
                            <tr>
                                <td><strong><code>likes</code></strong></td>
                                <td><code>likes</code> (+ <code>is_self_like</code>)</td>
                                <td><code>[:LIKED {created_at}]</code></td>
                                <td>Agrégations mensuelles côté Mongo (Q7), chemin mixte côté Neo4j (V3)</td>
                            </tr>
                            <tr>
                                <td><strong><code>follows</code></strong></td>
                                <td>—</td>
                                <td><code>[:FOLLOWS {created_at}]</code></td>
                                <td>100 % graphe (Q1–Q5, Q10, V1, V3)</td>
                            </tr>
                            <tr>
                                <td><strong><code>messages</code></strong></td>
                                <td><code>messages</code> (60 000 docs)</td>
                                <td>—</td>
                                <td>Contenu texte hors requêtes réseau</td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            `,
            methodology: `
                <p>La chaîne ETL Python lit SQLite en lecture seule (<code>PRAGMA query_only = ON</code>), normalise les types et ingère les données de façon <strong>idempotente</strong> avec traçabilité complète (<code>run_id</code>, durées par entité et compteurs d'anomalies dans <code>logs/*.json</code> et la collection <code>migration_logs</code>) :</p>
                <ul>
                    <li><strong>MongoDB (<code>9,79 s</code> au total) :</strong> pré-chargement mémoire des tags et compteurs, conversion de <code>300 107</code> dates en <code>ISODate</code>, insertion par lots via <code>insert_many(..., ordered=False)</code> et création d'index ciblés dont l'index composite <code>(author.id, created_at)</code>.</li>
                    <li><strong>Neo4j (<code>85,03 s</code> au total) :</strong> chargement par paquets de <code>5 000</code> lignes via <code>UNWIND</code>, contraintes <code>UNIQUE</code> sur <code>:User(id)</code> et <code>:Post(id)</code> et index <code>:User(city)</code>.</li>
                    <li><strong>Protocole de benchmark impartial (<code>05_benchmark.py</code>) :</strong> chaque requête est mesurée sur <strong>3 configurations</strong> — SQLite brut, SQLite indexé (copie temporaire avec 8 index secondaires + <code>ANALYZE</code>) et NoSQL — afin de distinguer ce qu'un simple index SQL résout de ce qui profite réellement à un moteur graphe. Médiane de 5 exécutions après chauffe (3 pour Q3/V3).</li>
                </ul>
                <details class="cs-accordion">
                    <summary class="cs-accordion-summary">Comparaison de syntaxe : Q3 (Plus court chemin ≤ 5 sauts) — SQL récursif vs Cypher</summary>
                    <div class="cs-accordion-content">
                        <pre class="cs-code-block"><span class="cs-code-comment">-- SQLite (CTE récursive : 163,15 ms brut / 138,32 ms indexé)</span>
<span class="cs-code-keyword">WITH RECURSIVE</span> bfs(node, depth) <span class="cs-code-keyword">AS</span> (
    <span class="cs-code-keyword">SELECT</span> :src, <span class="cs-code-number">0</span>
    <span class="cs-code-keyword">UNION</span>
    <span class="cs-code-keyword">SELECT</span> f.followee_id, bfs.depth + <span class="cs-code-number">1</span>
    <span class="cs-code-keyword">FROM</span> bfs <span class="cs-code-keyword">JOIN</span> follows f <span class="cs-code-keyword">ON</span> f.follower_id = bfs.node
    <span class="cs-code-keyword">WHERE</span> bfs.depth &lt; <span class="cs-code-number">5</span>
)
<span class="cs-code-keyword">SELECT</span> <span class="cs-code-func">MIN</span>(depth) <span class="cs-code-keyword">AS</span> longueur <span class="cs-code-keyword">FROM</span> bfs
<span class="cs-code-keyword">WHERE</span> node = :dst <span class="cs-code-keyword">AND</span> depth &gt; <span class="cs-code-number">0</span>;

<span class="cs-code-comment">// Neo4j Cypher (shortestPath natif : 5,08 ms — 449 dbHits)</span>
<span class="cs-code-keyword">MATCH</span> p = <span class="cs-code-func">shortestPath</span>((a:User {id: $src})-[:FOLLOWS*<span class="cs-code-number">1..5</span>]-&gt;(b:User {id: $dst}))
<span class="cs-code-keyword">RETURN</span> <span class="cs-code-func">length</span>(p) <span class="cs-code-keyword">AS</span> longueur, [n <span class="cs-code-keyword">IN</span> <span class="cs-code-func">nodes</span>(p) | n.pseudo] <span class="cs-code-keyword">AS</span> chemin;</pre>
                        <p class="cs-accordion-note">Au-delà du gain de performance (<strong>×27,2</strong> face à SQLite indexé), la lisibilité de Cypher pour exprimer une traversée multi-sauts est nettement supérieure à une CTE récursive SQL.</p>
                    </div>
                </details>
            `,
            results: `
                <p>L'ajout de la configuration <strong>SQLite indexé</strong> évite le biais classique des benchmarks étudiants et révèle une conclusion d'ingénierie nuancée :</p>
                <div class="cs-figure-box">
                    <img src="assets/projects/linkit/linkit_benchmark.svg" alt="Facteur d'accélération NoSQL vs SQLite brut sur la base complète">
                    <span class="cs-figure-caption">Facteur d'accélération NoSQL vs SQLite brut (549 334 lignes, échelle logarithmique). Les annotations précisent le ratio réel face à SQLite indexé.</span>
                </div>
                <div class="cs-table-container">
                    <table class="cs-benchmark-table">
                        <thead>
                            <tr>
                                <th>Requête</th>
                                <th>Moteur</th>
                                <th>SQL brut</th>
                                <th>SQL indexé</th>
                                <th>NoSQL</th>
                                <th>vs brut</th>
                                <th>vs indexé</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr class="highlight-row">
                                <td><strong>V3</strong> • Chemin mixte (prof. 3)</td>
                                <td>Neo4j</td>
                                <td>908,25 ms</td>
                                <td>1 105,29 ms</td>
                                <td class="cs-metric-val">3,76 ms</td>
                                <td><span class="cs-badge-gain">×241,6</span></td>
                                <td><span class="cs-badge-gain">×294,0</span></td>
                            </tr>
                            <tr class="highlight-row">
                                <td><strong>Q3</strong> • Plus court chemin (≤ 5)</td>
                                <td>Neo4j</td>
                                <td>163,15 ms</td>
                                <td>138,32 ms</td>
                                <td class="cs-metric-val">5,08 ms</td>
                                <td><span class="cs-badge-gain">×32,1</span></td>
                                <td><span class="cs-badge-gain">×27,2</span></td>
                            </tr>
                            <tr>
                                <td><strong>Q5</strong> • Fil des comptes suivis</td>
                                <td>Hybride</td>
                                <td>328,90 ms</td>
                                <td>0,17 ms</td>
                                <td class="cs-metric-val">6,25 ms</td>
                                <td><span class="cs-badge-gain">×52,6</span></td>
                                <td><span class="cs-badge-warn">×0,03</span></td>
                            </tr>
                            <tr>
                                <td><strong>Q10</strong> • Posts pop. amis d'amis</td>
                                <td>Hybride</td>
                                <td>124,60 ms</td>
                                <td>15,76 ms</td>
                                <td class="cs-metric-val">21,66 ms</td>
                                <td><span class="cs-badge-gain">×5,75</span></td>
                                <td><span class="cs-badge-neutral">×0,73</span></td>
                            </tr>
                            <tr>
                                <td><strong>Q2</strong> • Classement influence</td>
                                <td>Neo4j</td>
                                <td>372,13 ms</td>
                                <td>58,19 ms</td>
                                <td class="cs-metric-val">149,89 ms</td>
                                <td><span class="cs-badge-gain">×2,48</span></td>
                                <td><span class="cs-badge-neutral">×0,39</span></td>
                            </tr>
                            <tr>
                                <td><strong>Q4</strong> • Top 10 abonnés</td>
                                <td>Neo4j</td>
                                <td>222,64 ms</td>
                                <td>303,17 ms</td>
                                <td class="cs-metric-val">140,58 ms</td>
                                <td><span class="cs-badge-gain">×1,58</span></td>
                                <td><span class="cs-badge-gain">×2,16</span></td>
                            </tr>
                            <tr>
                                <td><strong>Q8</strong> • Top 10 commentateurs</td>
                                <td>MongoDB</td>
                                <td>84,91 ms</td>
                                <td>200,92 ms</td>
                                <td class="cs-metric-val">113,78 ms</td>
                                <td><span class="cs-badge-neutral">×0,75</span></td>
                                <td><span class="cs-badge-gain">×1,77</span></td>
                            </tr>
                            <tr>
                                <td><strong>Q9</strong> • Anomalies de contenu</td>
                                <td>MongoDB</td>
                                <td>44,24 ms</td>
                                <td>48,22 ms</td>
                                <td class="cs-metric-val">29,63 ms</td>
                                <td><span class="cs-badge-gain">×1,49</span></td>
                                <td><span class="cs-badge-gain">×1,63</span></td>
                            </tr>
                            <tr>
                                <td><strong>Q1 / V1</strong> • Recos locales d=2</td>
                                <td>Neo4j</td>
                                <td>0,75 / 0,42 ms</td>
                                <td>1,25 / 0,43 ms</td>
                                <td class="cs-metric-val">12,07 / 5,79 ms</td>
                                <td><span class="cs-badge-warn">×0,06 / ×0,07</span></td>
                                <td><span class="cs-badge-warn">×0,10 / ×0,07</span></td>
                            </tr>
                            <tr>
                                <td><strong>V2</strong> • Influence pondérée (hyb.)</td>
                                <td>Hybride</td>
                                <td>469,44 ms</td>
                                <td>260,97 ms</td>
                                <td class="cs-metric-val">1 424,09 ms</td>
                                <td><span class="cs-badge-warn">×0,33</span></td>
                                <td><span class="cs-badge-warn">×0,18</span></td>
                            </tr>
                        </tbody>
                    </table>
                </div>
                <p><strong>Enseignements clés issus des plans d'exécution :</strong></p>
                <ul>
                    <li><strong>Où Neo4j écrase SQL :</strong> sur les traversées multi-sauts (<strong>Q3 : 449 dbHits</strong>, <strong>V3 : ×294 vs indexé</strong>). Quand le volume est multiplié par 10 (Mini → Full), SQLite passe de <code>68,3 → 908,3 ms</code> sur V3 alors que Neo4j reste constant (<code>4,57 → 3,76 ms</code>).</li>
                    <li><strong>Ce qu'un simple index SQL suffit à régler :</strong> sur Q5, SQLite brut faisait un <code>SCAN p</code> (40 000 lignes) tandis que MongoDB ne lisait que <code>18 clés / 18 docs</code> — mais un index SQL composite fait chuter Q5 à <code>0,17 ms</code> (zéro latence driver).</li>
                    <li><strong>Coût du polyglotte :</strong> les agrégations traversant les deux moteurs avec <code>$lookup</code> (V2 à <code>1 424 ms</code>) et la <strong>double écriture</strong> en production imposent de réserver Neo4j aux cas d'usage réseau multi-sauts. Exports livrés : <code>exports/mongo_linkit/</code> (9,2 Mo) et <code>exports/neo4j_linkit.dump</code> (74 Mo).</li>
                </ul>
            `,
            evidences: [
                {
                    comp: "C3 • Architecture de Bases de Données & SQL Avancé",
                    text: "Audit complet de schéma relationnel, modélisation polyglotte MongoDB/Neo4j argumentée (imbrication vs référencement, duplication minimale), ETL Python idempotent avec gestion des anomalies et analyse de plans d'exécution (EXPLAIN / PROFILE)."
                },
                {
                    comp: "C4 • Communication Scientifique & Restitution Métier",
                    text: "Protocole de benchmark impartial (brut vs indexé vs NoSQL), synthèse critique des compromis techniques (coût d'exploitation, double écriture) et restitution claire dans un rapport PDF de 6 pages illustré."
                }
            ]
        },
        en: {
            lead: "End-to-end audit, polyglot schema design, and Python ETL migration of a developer social network (LinkIt) from SQLite to MongoDB and Neo4j (549,334 rows), verified by 21 automated validation checks and a 14-query benchmark against both raw and indexed SQLite.",
            context: `
                <p><strong>LinkIt</strong> originally ran on a single SQLite database (<code>linkit_source.db</code>, 55.9 MB, 549,334 rows across 8 business tables). The goal of this proof of concept (Data Science Bachelor – S5, University of Lille) was to measure objectively — <strong>through benchmarks rather than assumptions</strong> — whether migrating to a polyglot <strong>MongoDB + Neo4j</strong> architecture genuinely outperforms a relational engine.</p>
                <div class="cs-key-points">
                    <div class="cs-point-card">
                        <strong>📦 Scale &amp; Source Audit</strong>
                        <p>Developed on a mini database (<strong>55,064</strong> rows) then scaled 10× to the full dataset (<strong>549,334</strong> rows): <strong>0 secondary indexes</strong> on join keys and 0 broken foreign keys.</p>
                    </div>
                    <div class="cs-point-card">
                        <strong>✅ Automated Verification</strong>
                        <p><strong>21/21 automated checks passed</strong> (completeness, consistency, integrity) plus <strong>28/28 parity tests</strong> verifying exact <code>SQL == NoSQL</code> result equality.</p>
                    </div>
                </div>
                <div class="cs-table-container">
                    <table class="cs-benchmark-table">
                        <thead>
                            <tr>
                                <th>Detected Anomaly (<code>01_audit_sqlite.py</code>)</th>
                                <th>Count</th>
                                <th>Details &amp; Handling Strategy</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr>
                                <td><strong>Missing <code>posts.title</code></strong></td>
                                <td class="cs-metric-val">3,547 (8.87%)</td>
                                <td>2,847 NULL + 700 <code>""</code> → flagged as <code>anomalies.missing_title</code></td>
                            </tr>
                            <tr>
                                <td><strong>Missing <code>comments.content</code></strong></td>
                                <td class="cs-metric-val">3,626 (4.03%)</td>
                                <td>1,823 NULL + 1,803 <code>""</code> → flagged <code>is_empty: true</code> (excluded in Q8)</td>
                            </tr>
                            <tr>
                                <td><strong>Incomplete Profiles (<code>city / bio / company</code>)</strong></td>
                                <td class="cs-metric-val">814 / 378 / 300</td>
                                <td>NULL values preserved (filtered via <code>city IS NOT NULL</code> in V1)</td>
                            </tr>
                            <tr>
                                <td><strong>Mixed Date Formats</strong></td>
                                <td class="cs-metric-val">3 TEXT formats</td>
                                <td>Normalized via <code>parse_dt()</code> to native <code>ISODate</code> (300,107 dates)</td>
                            </tr>
                            <tr>
                                <td><strong>Self-Likes &amp; Timestamp Drift</strong></td>
                                <td class="cs-metric-val">11 / ~50%</td>
                                <td>Flagged <code>is_self_like</code>; 49,948 likes &amp; 44,897 comments dated before post kept for parity</td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            `,
            architecture: `
                <p>The target model links MongoDB collections and Neo4j graph nodes via a <strong>shared primary key</strong> (MongoDB <code>_id</code> = Neo4j <code>id</code>), placing each workload on the engine best suited to it while keeping duplication minimal:</p>
                <div class="cs-figure-box">
                    <img src="assets/projects/linkit/linkit_architecture.svg" alt="LinkIt Polyglot Persistence Architecture SQLite to MongoDB and Neo4j">
                    <span class="cs-figure-caption">Target Architecture: SQLite (source) → Python ETL → MongoDB (documents &amp; aggregations) + Neo4j (social graph &amp; multi-hop paths)</span>
                </div>
                <div class="cs-table-container">
                    <table class="cs-benchmark-table">
                        <thead>
                            <tr>
                                <th>SQLite Table</th>
                                <th>MongoDB (<code>linkit</code>)</th>
                                <th>Neo4j (<code>linkit</code>)</th>
                                <th>Design Rationale</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr>
                                <td><strong><code>users</code></strong></td>
                                <td><code>users</code> (full profile)</td>
                                <td><code>:User {id, pseudo, city, created_at}</code></td>
                                <td>Rich text in Mongo; lightweight skeleton in Neo4j (<code>city</code> powers V1)</td>
                            </tr>
                            <tr>
                                <td><strong><code>posts</code> + <code>tags</code></strong></td>
                                <td><code>posts</code> (+ <code>author</code>, <code>tags[]</code>, counters)</td>
                                <td><code>:Post {id, likes_count, created_at}</code> + <code>[:WROTE]</code></td>
                                <td>Tags capped at 4/post embedded → removes 2 joins in Q6</td>
                            </tr>
                            <tr>
                                <td><strong><code>comments</code></strong></td>
                                <td><code>comments</code> (+ <code>is_empty</code>)</td>
                                <td>—</td>
                                <td>Separate collection (protects 16 MB doc limit for viral posts)</td>
                            </tr>
                            <tr>
                                <td><strong><code>likes</code></strong></td>
                                <td><code>likes</code> (+ <code>is_self_like</code>)</td>
                                <td><code>[:LIKED {created_at}]</code></td>
                                <td>Monthly rollups in Mongo (Q7), mixed-edge traversal in Neo4j (V3)</td>
                            </tr>
                            <tr>
                                <td><strong><code>follows</code></strong></td>
                                <td>—</td>
                                <td><code>[:FOLLOWS {created_at}]</code></td>
                                <td>100% graph workload (Q1–Q5, Q10, V1, V3)</td>
                            </tr>
                            <tr>
                                <td><strong><code>messages</code></strong></td>
                                <td><code>messages</code> (60,000 docs)</td>
                                <td>—</td>
                                <td>Private text payloads outside graph traversals</td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            `,
            methodology: `
                <p>The Python ETL pipeline reads SQLite strictly read-only (<code>PRAGMA query_only = ON</code>), normalizes types, and performs <strong>idempotent</strong> loads with full auditability (<code>run_id</code>, per-entity timings, and anomaly counters logged to <code>logs/*.json</code> and MongoDB <code>migration_logs</code>):</p>
                <ul>
                    <li><strong>MongoDB (<code>9.79 s</code> total):</strong> in-memory pre-loading of tags and counters, <code>300,107</code> dates parsed to <code>ISODate</code>, bulk loading via <code>insert_many(..., ordered=False)</code>, and targeted indexes including composite <code>(author.id, created_at)</code>.</li>
                    <li><strong>Neo4j (<code>85.03 s</code> total):</strong> batched <code>UNWIND</code> ingestion (5,000 rows per batch), <code>UNIQUE</code> constraints on <code>:User(id)</code> and <code>:Post(id)</code>, plus index on <code>:User(city)</code>.</li>
                    <li><strong>Unbiased Benchmark Protocol (<code>05_benchmark.py</code>):</strong> every query is timed across <strong>3 setups</strong> — raw SQLite, indexed SQLite (temporary copy with 8 secondary indexes + <code>ANALYZE</code>), and NoSQL — isolating true graph advantages from missing SQL indexes. Median of 5 runs after warm-up (3 runs for Q3/V3).</li>
                </ul>
                <details class="cs-accordion">
                    <summary class="cs-accordion-summary">Syntax Comparison: Q3 (Shortest Path ≤ 5 hops) — Recursive SQL vs Cypher</summary>
                    <div class="cs-accordion-content">
                        <pre class="cs-code-block"><span class="cs-code-comment">-- SQLite (recursive CTE: 163.15 ms raw / 138.32 ms indexed)</span>
<span class="cs-code-keyword">WITH RECURSIVE</span> bfs(node, depth) <span class="cs-code-keyword">AS</span> (
    <span class="cs-code-keyword">SELECT</span> :src, <span class="cs-code-number">0</span>
    <span class="cs-code-keyword">UNION</span>
    <span class="cs-code-keyword">SELECT</span> f.followee_id, bfs.depth + <span class="cs-code-number">1</span>
    <span class="cs-code-keyword">FROM</span> bfs <span class="cs-code-keyword">JOIN</span> follows f <span class="cs-code-keyword">ON</span> f.follower_id = bfs.node
    <span class="cs-code-keyword">WHERE</span> bfs.depth &lt; <span class="cs-code-number">5</span>
)
<span class="cs-code-keyword">SELECT</span> <span class="cs-code-func">MIN</span>(depth) <span class="cs-code-keyword">AS</span> longueur <span class="cs-code-keyword">FROM</span> bfs
<span class="cs-code-keyword">WHERE</span> node = :dst <span class="cs-code-keyword">AND</span> depth &gt; <span class="cs-code-number">0</span>;

<span class="cs-code-comment">// Neo4j Cypher (native shortestPath: 5.08 ms — 449 dbHits)</span>
<span class="cs-code-keyword">MATCH</span> p = <span class="cs-code-func">shortestPath</span>((a:User {id: $src})-[:FOLLOWS*<span class="cs-code-number">1..5</span>]-&gt;(b:User {id: $dst}))
<span class="cs-code-keyword">RETURN</span> <span class="cs-code-func">length</span>(p) <span class="cs-code-keyword">AS</span> longueur, [n <span class="cs-code-keyword">IN</span> <span class="cs-code-func">nodes</span>(p) | n.pseudo] <span class="cs-code-keyword">AS</span> chemin;</pre>
                        <p class="cs-accordion-note">Beyond the raw speed advantage (<strong>×27.2</strong> faster than indexed SQLite), Cypher expresses multi-hop graph traversals far more cleanly than recursive SQL CTEs.</p>
                    </div>
                </details>
            `,
            results: `
                <p>Including an <strong>indexed SQLite</strong> baseline eliminates the common pitfall of unfair NoSQL comparisons and produces a nuanced engineering verdict:</p>
                <div class="cs-figure-box">
                    <img src="assets/projects/linkit/linkit_benchmark.svg" alt="NoSQL vs Raw SQLite Speedup Factor on Full Dataset">
                    <span class="cs-figure-caption">Speedup factor: NoSQL vs raw SQLite (549,334 rows, log scale). Annotations highlight real speedup against indexed SQLite.</span>
                </div>
                <div class="cs-table-container">
                    <table class="cs-benchmark-table">
                        <thead>
                            <tr>
                                <th>Query</th>
                                <th>Engine</th>
                                <th>Raw SQL</th>
                                <th>Indexed SQL</th>
                                <th>NoSQL</th>
                                <th>vs raw</th>
                                <th>vs idx</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr class="highlight-row">
                                <td><strong>V3</strong> • Mixed-edge path (depth 3)</td>
                                <td>Neo4j</td>
                                <td>908.25 ms</td>
                                <td>1,105.29 ms</td>
                                <td class="cs-metric-val">3.76 ms</td>
                                <td><span class="cs-badge-gain">×241.6</span></td>
                                <td><span class="cs-badge-gain">×294.0</span></td>
                            </tr>
                            <tr class="highlight-row">
                                <td><strong>Q3</strong> • Shortest path (≤ 5 hops)</td>
                                <td>Neo4j</td>
                                <td>163.15 ms</td>
                                <td>138.32 ms</td>
                                <td class="cs-metric-val">5.08 ms</td>
                                <td><span class="cs-badge-gain">×32.1</span></td>
                                <td><span class="cs-badge-gain">×27.2</span></td>
                            </tr>
                            <tr>
                                <td><strong>Q5</strong> • Following feed</td>
                                <td>Hybrid</td>
                                <td>328.90 ms</td>
                                <td>0.17 ms</td>
                                <td class="cs-metric-val">6.25 ms</td>
                                <td><span class="cs-badge-gain">×52.6</span></td>
                                <td><span class="cs-badge-warn">×0.03</span></td>
                            </tr>
                            <tr>
                                <td><strong>Q10</strong> • Popular 2-hop posts</td>
                                <td>Hybrid</td>
                                <td>124.60 ms</td>
                                <td>15.76 ms</td>
                                <td class="cs-metric-val">21.66 ms</td>
                                <td><span class="cs-badge-gain">×5.75</span></td>
                                <td><span class="cs-badge-neutral">×0.73</span></td>
                            </tr>
                            <tr>
                                <td><strong>Q2</strong> • Influence ranking</td>
                                <td>Neo4j</td>
                                <td>372.13 ms</td>
                                <td>58.19 ms</td>
                                <td class="cs-metric-val">149.89 ms</td>
                                <td><span class="cs-badge-gain">×2.48</span></td>
                                <td><span class="cs-badge-neutral">×0.39</span></td>
                            </tr>
                            <tr>
                                <td><strong>Q4</strong> • Top 10 followers</td>
                                <td>Neo4j</td>
                                <td>222.64 ms</td>
                                <td>303.17 ms</td>
                                <td class="cs-metric-val">140.58 ms</td>
                                <td><span class="cs-badge-gain">×1.58</span></td>
                                <td><span class="cs-badge-gain">×2.16</span></td>
                            </tr>
                            <tr>
                                <td><strong>Q8</strong> • Top 10 commenters</td>
                                <td>MongoDB</td>
                                <td>84.91 ms</td>
                                <td>200.92 ms</td>
                                <td class="cs-metric-val">113.78 ms</td>
                                <td><span class="cs-badge-neutral">×0.75</span></td>
                                <td><span class="cs-badge-gain">×1.77</span></td>
                            </tr>
                            <tr>
                                <td><strong>Q9</strong> • Content anomalies</td>
                                <td>MongoDB</td>
                                <td>44.24 ms</td>
                                <td>48.22 ms</td>
                                <td class="cs-metric-val">29.63 ms</td>
                                <td><span class="cs-badge-gain">×1.49</span></td>
                                <td><span class="cs-badge-gain">×1.63</span></td>
                            </tr>
                            <tr>
                                <td><strong>Q1 / V1</strong> • Local 2-hop recs</td>
                                <td>Neo4j</td>
                                <td>0.75 / 0.42 ms</td>
                                <td>1.25 / 0.43 ms</td>
                                <td class="cs-metric-val">12.07 / 5.79 ms</td>
                                <td><span class="cs-badge-warn">×0.06 / ×0.07</span></td>
                                <td><span class="cs-badge-warn">×0.10 / ×0.07</span></td>
                            </tr>
                            <tr>
                                <td><strong>V2</strong> • Weighted influence (hybrid)</td>
                                <td>Hybrid</td>
                                <td>469.44 ms</td>
                                <td>260.97 ms</td>
                                <td class="cs-metric-val">1,424.09 ms</td>
                                <td><span class="cs-badge-warn">×0.33</span></td>
                                <td><span class="cs-badge-warn">×0.18</span></td>
                            </tr>
                        </tbody>
                    </table>
                </div>
                <p><strong>Key Execution-Plan Takeaways:</strong></p>
                <ul>
                    <li><strong>Where Neo4j dominates:</strong> multi-hop graph traversals (<strong>Q3: 449 dbHits</strong>, <strong>V3: ×294 vs indexed</strong>). Under 10× volume growth (Mini → Full), SQLite jumped from <code>68.3 → 908.3 ms</code> on V3 while Neo4j stayed flat (<code>4.57 → 3.76 ms</code>).</li>
                    <li><strong>Where a single SQL index suffices:</strong> on Q5, raw SQLite triggered a full <code>SCAN p</code> (40,000 rows) vs <code>18 keys / 18 docs</code> in MongoDB — yet adding a composite SQL index dropped Q5 to <code>0.17 ms</code> (zero network/driver overhead).</li>
                    <li><strong>Polyglot trade-offs:</strong> cross-engine aggregations using <code>$lookup</code> (V2 at <code>1,424 ms</code>) and production <strong>dual-write</strong> sync mean Neo4j should be reserved for multi-hop graph features. Exported datasets: <code>exports/mongo_linkit/</code> (9.2 MB) &amp; <code>exports/neo4j_linkit.dump</code> (74 MB).</li>
                </ul>
            `,
            evidences: [
                {
                    comp: "C3 • Relational Database Architecture & Advanced SQL",
                    text: "Full relational audit, justified polyglot MongoDB/Neo4j design (embedding vs referencing, minimal duplication), idempotent Python ETL with anomaly flagging, and execution plan analysis (EXPLAIN / PROFILE)."
                },
                {
                    comp: "C4 • Quantitative Communication & Stakeholder Alignment",
                    text: "Unbiased benchmark methodology (raw vs indexed vs NoSQL), candid trade-off analysis (operational cost, dual writes), and structured 6-page PDF technical report."
                }
            ]
        }
    }
};

// ============================================================
// 2. INITIALISATION & CHARGEMENT
// ============================================================
document.addEventListener('DOMContentLoaded', () => {
    initTheme();
    initLanguage();
    initLightbox();
    loadProjectDetails();
});

// Lightbox plein écran pour toutes les images d'études de cas
function initLightbox() {
    const lightbox = document.getElementById('cs-lightbox');
    const lbImg = document.getElementById('cs-lightbox-img');
    const lbCaption = document.getElementById('cs-lightbox-caption');
    const lbClose = document.getElementById('cs-lightbox-close');
    if (!lightbox || !lbImg || !lbClose) return;

    const closeLightbox = () => {
        lightbox.classList.remove('active');
        lightbox.setAttribute('aria-hidden', 'true');
        document.body.style.overflow = '';
    };

    document.addEventListener('click', (e) => {
        const img = e.target.closest('.cs-hero-image, .cs-figure-box img');
        if (!img) return;
        lbImg.src = img.currentSrc || img.src;
        lbImg.alt = img.alt || '';
        const box = img.closest('.cs-figure-box');
        const cap = box ? box.querySelector('.cs-figure-caption') : document.getElementById('cs-hero-caption');
        lbCaption.textContent = cap && !cap.hidden ? cap.textContent : (img.alt || '');
        lightbox.classList.add('active');
        lightbox.setAttribute('aria-hidden', 'false');
        document.body.style.overflow = 'hidden';
    });

    lbClose.addEventListener('click', (e) => {
        e.stopPropagation();
        closeLightbox();
    });
    lightbox.addEventListener('click', (e) => {
        if (e.target === lightbox) closeLightbox();
    });
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && lightbox.classList.contains('active')) closeLightbox();
    });
}

// Thème Clair / Sombre
function initTheme() {
    const themeToggleBtn = document.getElementById('theme-toggle');
    const themeIcon = document.getElementById('theme-icon');
    const currentTheme = localStorage.getItem('portfolio-theme') || 'dark';

    document.documentElement.setAttribute('data-theme', currentTheme);
    if (themeIcon) themeIcon.textContent = currentTheme === 'dark' ? '🌙' : '☀️';

    if (themeToggleBtn) {
        themeToggleBtn.addEventListener('click', () => {
            const activeTheme = document.documentElement.getAttribute('data-theme');
            const newTheme = activeTheme === 'dark' ? 'light' : 'dark';
            document.documentElement.setAttribute('data-theme', newTheme);
            localStorage.setItem('portfolio-theme', newTheme);
            if (themeIcon) themeIcon.textContent = newTheme === 'dark' ? '🌙' : '☀️';
        });
    }
}

// Bilinguisme FR / EN
function initLanguage() {
    const langBtn = document.getElementById('lang-toggle');
    const langLabel = document.getElementById('lang-label');

    updateLangButton(currentLang, langLabel);

    if (langBtn) {
        langBtn.addEventListener('click', () => {
            currentLang = currentLang === 'fr' ? 'en' : 'fr';
            localStorage.setItem('portfolio-lang', currentLang);
            updateLangButton(currentLang, langLabel);
            applyStaticLabels();
            renderCaseStudy();
            renderPagination();
        });
    }
}

function updateLangButton(lang, labelEl) {
    if (labelEl) labelEl.textContent = lang === 'fr' ? '🇬🇧 EN' : '🇫🇷 FR';
    document.documentElement.setAttribute('lang', lang);
}

function applyStaticLabels() {
    const t = uiTranslations[currentLang] || uiTranslations.fr;

    document.title = currentProject
        ? `${currentLang === 'en' && currentProject.nom_projet_en ? currentProject.nom_projet_en : currentProject.nom_projet} • ${t.page_title_suffix}`
        : t.page_title_suffix;

    const navBack = document.getElementById('nav-back-link');
    if (navBack) navBack.textContent = t.nav_back;
    const navLinks = document.querySelectorAll('.nav-menu .nav-link');
    if (navLinks.length >= 3) {
        navLinks[1].textContent = t.nav_parcours;
        navLinks[2].textContent = t.nav_contact;
    }
    const txtBack = document.getElementById('txt-back-projects');
    if (txtBack) txtBack.textContent = t.back_projects;
    const btnContact = document.getElementById('btn-nav-contact');
    if (btnContact) btnContact.textContent = t.btn_contact;

    const lblRole = document.getElementById('lbl-role-context');
    if (lblRole) lblRole.textContent = t.role_label;
    const lblStack = document.getElementById('lbl-stack');
    if (lblStack) lblStack.textContent = t.stack_label;
    const lblComps = document.getElementById('lbl-comps');
    if (lblComps) lblComps.textContent = t.comps_label;
    const lblPeriod = document.getElementById('lbl-period');
    if (lblPeriod) lblPeriod.textContent = t.period_label;

    const tSecContext = document.getElementById('title-sec-context');
    if (tSecContext) tSecContext.textContent = t.sec_context;
    const tSecArch = document.getElementById('title-sec-arch');
    if (tSecArch) tSecArch.textContent = t.sec_arch;
    const tSecMethod = document.getElementById('title-sec-method');
    if (tSecMethod) tSecMethod.textContent = t.sec_method;
    const tSecResults = document.getElementById('title-sec-results');
    if (tSecResults) tSecResults.textContent = t.sec_results;
    const subSecApc = document.getElementById('sub-sec-apc');
    if (subSecApc) subSecApc.textContent = t.apc_sub;
    const tSecApc = document.getElementById('title-sec-apc');
    if (tSecApc) tSecApc.textContent = t.sec_apc;

    const btnBottomBack = document.getElementById('btn-bottom-back');
    if (btnBottomBack) btnBottomBack.textContent = t.btn_bottom_back;
    const txtCsGithub = document.getElementById('txt-cs-github');
    if (txtCsGithub) txtCsGithub.textContent = t.btn_github;
}

// Chargement des données de l'API (avec fallback statique GitHub Pages)
async function loadProjectDetails() {
    try {
        allProjects = await fetchEndpoint('projets');

        currentProject = allProjects.find(p => p.id_projet === currentProjectId) || allProjects[0];
        applyStaticLabels();
        renderCaseStudy();
        renderPagination();
    } catch (err) {
        console.error("Erreur lors du chargement du projet :", err);
        document.getElementById('cs-title').textContent = "Erreur de chargement du projet";
        document.getElementById('cs-lead').textContent = "Impossible de récupérer les données du serveur.";
    }
}

// Rendu complet de l'étude de cas
function renderCaseStudy() {
    if (!currentProject) return;
    const isEn = currentLang === 'en';
    const t = uiTranslations[currentLang] || uiTranslations.fr;

    const csData = projectCaseStudies[currentProject.id_projet]
        ? (isEn ? projectCaseStudies[currentProject.id_projet].en : projectCaseStudies[currentProject.id_projet].fr)
        : null;

    const title = isEn
        ? (currentProject.nom_projet_en || currentProject.nom_projet)
        : currentProject.nom_projet;

    const duree = isEn
        ? (currentProject.duree_en || currentProject.duree || currentProject.Duree || 'Capstone Project')
        : (currentProject.duree || currentProject.Duree || 'Projet Académique');

    const desc = isEn
        ? (currentProject.description_en || currentProject.description || currentProject.Description || '')
        : (currentProject.description || currentProject.Description || '');

    const tools = currentProject.Outils_utilises || currentProject.outils_utilises || '';
    const date = isEn
        ? (currentProject.date_en || currentProject.quand || currentProject.Date || '2026')
        : (currentProject.quand || currentProject.Date || '2026');
    const image = currentProject.Images_projet || currentProject.images_projet || 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=1200&q=80';

    // Remplissage En-tête
    document.title = `${title} • ${t.page_title_suffix}`;
    document.getElementById('cs-title').textContent = title;
    document.getElementById('cs-date').textContent = date;
    document.getElementById('cs-type-badge').textContent = duree;
    document.getElementById('cs-context').textContent = duree;
    document.getElementById('cs-tools').textContent = tools;
    document.getElementById('cs-period').textContent = date;
    document.getElementById('cs-main-image').src = image;
    document.getElementById('cs-main-image').alt = title;

    // Légende optionnelle sous l'image hero (Option A pour le projet 1)
    const heroCaptions = {
        1: {
            fr: "Nombre moyen de victimes par accident et par département — France continentale 2024 (Moran I = 0,235, p = 1,7×10⁻⁴) • Cliquer sur n'importe quelle image pour agrandir",
            en: "Mean casualties per crash by department — mainland France 2024 (Moran's I = 0.235, p = 1.7×10⁻⁴) • Click any image to zoom"
        }
    };
    const heroCapEl = document.getElementById('cs-hero-caption');
    if (heroCapEl) {
        const capText = heroCaptions[Number(currentProject.id_projet)]
            ? (isEn ? heroCaptions[Number(currentProject.id_projet)].en : heroCaptions[Number(currentProject.id_projet)].fr)
            : '';
        if (capText) {
            heroCapEl.textContent = capText;
            heroCapEl.hidden = false;
        } else {
            heroCapEl.textContent = '';
            heroCapEl.hidden = true;
        }
    }

    // Lien GitHub spécifique au projet (masqué pour certains projets sans dépôt dédié)
    const projectGithubUrls = {
        1: 'https://github.com/FerasMOURAD/Etude-Statistique-Accidents',
        5: 'https://github.com/FerasMOURAD/linkit-nosql-migration'
    };
    const hiddenGithubProjectIds = new Set([2, 3, 4]);
    const ghBtn = document.getElementById('btn-cs-github');
    if (ghBtn) {
        if (hiddenGithubProjectIds.has(Number(currentProject.id_projet))) {
            ghBtn.style.display = 'none';
        } else {
            ghBtn.style.display = '';
            ghBtn.href = projectGithubUrls[currentProject.id_projet] || 'https://github.com/FerasMOURAD?tab=repositories';
        }
    }

    // Badges Compétences dans le récap (si présent)
    const compCodes = currentProject.competences && currentProject.competences.length > 0
        ? currentProject.competences.map(c => `C${c.id_competence}`).join(', ')
        : 'C2, C3';
    const csComps = document.getElementById('cs-competences');
    if (csComps) csComps.textContent = compCodes;

    // Lead / Résumé
    document.getElementById('cs-lead').innerHTML = csData ? csData.lead : desc;

    // Sections
    document.getElementById('cs-body-context').innerHTML = csData ? csData.context : `<p>${escapeHtml(desc)}</p>`;
    document.getElementById('cs-body-arch').innerHTML = csData ? csData.architecture : `<p>${tools ? `Technologies utilisées : ${tools}` : ''}</p>`;
    document.getElementById('cs-body-method').innerHTML = csData ? csData.methodology : `<p>Démarche technique axée sur les meilleures pratiques d'ingénierie logicielle et de traitement des données.</p>`;
    document.getElementById('cs-body-results').innerHTML = csData ? csData.results : `<p>Livrables opérationnels, code source versionné et visualisations validées.</p>`;

    // Section 5 : Preuves Compétences BUT SD
    const apcContainer = document.getElementById('cs-apc-list');
    if (csData && csData.evidences && csData.evidences.length > 0) {
        apcContainer.innerHTML = csData.evidences.map(ev => `
            <div class="cs-evidence-card">
                <div class="cs-evidence-header">
                    <span class="badge" style="background:var(--accent-primary); color:#ffffff; font-weight:700;">✓</span>
                    <h4>${escapeHtml(ev.comp)}</h4>
                </div>
                <p class="cs-evidence-text">${ev.text}</p>
            </div>
        `).join('');
    } else if (currentProject.competences && currentProject.competences.length > 0) {
        apcContainer.innerHTML = currentProject.competences.map(c => {
            const cName = isEn && c.nom_competence_en ? c.nom_competence_en : c.nom_competence;
            return `
                <div class="cs-evidence-card">
                    <div class="cs-evidence-header">
                        <span class="competence-badge-id">C${c.id_competence}</span>
                        <h4>${escapeHtml(cName)}</h4>
                    </div>
                    <p class="cs-evidence-text">
                        ${isEn
                            ? `This project validates learning outcomes associated with C${c.id_competence} in the national BUT Data Science repository.`
                            : `Ce projet valide les acquis d'apprentissage associés à la compétence C${c.id_competence} du référentiel national BUT Sciences des Données.`}
                    </p>
                </div>
            `;
        }).join('');
    } else {
        apcContainer.innerHTML = `<p class="text-muted">${isEn ? 'No direct competencies linked.' : 'Aucune compétence rattachée directement.'}</p>`;
    }
}

// Pagination Précédent / Suivant
function renderPagination() {
    const container = document.getElementById('cs-pagination');
    if (!container || allProjects.length <= 1) return;

    const isEn = currentLang === 'en';
    const t = uiTranslations[currentLang] || uiTranslations.fr;
    const currentIndex = allProjects.findIndex(p => p.id_projet === currentProjectId);

    const prevIndex = (currentIndex - 1 + allProjects.length) % allProjects.length;
    const nextIndex = (currentIndex + 1) % allProjects.length;

    const prevProject = allProjects[prevIndex];
    const nextProject = allProjects[nextIndex];

    const prevTitle = isEn && prevProject.nom_projet_en ? prevProject.nom_projet_en : prevProject.nom_projet;
    const nextTitle = isEn && nextProject.nom_projet_en ? nextProject.nom_projet_en : nextProject.nom_projet;

    container.innerHTML = `
        <a href="projet.html?id=${prevProject.id_projet}" class="cs-nav-btn" title="${escapeHtml(prevTitle)}">
            <span class="cs-nav-label">← ${t.nav_prev}</span>
            <span class="cs-nav-title">${escapeHtml(truncate(prevTitle, 35))}</span>
        </a>
        <a href="projet.html?id=${nextProject.id_projet}" class="cs-nav-btn" style="text-align:right;" title="${escapeHtml(nextTitle)}">
            <span class="cs-nav-label">${t.nav_next} →</span>
            <span class="cs-nav-title">${escapeHtml(truncate(nextTitle, 35))}</span>
        </a>
    `;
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

function truncate(str, max = 80) {
    if (!str) return '';
    return str.length > max ? str.substring(0, max) + '...' : str;
}
