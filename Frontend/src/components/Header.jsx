import { useCallback, useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { FiGithub } from "react-icons/fi";
import MobileMenu from "./MobileMenu";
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
  const { auth } = UseAuth();
  const conSesion = Boolean(auth?._id);
  const { pathname } = useLocation();
  // El menú recuerda en qué página se abrió: al cambiar de página queda cerrado
  const [abiertoEn, setAbiertoEn] = useState(null);
  const abierto = abiertoEn === pathname;
  const cerrar = useCallback(() => setAbiertoEn(null), []);

  // También se cierra si la ventana pasa a tamaño escritorio
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 768px)");
    const alCambiar = (e) => e.matches && cerrar();
    mq.addEventListener("change", alCambiar);
    return () => mq.removeEventListener("change", alCambiar);
  }, [cerrar]);

  // Transparente arriba del todo; con fondo difuminado al hacer scroll
  const [conScroll, setConScroll] = useState(false);
  useEffect(() => {
    const alMover = () => setConScroll(window.scrollY > 8);
    alMover();
    window.addEventListener("scroll", alMover, { passive: true });
    return () => window.removeEventListener("scroll", alMover);
  }, []);
  // Con el menú abierto el header se funde con la capa del menú
  const solido = conScroll && !abierto;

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
          className="relative z-50 flex h-10 w-10 items-center justify-center rounded-full border border-zinc-900/10 bg-white/60 backdrop-blur transition hover:bg-white dark:border-white/10 dark:bg-white/5 dark:hover:bg-white/10 md:hidden"
          onClick={() => setAbiertoEn(abierto ? null : pathname)}
          aria-expanded={abierto}
          aria-controls="menu-movil"
          aria-label={abierto ? "Cerrar menú" : "Abrir menú"}
        >
          {/* Dos líneas que se convierten en una X */}
          <span aria-hidden="true" className="relative block h-3 w-4">
            <span className={`absolute left-0 block h-[1.5px] w-4 rounded-full bg-zinc-900 transition-all duration-300 ease-out dark:bg-white ${abierto ? "top-1/2 -translate-y-1/2 rotate-45" : "top-0.5"}`} />
            <span className={`absolute left-0 block h-[1.5px] rounded-full bg-zinc-900 transition-all duration-300 ease-out dark:bg-white ${abierto ? "top-1/2 w-4 -translate-y-1/2 -rotate-45" : "bottom-0.5 w-2.5"}`} />
          </span>
        </button>
      </nav>

      <MobileMenu abierto={abierto} cerrar={cerrar} secciones={SECCIONES} conSesion={conSesion} />
    </header>
  );
};

export default Header;
