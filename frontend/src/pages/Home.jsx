import { useSelector } from "react-redux";
import { Link } from "react-router-dom";
import { FiSearch, FiUsers, FiTarget } from "react-icons/fi";

const Home = () => {
  const { isAuthenticated } = useSelector((state) => state.user);

  return (
    <div className="page home">
      <header className="hero">
        <h1>Welcome to Talent Park</h1>
        <p>Where talent meets opportunity</p>
        <div className="hero-actions">
          <Link to="/jobs" className="button button-accent">Browse jobs</Link>
          {isAuthenticated ? (
            <Link to="/dashboard" className="button button-ghost">Go to dashboard</Link>
          ) : (
            <Link to="/register" className="button button-ghost">Create an account</Link>
          )}
        </div>
      </header>

      <section className="paths">
        <div className="path">
          <span className="path-icon"><FiSearch aria-hidden="true" /></span>
          <h2>Find your job here</h2>
          <p>Explore job opportunities that match your expertise.</p>
          <Link to="/jobs">See open jobs</Link>
        </div>
        <div className="path">
          <span className="path-icon"><FiUsers aria-hidden="true" /></span>
          <h2>Find job seekers here</h2>
          <p>Employers can discover top talent easily and hire the best candidates.</p>
          <Link to={isAuthenticated ? "/dashboard" : "/register"}>
            {isAuthenticated ? "Open your dashboard" : "Register as an employer"}
          </Link>
        </div>
        <div className="path">
          <span className="path-icon"><FiTarget aria-hidden="true" /></span>
          <h2>Search your way</h2>
          <p>Filter openings by city and domain, or search by job title.</p>
        </div>
      </section>
    </div>
  );
};

export default Home;
