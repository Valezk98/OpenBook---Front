import { useContext, useState } from "react";
import { Link } from "react-router";
import { AuthContext } from "../../context/AuthContext";
import ThemeToggle from "./ThemeToggle.jsx";

export default function Navbar() {
  const { user, logout } = useContext(AuthContext);
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const closeMenu = () => setIsMenuOpen(false);

  const handleLogout = () => {
    logout();
    closeMenu();
  };

  return (
    <header className="site-header">
      <nav className="site-nav">
        <Link to="/" className="site-brand" onClick={closeMenu}>
          OpenBook
        </Link>

        <div className="site-nav__right">
          <ThemeToggle />

          <div className="site-nav__links hidden lg:flex">
            {user?.role === "admin" && (
              <Link to="/admin" className="site-nav__link">
                Administración
              </Link>
            )}

            <Link to="/" className="site-nav__link">Inicio</Link>

            {!user ? (
              <>
                <Link to="/login" className="site-nav__link">Ingresar</Link>
                <Link to="/register" className="site-nav__register">Registrarse</Link>
              </>
            ) : (
              <>
                <Link to="/profile" className="site-nav__link">Mi perfil</Link>
                <Link to="/library" className="site-nav__link">Mi biblioteca</Link>
                <button onClick={logout} className="site-nav__logout">
                  Cerrar sesión
                </button>
              </>
            )}
          </div>

          <button
            type="button"
            className="site-nav__toggle lg:hidden"
            aria-label={isMenuOpen ? "Cerrar menú" : "Abrir menú"}
            aria-expanded={isMenuOpen}
            aria-controls="site-mobile-menu"
            onClick={() => setIsMenuOpen((open) => !open)}
          >
            <i className={`bx ${isMenuOpen ? "bx-x" : "bx-menu"}`}></i>
          </button>
        </div>
      </nav>

      {isMenuOpen && (
        <div id="site-mobile-menu" className="nav-menu lg:hidden">
          {user?.role === "admin" && (
            <Link to="/admin" className="nav-menu__link" onClick={closeMenu}>
              Administración
            </Link>
          )}

          <Link to="/" className="nav-menu__link" onClick={closeMenu}>
            Inicio
          </Link>

          {!user ? (
            <>
              <Link to="/login" className="nav-menu__link" onClick={closeMenu}>
                Ingresar
              </Link>
              <Link to="/register" className="nav-menu__link" onClick={closeMenu}>
                Registrarse
              </Link>
            </>
          ) : (
            <>
              <Link to="/profile" className="nav-menu__link" onClick={closeMenu}>
                Mi perfil
              </Link>
              <Link to="/library" className="nav-menu__link" onClick={closeMenu}>
                Mi biblioteca
              </Link>
              <button onClick={handleLogout} className="nav-menu__link nav-menu__logout">
                Cerrar sesión
              </button>
            </>
          )}
        </div>
      )}
    </header>
  );
}
