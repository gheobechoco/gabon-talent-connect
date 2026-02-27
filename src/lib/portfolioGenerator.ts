import { PortfolioData } from "@/contexts/WizardContext";

export const generatePortfolioHTML = (data: PortfolioData): string => {
  const heroName = data.hero.name.toUpperCase();
  const heroParts = heroName.split(" ");
  const firstName = heroParts[0];
  const lastName = heroParts.slice(1).join(" ");

  return `<!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${data.hero.name} - Portfolio Professionnel</title>
    <style>
        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
        }

        :root {
            --primary: #1e293b;
            --accent: #ef4444;
            --accent-light: #f87171;
            --background: #ffffff;
            --foreground: #1e293b;
            --muted: #94a3b8;
            --muted-light: #e2e8f0;
        }

        body {
            font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
            color: var(--foreground);
            background-color: var(--background);
            line-height: 1.6;
        }

        /* Navigation */
        nav {
            background-color: var(--primary);
            color: white;
            padding: 1.5rem 2rem;
            display: flex;
            justify-content: space-between;
            align-items: center;
            position: sticky;
            top: 0;
            z-index: 100;
        }

        nav .logo {
            display: flex;
            align-items: center;
            gap: 1rem;
            font-weight: bold;
        }

        nav .logo-circle {
            width: 40px;
            height: 40px;
            background-color: var(--accent);
            border-radius: 50%;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 0.875rem;
            font-weight: bold;
        }

        nav .nav-links {
            display: flex;
            gap: 2rem;
            list-style: none;
        }

        nav a {
            color: white;
            text-decoration: none;
            font-size: 0.875rem;
            transition: opacity 0.3s;
        }

        nav a:hover {
            opacity: 0.8;
        }

        /* Hero Section */
        .hero {
            background: linear-gradient(135deg, var(--primary) 0%, #0f172a 100%);
            color: white;
            padding: 3rem 2rem;
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 2rem;
            align-items: center;
            min-height: 500px;
        }

        .hero-left h1 {
            font-size: 3.5rem;
            font-weight: 900;
            line-height: 1;
            margin-bottom: 1rem;
            text-transform: uppercase;
            letter-spacing: -0.05em;
        }

        .hero-tagline {
            color: var(--accent-light);
            font-size: 1.25rem;
            margin-bottom: 1rem;
            font-weight: 500;
        }

        .hero-description {
            color: rgba(255, 255, 255, 0.8);
            margin-bottom: 1.5rem;
            font-size: 0.95rem;
            line-height: 1.8;
        }

        .hero-badges {
            display: flex;
            gap: 0.5rem;
            flex-wrap: wrap;
            margin-bottom: 2rem;
        }

        .badge {
            background-color: rgba(255, 255, 255, 0.1);
            color: white;
            padding: 0.5rem 1rem;
            border-radius: 0.25rem;
            font-size: 0.75rem;
            font-weight: 600;
            border: 1px solid rgba(255, 255, 255, 0.2);
        }

        .hero-stats {
            display: flex;
            gap: 3rem;
            margin-top: 2rem;
        }

        .stat {
            display: flex;
            align-items: center;
            gap: 1rem;
        }

        .stat-value {
            font-size: 1.5rem;
            font-weight: bold;
        }

        .stat-label {
            font-size: 0.75rem;
            color: rgba(255, 255, 255, 0.7);
        }

        .hero-right {
            display: flex;
            justify-content: center;
        }

        .profile-card {
            width: 300px;
            aspect-ratio: 3/4;
            background: linear-gradient(135deg, rgba(255, 255, 255, 0.1), rgba(255, 255, 255, 0.05));
            border: 1px solid rgba(255, 255, 255, 0.2);
            border-radius: 1rem;
            display: flex;
            align-items: center;
            justify-content: center;
            backdrop-filter: blur(10px);
        }

        .profile-placeholder {
            text-align: center;
            color: rgba(255, 255, 255, 0.5);
        }

        .profile-placeholder .avatar {
            font-size: 4rem;
            margin-bottom: 1rem;
        }

        /* Video Section */
        .video-section {
            padding: 3rem 2rem;
            background: #f8fafc;
        }

        .section-title {
            font-size: 2rem;
            font-weight: bold;
            margin-bottom: 1rem;
            color: var(--primary);
        }

        .video-container {
            background: linear-gradient(135deg, #f5a5a5, #f87171);
            aspect-ratio: 16/9;
            border-radius: 1rem;
            display: flex;
            align-items: center;
            justify-content: center;
            color: white;
            margin-top: 1.5rem;
        }

        .video-placeholder {
            text-align: center;
        }

        .video-placeholder .play-icon {
            font-size: 3rem;
            margin-bottom: 0.5rem;
        }

        /* Languages Section */
        .languages-section {
            padding: 3rem 2rem;
        }

        .languages-grid {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
            gap: 1.5rem;
            margin-top: 1.5rem;
        }

        .language-card {
            background: white;
            border: 1px solid var(--muted-light);
            border-radius: 0.75rem;
            padding: 1.5rem;
            transition: all 0.3s ease;
        }

        .language-card:hover {
            border-color: var(--accent);
            box-shadow: 0 4px 12px rgba(239, 68, 68, 0.1);
        }

        .language-code {
            font-size: 1.5rem;
            font-weight: bold;
            color: var(--accent);
            margin-bottom: 0.5rem;
        }

        .language-name {
            font-weight: 600;
            font-size: 0.95rem;
            margin-bottom: 0.25rem;
        }

        .language-level {
            font-size: 0.875rem;
            color: var(--muted);
        }

        /* Skills Section */
        .skills-section {
            padding: 3rem 2rem;
            background: #f8fafc;
        }

        .skill-item {
            margin-bottom: 1.5rem;
        }

        .skill-header {
            display: flex;
            justify-content: space-between;
            margin-bottom: 0.5rem;
            font-size: 0.9rem;
        }

        .skill-bar {
            height: 0.5rem;
            background-color: var(--muted-light);
            border-radius: 9999px;
            overflow: hidden;
        }

        .skill-fill {
            height: 100%;
            background: linear-gradient(90deg, var(--accent), var(--accent-light));
            border-radius: 9999px;
        }

        /* Documents Section */
        .documents-section {
            padding: 3rem 2rem;
        }

        .documents-grid {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
            gap: 1.5rem;
            margin-top: 1.5rem;
        }

        .document-card {
            border-radius: 0.75rem;
            padding: 1.5rem;
            color: white;
            display: flex;
            flex-direction: column;
            justify-content: space-between;
            min-height: 200px;
            transition: transform 0.3s ease;
        }

        .document-card:hover {
            transform: translateY(-4px);
        }

        .document-title {
            font-weight: bold;
            margin-bottom: 1rem;
        }

        .document-badge {
            display: inline-block;
            background-color: rgba(255, 255, 255, 0.25);
            color: white;
            padding: 0.25rem 0.75rem;
            border-radius: 9999px;
            font-size: 0.75rem;
            font-weight: 600;
            margin-top: 0.5rem;
            width: fit-content;
        }

        .document-size {
            font-size: 0.875rem;
            opacity: 0.9;
        }

        /* Contact Section */
        .contact-section {
            background: var(--primary);
            color: white;
            padding: 3rem 2rem;
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
            gap: 2rem;
        }

        .contact-block {
            margin-bottom: 2rem;
        }

        .contact-title {
            font-weight: bold;
            margin-bottom: 1rem;
            font-size: 0.95rem;
            color: var(--accent-light);
        }

        .contact-list {
            list-style: none;
        }

        .contact-list li {
            font-size: 0.875rem;
            margin-bottom: 0.5rem;
            color: rgba(255, 255, 255, 0.8);
        }

        .contact-list a {
            color: var(--accent-light);
            text-decoration: none;
        }

        .contact-list a:hover {
            text-decoration: underline;
        }

        /* Footer */
        footer {
            background-color: #0f172a;
            color: rgba(255, 255, 255, 0.6);
            padding: 2rem;
            text-align: center;
            border-top: 1px solid rgba(255, 255, 255, 0.1);
            font-size: 0.875rem;
        }

        footer p {
            margin-bottom: 0.5rem;
        }

        .footer-credit {
            color: var(--accent);
        }

        /* Responsive */
        @media (max-width: 768px) {
            .hero {
                grid-template-columns: 1fr;
                padding: 2rem 1rem;
            }

            .hero-left h1 {
                font-size: 2.5rem;
            }

            nav {
                flex-direction: column;
                gap: 1rem;
            }

            nav .nav-links {
                flex-wrap: wrap;
                gap: 1rem;
            }

            .languages-grid {
                grid-template-columns: 1fr;
            }

            .documents-grid {
                grid-template-columns: 1fr;
            }

            .contact-section {
                grid-template-columns: 1fr;
            }
        }
    </style>
</head>
<body>
    <!-- Navigation -->
    <nav>
        <div class="logo">
            <div class="logo-circle">SLP</div>
            <span>${data.hero.name.split(" ").slice(0, 2).join(" ")}</span>
        </div>
        <ul class="nav-links">
            <li><a href="#presentation">Présentation</a></li>
            <li><a href="#competences">Compétences</a></li>
            <li><a href="#documents">Documents</a></li>
            <li><a href="#contact">Rendez-vous</a></li>
        </ul>
    </nav>

    <!-- Hero Section -->
    <section class="hero" id="presentation">
        <div class="hero-left">
            <div class="badge">PorteCV Étudiant Professionnel</div>
            <h1>${firstName}<br>${lastName}</h1>
            <p class="hero-tagline">${data.hero.tagline}</p>
            <p class="hero-description">${data.hero.description}</p>
            <div class="hero-badges">
                ${data.hero.searchTypes
                  .map((type) => `<div class="badge">${type}</div>`)
                  .join("")}
            </div>
            <div class="hero-stats">
                <div class="stat">
                    <span class="stat-value">${data.hero.projectsCount}+</span>
                    <div>
                        <div class="stat-label">Projets</div>
                    </div>
                </div>
                <div class="stat">
                    <span class="stat-value">${data.hero.skillsCount}+</span>
                    <div>
                        <div class="stat-label">Compétences</div>
                    </div>
                </div>
            </div>
        </div>
        <div class="hero-right">
            <div class="profile-card">
                <div class="profile-placeholder">
                    <div class="avatar">👤</div>
                    <div>Photo</div>
                </div>
            </div>
        </div>
    </section>

    ${data.video?.url ? `
    <!-- Video Section -->
    <section class="video-section" id="video">
        <h2 class="section-title">Ma Présentation en Vidéo</h2>
        <p style="color: var(--muted); margin-bottom: 1rem;">${data.video.title || "Découvrez mon parcours et mes ambitions"}</p>
        <div class="video-container">
            <div class="video-placeholder">
                <div class="play-icon">▶</div>
                <div>Vidéo</div>
            </div>
        </div>
    </section>
    ` : ""}

    ${data.languages.length > 0 ? `
    <!-- Languages Section -->
    <section class="languages-section" id="languages">
        <h2 class="section-title">Mes Compétences Linguistiques</h2>
        <div class="languages-grid">
            ${data.languages
              .map(
                (lang) => `
                <div class="language-card">
                    <div class="language-code">${lang.code}</div>
                    <div class="language-name">${lang.name}</div>
                    <div class="language-level">${lang.level}${
                  lang.isNative ? " - Natif" : ""
                }</div>
                </div>
            `
              )
              .join("")}
        </div>
    </section>
    ` : ""}

    ${data.skills.officeSuite.length > 0 || data.skills.digitalTools.length > 0 ? `
    <!-- Skills Section -->
    <section class="skills-section" id="skills">
        <h2 class="section-title">Mes Compétences</h2>

        ${data.skills.officeSuite.length > 0 ? `
        <div style="margin-top: 2rem;">
            <h3 style="font-weight: 600; margin-bottom: 1rem; color: var(--primary);">Suite Office</h3>
            ${data.skills.officeSuite
              .map(
                (skill) => `
                <div class="skill-item">
                    <div class="skill-header">
                        <span>${skill.name}</span>
                        <span>${skill.percentage}%</span>
                    </div>
                    <div class="skill-bar">
                        <div class="skill-fill" style="width: ${skill.percentage}%;"></div>
                    </div>
                </div>
            `
              )
              .join("")}
        </div>
        ` : ""}

        ${data.skills.digitalTools.length > 0 ? `
        <div style="margin-top: 2rem;">
            <h3 style="font-weight: 600; margin-bottom: 1rem; color: var(--primary);">Outils de Gestion</h3>
            ${data.skills.digitalTools
              .map(
                (skill) => `
                <div class="skill-item">
                    <div class="skill-header">
                        <span>${skill.name}</span>
                        <span>${skill.percentage}%</span>
                    </div>
                    <div class="skill-bar">
                        <div class="skill-fill" style="width: ${skill.percentage}%;"></div>
                    </div>
                </div>
            `
              )
              .join("")}
        </div>
        ` : ""}
    </section>
    ` : ""}

    ${data.documents.length > 0 ? `
    <!-- Documents Section -->
    <section class="documents-section" id="documents">
        <h2 class="section-title">Mes Documents Académiques</h2>
        <div class="documents-grid">
            ${data.documents
              .map(
                (doc) => `
                <div class="document-card" style="background: linear-gradient(135deg, ${getGradientColors(doc.color)});">
                    <div>
                        <div class="document-title">${doc.title}</div>
                        <div class="document-badge">${doc.badge}</div>
                    </div>
                    <div class="document-size">${doc.size}</div>
                </div>
            `
              )
              .join("")}
        </div>
    </section>
    ` : ""}

    <!-- Contact Section -->
    <section class="contact-section" id="contact">
        <div class="contact-block">
            <div class="contact-title">Navigation</div>
            <ul class="contact-list">
                <li><a href="#presentation">Présentation</a></li>
                ${data.video?.url ? `<li><a href="#video">Présentation Vidéo</a></li>` : ""}
                ${data.languages.length > 0 ? `<li><a href="#languages">Compétences Linguistiques</a></li>` : ""}
                ${data.skills.officeSuite.length > 0 || data.skills.digitalTools.length > 0 ? `<li><a href="#skills">Mes Compétences</a></li>` : ""}
                ${data.documents.length > 0 ? `<li><a href="#documents">Documents</a></li>` : ""}
            </ul>
        </div>

        <div class="contact-block">
            <div class="contact-title">Liens Rapides</div>
            <ul class="contact-list">
                <li><a href="#video">Présentation Vidéo</a></li>
                <li><a href="#languages">Compétences Linguistiques</a></li>
                <li><a href="#skills">Mes Compétences</a></li>
                <li><a href="#contact">Prendre Rendez-vous</a></li>
            </ul>
        </div>

        <div class="contact-block">
            <div class="contact-title">Contact</div>
            <ul class="contact-list">
                <li>Email: <a href="mailto:${data.contact.email}">${data.contact.email}</a></li>
                <li>Téléphone: <a href="tel:${data.contact.phone}">${data.contact.phone}</a></li>
                <li>Localisation: ${data.contact.location}</li>
                ${data.contact.linkedin ? `<li><a href="${data.contact.linkedin}" target="_blank">LinkedIn</a></li>` : ""}
            </ul>
        </div>
    </section>

    <!-- Footer -->
    <footer>
        <p>&copy; 2026 ${data.hero.name}. Tous droits réservés.</p>
        <p>Créé avec <span class="footer-credit">Gabon Talent Connect</span></p>
    </footer>
</body>
</html>`;
};

// Helper to convert color to gradient
function getGradientColors(color: string): string {
  const colorMap: { [key: string]: string } = {
    "from-red-400 to-pink-400": "#f87171, #f472b6",
    "from-slate-500 to-slate-700": "#64748b, #334155",
    "from-red-400 to-orange-300": "#f87171, #fed7aa",
    "from-blue-400 to-blue-600": "#60a5fa, #2563eb",
    "from-green-400 to-green-600": "#4ade80, #16a34a",
    "from-purple-400 to-purple-600": "#c084fc, #9333ea",
  };
  return colorMap[color] || "#f87171, #fed7aa";
}

// Download function
export const downloadPortfolioHTML = (html: string, filename: string = "portfolio.html") => {
  const blob = new Blob([html], { type: "text/html;charset=utf-8" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = filename;
  link.click();
  URL.revokeObjectURL(link.href);
};

// Download JSON function
export const downloadPortfolioJSON = (data: PortfolioData, filename: string = "portfolio.json") => {
  const json = JSON.stringify(data, null, 2);
  const blob = new Blob([json], { type: "application/json;charset=utf-8" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = filename;
  link.click();
  URL.revokeObjectURL(link.href);
};
