import { Link } from "react-router-dom";
import { useAuth } from "../auth/AuthContext.jsx";
import { useLanguage } from "../../shared/LanguageContext.jsx";

export default function HomePage() {
  const { user } = useAuth();
  const { copy } = useLanguage();
  const home = copy.home;

  return (
    <main className="page">
      <div className="home">
        <section className="home-section" aria-labelledby="home-title">
          <div className="hero">
            <p className="eyebrow">{home.label}</p>
            <h1 id="home-title" className="hero-title">{home.title}</h1>
            <p className="hero-description">{home.description}</p>
            <div className="hero-actions">
              <a className="button hero-button-gold" href="#services">
                {home.exploreServices}
              </a>
              <a className="button hero-button-outline" href="#how-it-works">
                {home.howItWorks}
              </a>
            </div>
          </div>

          <div className="support-panel" role="note">
            <span className="bangla-cue" lang="bn">{home.banglaCue}</span>
            <h2 className="support-panel-title">{home.notAloneTitle}</h2>
            <p className="support-panel-copy">{home.notAloneCopy}</p>
            <div className="support-panel-links">
              <Link className="button secondary-button" to="/assistant">
                {home.assistantLink}
              </Link>
              <Link className="button secondary-button" to="/lawyers">
                {home.lawyersLink}
              </Link>
              <Link className="button secondary-button" to="/incidents">
                {home.reportLink}
              </Link>
            </div>
          </div>
        </section>

        <section className="home-section">
          <div className="home-intro">
            <h2 className="home-intro-title">{home.intro}</h2>
          </div>
        </section>

        <section id="services" className="home-section" aria-labelledby="services-title">
          <h2 id="services-title" className="home-section-heading">{home.supportTitle}</h2>
          <div className="service-grid">
            {home.services.map((service) => (
              <article key={service.title} className="service-card">
                <h3 className="service-card-title">{service.title}</h3>
                <p className="service-card-copy">{service.copy}</p>
                <Link className="service-link" to={service.to}>
                  {service.cta} <span aria-hidden="true">→</span>
                </Link>
              </article>
            ))}
          </div>
        </section>

        <section id="how-it-works" className="home-section" aria-labelledby="how-title">
          <h2 id="how-title" className="home-section-heading">{home.howTitle}</h2>
          <ol className="steps-grid">
            {home.steps.map((step, index) => (
              <li key={step.title} className="step-card">
                <span className="step-number" aria-hidden="true">{index + 1}</span>
                <h3 className="step-title">{step.title}</h3>
                <p className="step-copy">{step.copy}</p>
              </li>
            ))}
          </ol>
        </section>

        <section className="closing-banner" aria-labelledby="closing-title">
          <h2 id="closing-title" className="closing-title">{home.closingTitle}</h2>
          <p className="home-section-copy">{home.closingCopy}</p>
          <Link className="button" to={user ? "/dashboard" : "/register"}>
            {home.getStarted}
          </Link>
        </section>
      </div>
    </main>
  );
}
