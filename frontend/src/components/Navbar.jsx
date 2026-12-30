import { useState } from "react";
import { useSelector } from "react-redux";
import { Link, NavLink } from "react-router-dom";
import { GiHamburgerMenu } from "react-icons/gi";
import { IoClose } from "react-icons/io5";
import { FiFileText } from "react-icons/fi";

const Navbar = () => {
  const [show, setShow] = useState(false);
  const { isAuthenticated, authChecked } = useSelector((state) => state.user);

  const close = () => setShow(false);

  return (
    <header className="topbar">
      <div className="topbar-inner">
        <Link to="/" className="brand-name" onClick={close}>
          TALENT PARK
        </Link>

        <button
          type="button"
          className="menu-toggle"
          aria-label={show ? "Close menu" : "Open menu"}
          aria-expanded={show}
          onClick={() => setShow(!show)}
        >
          {show ? <IoClose /> : <GiHamburgerMenu />}
        </button>

        <nav className={show ? "nav-links is-open" : "nav-links"}>
          <NavLink to="/" onClick={close}>
            Home
          </NavLink>

          <NavLink to="/jobs" onClick={close}>
            Jobs
          </NavLink>

          <NavLink to="/resume-analyzer" onClick={close}>
            <FiFileText className="nav-icon" />
            Resume Analyzer
          </NavLink>

          {isAuthenticated ? (
            <NavLink to="/dashboard" onClick={close}>
              Dashboard
            </NavLink>
          ) : (
            authChecked && (
              <Link to="/login" className="button nav-cta" onClick={close}>
                Log in
              </Link>
            )
          )}
        </nav>
      </div>
    </header>
  );
};

export default Navbar;
