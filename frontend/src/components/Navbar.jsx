import { NavLink } from "react-router-dom";

function Navbar() {
  return (
    <header className="navbar">
      <div className="navbar-inner">
        <NavLink to="/" end className="brand" aria-label="MediExplain home">
          <span className="brand-mark" aria-hidden="true">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M7 3h7l5 5v11a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Z" />
              <path d="M14 3v5h5" />
              <path d="M12 11v7" />
              <path d="M8.5 14.5h7" />
            </svg>
          </span>

          <span>
            MediExplain
            <span className="brand-caption">MEDICAL RECORD UNDERSTANDING</span>
          </span>
        </NavLink>

        <nav className="nav-links" aria-label="Main navigation">
          <NavLink to="/" end className="nav-link">
            Upload
          </NavLink>

          <NavLink to="/auth" className="nav-link nav-cta">
            My Profile ↗
          </NavLink>
        </nav>
      </div>
    </header>
  );
}

export default Navbar;