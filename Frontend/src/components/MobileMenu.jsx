import { useEffect } from "react";
import { createPortal } from "react-dom";
import { Link } from "react-router-dom";
import { FiArrowRight, FiArrowUpRight, FiGithub } from "react-icons/fi";
import ThemeToggle from "./ui/ThemeToggle";
import { REPO_URL } from "../config/enlaces";

// Menú móvil a pantalla completa. Va en un portal porque el header usa
// backdrop-filter, y eso haría que "fixed" se posicione respecto al header.
const MobileMenu = ({ abierto, cerrar, secciones, conSesion }) => {
  // Bloquea el scroll de fondo y cierra con Escape
  useEffect(() => {
    if (!abierto) return;
    const anterior = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const alPulsar = (e) => e.key === "Escape" && cerrar();
    document.addEventListener("keydown", alPulsar);
    return () => {
      document.body.style.overflow = anterior;
      document.removeEventListener("keydown", alPulsar);
    };
  }, [abierto, cerrar]);

  // Retardo escalonado: al abrir cada elemento entra un poco después; al cerrar, todos a la vez
  const entrada = (i) => ({ transitionDelay: abierto ? `${120 + i * 60}ms` : "0ms" });
  const item = `transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
    abierto ? "translate-y-0 opacity-100" : "translate-y-4 opacity-0"
  }`;

  return createPortal(
    <div
      id="menu-movil"
      role="dialog"
      aria-modal="true"
      aria-label="Menú"
      aria-hidden={!abierto}
      className={`fixed inset-0 z-30 flex flex-col overflow-y-auto bg-white/90 backdrop-blur-2xl transition-[opacity,visibility] duration-500 dark:bg-zinc-950/90 md:hidden ${
        abierto ? "visible opacity-100" : "pointer-events-none invisible opacity-0"
      }`}
    >
      {/* Brillos de fondo */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
        <div className="absolute -left-24 top-10 h-80 w-80 rounded-full bg-indigo-400/25 blur-[100px] dark:bg-indigo-600/25" />
        <div className="absolute -right-24 bottom-10 h-80 w-80 rounded-full bg-cyan-300/25 blur-[100px] dark:bg-cyan-500/15" />
        <div className="absolute inset-0 bg-grain opacity-[0.04] dark:opacity-[0.07]" />
      </div>

      <nav aria-label="Secciones" className="container-app flex flex-1 flex-col pb-8 pt-24">
        <ul className="space-y-1">
          {secciones.map((s, i) => (
            <li key={s.href} style={entrada(i)} className={item}>
              <a
                href={s.href}
                onClick={cerrar}
                tabIndex={abierto ? 0 : -1}
                className="group flex items-baseline gap-4 border-b border-zinc-900/10 py-4 dark:border-white/10"
              >
                <span className="w-6 font-display text-lg italic text-zinc-400 dark:text-zinc-500">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span className="flex-1 text-[2rem] font-semibold leading-none tracking-[-0.03em] text-zinc-950 transition group-hover:translate-x-1 group-active:translate-x-1 dark:text-white">
                  {s.texto}
                </span>
                <FiArrowUpRight className="h-5 w-5 self-center text-zinc-400 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-primary dark:group-hover:text-primary-light" />
              </a>
            </li>
          ))}
        </ul>

        <div style={entrada(secciones.length)} className={`mt-8 flex items-center justify-between ${item}`}>
          <span className="text-sm font-medium text-zinc-500 dark:text-zinc-400">Tema</span>
          <ThemeToggle />
        </div>

        <div style={entrada(secciones.length + 1)} className={`mt-auto space-y-3 pt-10 ${item}`}>
          {conSesion ? (
            <Link to="/dashboard" onClick={cerrar} tabIndex={abierto ? 0 : -1} className="btn w-full bg-zinc-950 py-4 text-base text-white dark:bg-white dark:text-zinc-950">
              Ir al panel <FiArrowRight />
            </Link>
          ) : (
            <>
              <Link to="/registrar" onClick={cerrar} tabIndex={abierto ? 0 : -1} className="btn w-full bg-zinc-950 py-4 text-base text-white dark:bg-white dark:text-zinc-950">
                Crear cuenta gratis <FiArrowRight />
              </Link>
              <Link to="/login" onClick={cerrar} tabIndex={abierto ? 0 : -1} className="btn w-full border border-zinc-900/15 py-4 text-base text-zinc-900 dark:border-white/15 dark:text-white">
                Iniciar sesión
              </Link>
            </>
          )}
          <a
            href={REPO_URL}
            target="_blank"
            rel="noreferrer"
            tabIndex={abierto ? 0 : -1}
            className="flex items-center justify-center gap-2 pt-3 text-sm text-zinc-500 dark:text-zinc-400"
          >
            <FiGithub className="h-4 w-4" /> Código abierto en GitHub
          </a>
        </div>
      </nav>
    </div>,
    document.body
  );
};

export default MobileMenu;
