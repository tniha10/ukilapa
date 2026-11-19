
import './App.css'

function App() {
  return (
    <>
      {/* Navigation */}
      <header className="navbar">
        <a href="#" className="logo">
          <span className="logo-icon">⚖</span>
          <span>Ukil<span className="logo-highlight">Apa</span></span>
        </a>

        <nav className="nav-links">
          <a href="#home">Home</a>
          <a href="#services">Our Services</a>
          <a href="#how-it-works">How It Works</a>
          <a href="#about">About Us</a>
        </nav>

        <div className="nav-buttons">
          <a href="#login" className="login-btn">Log In</a>
          <a href="#register" className="signup-btn">Get Started</a>
        </div>
      </header>

      <main>
        {/* Hero Section */}
        <section className="hero-section" id="home">
          <div className="hero-content">
            <span className="eyebrow">
              YOUR RIGHTS MATTER. YOUR VOICE MATTERS.
            </span>

            <h1>
              Legal Support,
              <br />
              <span>Made Accessible</span>
              <br />
              for Every Woman.
            </h1>

            <p className="hero-description">
              Understanding your rights should never be difficult.
              Get accessible legal information, connect with lawyers,
              and find the support you deserve.
            </p>

            <div className="hero-buttons">
              <a href="#services" className="primary-btn">
                Explore Services <span>→</span>
              </a>

              <a href="#how-it-works" className="secondary-btn">
                How It Works
              </a>
            </div>

            <div className="hero-note">
              <span>✦</span>
              Built with care for women across Bangladesh
            </div>
          </div>

          {/* Hero Visual */}
          <div className="hero-visual">
            <div className="visual-circle"></div>

            <div className="support-card">
              <div className="support-card-top">
                <span className="card-icon">♡</span>
                <span className="online-status">Here to support you</span>
              </div>

              <h3>You are not alone.</h3>
              <p>
                Take the first step towards understanding
                your legal rights.
              </p>

              <div className="support-divider"></div>

              <div className="support-option">
                <span className="option-icon">✦</span>
                <div>
                  <strong>AI Legal Assistant</strong>
                  <small>Get legal information</small>
                </div>
                <span className="option-arrow">→</span>
              </div>

              <div className="support-option">
                <span className="option-icon">⚖</span>
                <div>
                  <strong>Find a Lawyer</strong>
                  <small>Explore legal consultation</small>
                </div>
                <span className="option-arrow">→</span>
              </div>

              <div className="support-option">
                <span className="option-icon">♧</span>
                <div>
                  <strong>Report an Incident</strong>
                  <small>Share your concern securely</small>
                </div>
                <span className="option-arrow">→</span>
              </div>
            </div>

            <div className="floating-note">
              <span>বাংলা</span>
              <div>
                <strong>Your voice matters</strong>
                <small>Support in your language</small>
              </div>
            </div>
          </div>
        </section>

        {/* Introduction Section */}
        <section className="intro-section" id="about">
          <span className="section-label">WHY UKILAPA?</span>
          <h2>
            Making legal support
            <br />
            easier to <span>reach and understand.</span>
          </h2>
          <p>
            UkilApa aims to make legal information and support
            more accessible for women in Bangladesh through
            technology and guided legal assistance.
          </p>
        </section>

        {/* Services Section */}
        <section className="services-section" id="services">
          <div className="section-heading">
            <div>
              <span className="section-label">WHAT WE OFFER</span>
              <h2>Support when you need it.</h2>
            </div>
            <p>
              Explore the tools designed to help you
              understand and access legal support.
            </p>
          </div>

          <div className="services-grid">
            <div className="service-card">
              <span className="service-icon">✦</span>
              <h3>AI Legal Assistant</h3>
              <p>
                Get guidance and information about
                Bangladesh-focused legal topics.
              </p>
              <a href="#login">Explore service →</a>
            </div>

            <div className="service-card">
              <span className="service-icon">▤</span>
              <h3>Case Summary</h3>
              <p>
                Generate, edit, and save summaries
                of your legal case information.
              </p>
              <a href="#login">Explore service →</a>
            </div>

            <div className="service-card">
              <span className="service-icon">⚖</span>
              <h3>Find a Lawyer</h3>
              <p>
                Search for lawyers and explore
                consultation opportunities.
              </p>
              <a href="#login">Explore service →</a>
            </div>

            <div className="service-card">
              <span className="service-icon">♡</span>
              <h3>Incident Reporting</h3>
              <p>
                Submit an incident report and
                follow its status using a tracking ID.
              </p>
              <a href="#login">Explore service →</a>
            </div>
          </div>
        </section>

        {/* How It Works */}
        <section className="how-section" id="how-it-works">
          <span className="section-label">SIMPLE PROCESS</span>
          <h2>Getting support starts here.</h2>

          <div className="steps-grid">
            <div className="step-card">
              <span>01</span>
              <h3>Create an Account</h3>
              <p>Register and set up your profile.</p>
            </div>

            <div className="step-card">
              <span>02</span>
              <h3>Explore Your Options</h3>
              <p>Choose the legal support you need.</p>
            </div>

            <div className="step-card">
              <span>03</span>
              <h3>Get Connected</h3>
              <p>Access information and consultation support.</p>
            </div>
          </div>
        </section>

        {/* Call to Action */}
        <section className="cta-section">
          <div>
            <span className="section-label">YOUR JOURNEY STARTS HERE</span>
            <h2>Knowledge is power. Support makes a difference.</h2>
            <p>
              Take a step towards understanding your rights.
            </p>
          </div>

          <a href="#register" className="cta-button">
            Get Started →
          </a>
        </section>
      </main>

      {/* Footer */}
      <footer className="footer">
        <a href="#" className="logo footer-logo">
          <span className="logo-icon">⚖</span>
          <span>Ukil<span className="logo-highlight">Apa</span></span>
        </a>

        <p>
          Making legal support more accessible for women in Bangladesh.
        </p>

        <span className="copyright">
          © 2026 UkilApa. All rights reserved.
        </span>
      </footer>
    </>
  )
}

export default App
