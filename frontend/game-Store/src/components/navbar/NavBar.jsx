import { useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";
import "../../css/styles.css";

const NavBar = () => {
  const { user, logout, isAuthenticated } = useAuth();
  const [navActive, setNavActive] = useState(false);

  const toggleNav = () => {
    setNavActive(!navActive);
  };

  const closeNav = () => {
    setNavActive(false);
  };

  return (
    <header className="header">
      <div className="container">
        <div className="header-content">
          <Link to="/" className="logo" onClick={closeNav}>Game Town</Link>
          <nav className={`nav ${navActive ? 'active' : ''}`}>
            <Link to="/" className="nav-link" onClick={closeNav}>Home</Link>
            <Link to="/products" className="nav-link" onClick={closeNav}>Games</Link>
            <Link to="/psplus" className="nav-link" onClick={closeNav}>Ps Plus</Link>
          </nav>
          <div className="header-actions">
            {isAuthenticated ? (
              <div className="user-info">
                <span className="user-name">Welcome, {user.fullname}</span>
                <button onClick={logout} className="btn-logout">Logout</button>
              </div>
            ) : (
              <>
                <Link to="/login" className="btn-login">Login</Link>
                <Link to="/signup" className="btn-signup">Signup</Link>
              </>
            )}
            <Link to="/cart" className="cart-btn">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="9" cy="21" r="1" />
                <circle cx="20" cy="21" r="1" />
                <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
              </svg>
              <span className="cart-count">{ }</span>
            </Link>
            <div className={`hamburger ${navActive ? 'active' : ''}`} onClick={toggleNav}>
              <span></span>
              <span></span>
              <span></span>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};

export default NavBar;
