import { useEffect } from "react";
import useLocalStorage from "../../hooks/useLocalStorage";

export default function ThemeToggle() {
  const [theme, setTheme] = useLocalStorage("theme", "light");

  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
  }, [theme]);

  return (
    <button
      type="button"
      className="site-nav__link"
      aria-label="Cambiar tema"
      onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
    >
      {theme === "dark" ? <i className="bx bx-sun cursor-pointer items-center justify-center text-2xl text-amber-400"></i> : <i className="bx bx-moon cursor-pointer items-center justify-center text-2xl text-amber-700"></i>}
    </button>
  );
}
