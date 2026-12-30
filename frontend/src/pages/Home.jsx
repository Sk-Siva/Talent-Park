import { Link } from "react-router-dom";
import {
  FiTarget,
  FiArrowUpRight,
  FiBriefcase,
  FiCheckCircle,
  FiFileText,
} from "react-icons/fi";

const Home = () => {
  return (
    <main className="home-page">
      <section className="home-hero">
        <div className="home-hero-content">
          <span className="home-eyebrow">
            <span className="home-eyebrow-dot"></span>
            YOUR CAREER JOURNEY STARTS HERE
          </span>

          <h1>
            Find work that
            <br />
            <span>moves you forward.</span>
          </h1>

          <p className="home-description">
            Discover opportunities, connect with employers, and prepare yourself
            for your next career move with Talent Park.
          </p>

          <div className="home-actions">
            <Link to="/jobs" className="home-primary-button">
              Explore jobs <FiArrowUpRight />
            </Link>

            <Link to="/resume-analyzer" className="home-secondary-button">
              Analyze resume <FiFileText />
            </Link>
          </div>

          <div className="home-trust-note">
            <FiCheckCircle />
            <span>
              A simpler way to find opportunities and grow your career.
            </span>
          </div>
        </div>

        <div className="home-visual">
          <div className="home-visual-glow"></div>

          <div className="home-main-card">
            <div className="home-card-top">
              <div className="home-card-icon">
                <FiBriefcase />
              </div>
              <span className="home-card-tag">CAREER OPPORTUNITIES</span>
            </div>

            <h2>Your next chapter starts with one opportunity.</h2>

            <p>
              Explore roles that match your interests, skills and professional
              goals.
            </p>

            <div className="home-card-divider"></div>

            <div className="home-card-bottom">
              <div>
                <span className="home-card-small">READY WHEN YOU ARE</span>
                <strong>Discover your potential.</strong>
              </div>
            </div>
          </div>

          <div className="home-floating-card">
            <div className="home-floating-icon">
              <FiTarget />
            </div>
            <div>
              <strong>Find your direction</strong>
              <span>Search by role and domain</span>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
};

export default Home;
