import { useSelector } from "react-redux";
import { Link } from "react-router-dom";
import {
  FiSearch,
  FiUsers,
  FiTarget,
  FiArrowUpRight,
  FiBriefcase,
  FiCheckCircle,
} from "react-icons/fi";

const Home = () => {
  const { isAuthenticated, user } = useSelector((state) => state.user);

  return (
    <main className="home-page">
      {/* HERO SECTION - Visible to everyone */}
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
            Discover opportunities, connect with employers, and take the next
            step in your career with Talent Park.
          </p>

          <div className="home-actions">
            <Link to="/jobs" className="home-primary-button">
              Explore jobs <FiArrowUpRight />
            </Link>

            {isAuthenticated ? (
              <Link to="/dashboard" className="home-secondary-button">
                My dashboard
              </Link>
            ) : (
              <Link to="/register" className="home-secondary-button">
                Get started
              </Link>
            )}
          </div>

          <div className="home-trust-note">
            <FiCheckCircle />
            <span>A simpler way to find opportunities and talent.</span>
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
              Explore roles that match your interests and professional goals.
            </p>

            <div className="home-card-divider"></div>

            <div className="home-card-bottom">
              <div>
                <span className="home-card-small">READY WHEN YOU ARE</span>
                <strong>Discover your potential.</strong>
              </div>

              <Link to="/jobs" aria-label="Explore jobs">
                <FiArrowUpRight />
              </Link>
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

      {/* ADDITIONAL CONTENT - Only visible after login */}
      {isAuthenticated && (
        <>
          <section className="home-paths">
            <div className="home-section-heading">
              <div>
                <span className="home-section-label">GET STARTED</span>
                <h2>Everything you need to move ahead.</h2>
              </div>

              <p>
                Whether you're looking for your next job or searching for the
                right candidate, Talent Park brings opportunities closer.
              </p>
            </div>

            <div className="home-feature-grid">
              <article className="home-feature-card">
                <div className="home-feature-icon blue">
                  <FiSearch />
                </div>

                <h3>Explore opportunities</h3>

                <p>
                  Browse job openings and discover roles that fit your skills
                  and interests.
                </p>

                <Link to="/jobs">
                  Find jobs <FiArrowUpRight />
                </Link>
              </article>

              <article className="home-feature-card">
                <div className="home-feature-icon purple">
                  <FiUsers />
                </div>

                <h3>Connect with talent</h3>

                <p>
                  Employers can post openings, review applications, and find
                  suitable candidates.
                </p>

                <Link
                  to={user?.role === "Employer" ? "/dashboard" : "/register"}
                >
                  {user?.role === "Employer"
                    ? "Open dashboard"
                    : "Join as an employer"}{" "}
                  <FiArrowUpRight />
                </Link>
              </article>

              <article className="home-feature-card">
                <div className="home-feature-icon green">
                  <FiTarget />
                </div>

                <h3>Search your way</h3>

                <p>
                  Narrow down opportunities by location, professional domain, or
                  job title.
                </p>

                <Link to="/jobs">
                  Start searching <FiArrowUpRight />
                </Link>
              </article>
            </div>
          </section>

          <section className="home-bottom-cta">
            <div>
              <span>YOUR NEXT STEP</span>
              <h2>Ready to discover what's possible?</h2>
              <p>Take the next step towards your career goals today.</p>
            </div>

            <Link to="/dashboard">
              Visit dashboard <FiArrowUpRight />
            </Link>
          </section>
        </>
      )}
    </main>
  );
};

export default Home;
