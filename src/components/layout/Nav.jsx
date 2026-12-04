import { useContext } from "react";
import { Link } from "react-router";
import { AuthContext } from "../../context/AuthContext";
import ThemeToggle from "./ThemeToggle.jsx";

export default function Navbar() {
  const { user, logout } = useContext(AuthContext);

  return (
    <header className={`site-header`}>
      <nav className="site-nav">
        <Link to="/" className="site-brand">OpenBook</Link>


        <div className="site-nav__links">

          <ThemeToggle />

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

          <i className="bx bx-menu text-3xl cursor-pointer lg:hidden!"></i>
        </div>
      </nav>
    </header>
  );
}
