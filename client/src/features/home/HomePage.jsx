import { Link } from "react-router-dom";
import { useAuth } from "../auth/AuthContext.jsx";
import { useLanguage } from "../../shared/LanguageContext.jsx";
import "./home.css";

function Icon({ children }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {children}
    </svg>
  );
}

const sectionIcons = {
  services: (
    <Icon>
      <rect x="3" y="3" width="7" height="7" rx="1" />
      <rect x="14" y="3" width="7" height="7" rx="1" />
      <rect x="3" y="14" width="7" height="7" rx="1" />
      <rect x="14" y="14" width="7" height="7" rx="1" />
    </Icon>
  ),
  steps: (
    <Icon>
      <rect x="3" y="4" width="5" height="5" rx="1" />
      <rect x="3" y="15" width="5" height="5" rx="1" />
      <path d="M11 6.5h10M11 17.5h10" />
    </Icon>
  ),
  support: (
    <Icon>
      <path d="M12 3l7 3v6c0 4.5-3 7.7-7 9-4-1.3-7-4.5-7-9V6l7-3z" />
      <path d="M12 10.5c-1.5-1.6-4-.3-3 1.6.5 1 1.8 2 3 3 1.2-1 2.5-2 3-3 1-1.9-1.5-3.2-3-1.6z" />
    </Icon>
  ),
  closing: (
    <Icon>
      <circle cx="12" cy="12" r="9" />
      <path d="M9 12h6m-2.5-2.5L15 12l-2.5 2.5" />
    </Icon>
  ),
};

const serviceIcons = {
  "/assistant": (
    <Icon>
      <path d="M20 15a3 3 0 0 1-3 3H8l-4 3v-4a3 3 0 0 1-1-2.2V6a3 3 0 0 1 3-3h11a3 3 0 0 1 3 3z" />
      <path d="M8 9h8M8 13h5" />
    </Icon>
  ),
  "/cases": (
    <Icon>
      <path d="M6 3h8l4 4v14H6z" />
      <path d="M14 3v4h4M9 12h6M9 16h6" />
    </Icon>
  ),
  "/lawyers": (
    <Icon>
      <path d="M12 3v16M6 19h12M4 7h16M4 7l-2 6h4L4 7zM20 7l-2 6h4l-2-6z" />
    </Icon>
  ),
  "/incidents": (
    <Icon>
      <path d="M12 3l7 3v6c0 4.5-3 7.7-7 9-4-1.3-7-4.5-7-9V6l7-3z" />
      <path d="M12 8v5M12 16h.01" />
    </Icon>
  ),
};

function SectionLabel({ icon, children }) {
  return (
    <p className="section-label">
      <span className="section-icon">{icon}</span>
      <span>{children}</span>
    </p>
  );
}

function SunriseScene() {
  return (
    <svg
      className="hero-scene"
      viewBox="0 0 1440 520"
      preserveAspectRatio="xMidYMax slice"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <radialGradient id="sun-glow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#F2D38C" stopOpacity="0.72" />
          <stop offset="55%" stopColor="#F7E3B6" stopOpacity="0.32" />
          <stop offset="100%" stopColor="#FAF7EF" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="sun-core" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#F6DA99" stopOpacity="0.9" />
          <stop offset="65%" stopColor="#EFC97B" stopOpacity="0.5" />
          <stop offset="100%" stopColor="#EFC97B" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="path-light" x1="0" y1="1" x2="0" y2="0">
          <stop offset="0%" stopColor="#F3E2BC" stopOpacity="0.95" />
          <stop offset="100%" stopColor="#FAF7EF" stopOpacity="0.85" />
        </linearGradient>
      </defs>

      <g className="hero-sunrise">
        <ellipse cx="720" cy="330" rx="520" ry="300" fill="url(#sun-glow)" />
        <circle cx="720" cy="325" r="95" fill="url(#sun-core)" />
        <g fill="var(--accent)" opacity="0.16">
          <polygon points="720,325 470,0 550,0" />
          <polygon points="720,325 635,0 685,0" />
          <polygon points="720,325 755,0 805,0" />
          <polygon points="720,325 890,0 970,0" />
          <polygon points="720,325 1040,35 1115,85" />
          <polygon points="720,325 325,85 400,35" />
        </g>
      </g>

      <path
        d="M0 345 C 180 295, 330 315, 500 345 C 650 370, 800 355, 960 320 C 1120 285, 1290 300, 1440 335 L1440 520 L0 520Z"
        fill="var(--primary-soft)"
      />
      <path
        d="M0 395 C 200 345, 380 380, 560 400 C 720 418, 880 380, 1060 355 C 1220 333, 1350 355, 1440 380 L1440 520 L0 520Z"
        fill="var(--primary-mid)"
        opacity="0.55"
      />
      <path
        d="M0 445 C 190 405, 360 430, 540 455 C 700 476, 860 450, 1020 425 C 1200 398, 1330 420, 1440 440 L1440 520 L0 520Z"
        fill="var(--primary)"
      />

      <path
        d="M665 520 C 690 470, 690 430, 712 355 L728 355 C 750 430, 750 470, 775 520 Z"
        fill="url(#path-light)"
      />
      <path
        d="M665 520 C 690 470, 690 430, 712 355 M775 520 C 750 470, 750 430, 728 355"
        fill="none"
        stroke="var(--accent)"
        strokeOpacity="0.5"
        strokeWidth="2"
      />
    </svg>
  );
}

export default function HomePage() {
  const { user } = useAuth();
  const { copy } = useLanguage();
  const home = copy.home;

  return (
    <main className="home-page">
      <section className="hero" aria-labelledby="home-title">
        <SunriseScene />
        <div className="container hero-content">
          <p className="hero-kicker">{home.label}</p>
          <h1 id="home-title" className="hero-title">{home.title}</h1>
          <p className="hero-description">{home.description}</p>
          <div className="hero-actions">
            <a className="button button--primary" href="#services">
              {home.exploreServices}
            </a>
            <Link className="button button--outline" to="/incidents">
              {home.heroReport}
            </Link>
          </div>
        </div>
      </section>

      <section id="services" className="home-band home-band--light" aria-labelledby="services-title">
        <div className="container">
          <div className="section-header">
            <SectionLabel icon={sectionIcons.services}>{home.servicesLabel}</SectionLabel>
            <h2 id="services-title" className="home-section-heading">{home.supportTitle}</h2>
          </div>
          <div className="service-grid">
            {home.services.map((service) => (
              <article key={service.title} className="service-card">
                <span className="service-icon">{serviceIcons[service.to]}</span>
                <h3 className="service-card-title">{service.title}</h3>
                <p className="service-card-copy">{service.copy}</p>
                <Link className="service-link" to={service.to}>
                  {service.cta} <span aria-hidden="true">→</span>
                </Link>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section id="introduction" className="home-band home-band--cream" aria-labelledby="intro-title">
        <div className="container">
          <div className="intro-panel">
            <SectionLabel icon={sectionIcons.support}>{home.supportLabel}</SectionLabel>
            <h2 id="intro-title" className="home-section-heading">{home.notAloneTitle}</h2>
            <p className="intro-lead">{home.intro}</p>
            <p className="home-section-copy">{home.notAloneCopy}</p>
            <div className="support-panel-links">
              <Link className="button button--outline" to="/assistant">
                {home.assistantLink}
              </Link>
              <Link className="button button--outline" to="/lawyers">
                {home.lawyersLink}
              </Link>
              <Link className="button button--outline" to="/incidents">
                {home.reportLink}
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section id="how-it-works" className="home-band home-band--light" aria-labelledby="how-title">
        <div className="container">
          <div className="section-header">
            <SectionLabel icon={sectionIcons.steps}>{home.howLabel}</SectionLabel>
            <h2 id="how-title" className="home-section-heading">{home.howTitle}</h2>
          </div>
          <ol className="steps-grid">
            {home.steps.map((step, index) => (
              <li key={step.title} className="step-card">
                <span className="step-number" aria-hidden="true">{index + 1}</span>
                <h3 className="step-title">{step.title}</h3>
                <p className="step-copy">{step.copy}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="home-band home-band--closing" aria-labelledby="closing-title">
        <div className="container">
          <div className="closing-banner">
            <SectionLabel icon={sectionIcons.closing}>{home.closingLabel}</SectionLabel>
            <h2 id="closing-title" className="closing-title">{home.closingTitle}</h2>
            <p className="closing-copy">{home.closingCopy}</p>
            <Link className="button button--accent" to={user ? "/dashboard" : "/register"}>
              {home.getStarted}
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
