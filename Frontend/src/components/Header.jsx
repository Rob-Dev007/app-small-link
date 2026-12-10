import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { FiGithub, FiMenu, FiX } from "react-icons/fi";
import Logo from "./ui/Logo";
import ThemeToggle from "./ui/ThemeToggle";
import UseAuth from "../hooks/UseAuth";
import { REPO_URL } from "../config/enlaces";

const SECCIONES = [
  { href: "/#como-funciona", texto: "Cómo funciona" },
  { href: "/#funciones", texto: "Funciones" },
  { href: "/#planes", texto: "Precio" },
  { href: "/#preguntas", texto: "Preguntas" },
];

const Header = () => {
  const [abierto, setAbierto] = useState(false);
  const { auth } = UseAuth();
  const conSesion = Boolean(auth?._id);
  const cerrar = () => setAbierto(false);

  // Transparente arriba del todo; con fondo difuminado al hacer scroll
  const [conScroll, setConScroll] = useState(false);
  useEffect(() => {
    const alMover = () => setConScroll(window.scrollY > 8);
    alMover();
    window.addEventListener("scroll", alMover, { passive: true });
    return () => window.removeEventListener("scroll", alMover);
  }, []);
  const solido = conScroll || abierto;

  return (
    <header
      className={`sticky top-0 z-40 border-b transition-colors duration-300 ${
        solido
          ? "border-zinc-900/10 bg-white/75 backdrop-blur-xl dark:border-white/10 dark:bg-zinc-950/75"
          : "border-transparent bg-transparent"
      }`}
    >
      <nav className="container-app flex h-16 items-center justify-between gap-4" aria-label="Principal">
        <Logo />

        <div className="hidden items-center gap-1 md:flex">
          {SECCIONES.map((s) => (
            <a key={s.href} href={s.href} className="rounded-lg px-3 py-2 text-sm font-medium text-zinc-600 transition hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-white">
              {s.texto}
            </a>
          ))}
        </div>

        <div className="hidden items-center gap-2 md:flex">
          <ThemeToggle />
          <a href={REPO_URL} target="_blank" rel="noreferrer" className="btn-icon" aria-label="Código en GitHub">
            <FiGithub className="h-4 w-4" />
          </a>
          {conSesion ? (
            <Link to="/dashboard" className="btn-primary">Ir al panel</Link>
          ) : (
            <>
              <Link to="/login" className="btn-ghost">Iniciar sesión</Link>
              <Link to="/registrar" className="btn bg-zinc-950 text-white hover:bg-zinc-800 dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200">Crear cuenta</Link>
            </>
          )}
        </div>

        <button
          type="button"
          className="btn-icon md:hidden"
          onClick={() => setAbierto((v) => !v)}
          aria-expanded={abierto}
          aria-controls="menu-movil"
          aria-label={abierto ? "Cerrar menú" : "Abrir menú"}
        >
          {abierto ? <FiX className="h-5 w-5" /> : <FiMenu className="h-5 w-5" />}
        </button>
      </nav>

      {abierto && (
        <div id="menu-movil" className="animate-fade-up border-t border-slate-200 dark:border-zinc-800 md:hidden">
          <div className="container-app flex flex-col gap-1 py-4">
            {SECCIONES.map((s) => (
              <a key={s.href} href={s.href} onClick={cerrar} className="btn-ghost justify-start">
                {s.texto}
              </a>
            ))}
            <div className="my-2 flex items-center justify-between px-4">
              <span className="text-sm text-slate-500 dark:text-zinc-400">Tema</span>
              <ThemeToggle />
            </div>
            {conSesion ? (
              <Link to="/dashboard" onClick={cerrar} className="btn-primary">Ir al panel</Link>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                <Link to="/login" onClick={cerrar} className="btn-secondary">Iniciar sesión</Link>
                <Link to="/registrar" onClick={cerrar} className="btn-primary">Crear cuenta</Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
};

export default Header;
