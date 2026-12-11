import { Link } from "react-router-dom";
import { FiGithub } from "react-icons/fi";
import Logo from "./ui/Logo";
import { REPO_URL } from "../config/enlaces";

const Footer = ()=>(
    <footer className="border-t border-slate-200 dark:border-zinc-800">
        <div className="container-app flex flex-col gap-8 py-10 md:flex-row md:items-start md:justify-between">
            <div className="max-w-xs">
                <Logo />
                <p className="mt-3 text-sm text-slate-500 dark:text-zinc-400">
                    Acorta, personaliza y mide tus enlaces. Gratis y de código abierto.
                </p>
            </div>
            <div className="grid grid-cols-2 gap-8 text-sm sm:gap-16">
                <div>
                    <h2 className="font-semibold">Producto</h2>
                    <ul className="mt-3 space-y-2 text-slate-500 dark:text-zinc-400">
                        <li><a href="/#como-funciona" className="hover:text-slate-900 dark:hover:text-white">Cómo funciona</a></li>
                        <li><a href="/#funciones" className="hover:text-slate-900 dark:hover:text-white">Funciones</a></li>
                        <li><a href="/#preguntas" className="hover:text-slate-900 dark:hover:text-white">Preguntas</a></li>
                    </ul>
                </div>
                <div>
                    <h2 className="font-semibold">Cuenta</h2>
                    <ul className="mt-3 space-y-2 text-slate-500 dark:text-zinc-400">
                        <li><Link to="/login" className="hover:text-slate-900 dark:hover:text-white">Iniciar sesión</Link></li>
                        <li><Link to="/registrar" className="hover:text-slate-900 dark:hover:text-white">Crear cuenta</Link></li>
                    </ul>
                </div>
            </div>
        </div>
        <div className="border-t border-slate-200 dark:border-zinc-800">
            <div className="container-app flex flex-col items-center justify-between gap-3 py-5 text-xs text-slate-500 dark:text-zinc-400 sm:flex-row">
                <p>© { new Date().getFullYear() } Small-link · Diseñado y desarrollado por Rob Dev</p>
                <a href={ REPO_URL } target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 hover:text-slate-900 dark:hover:text-white">
                    <FiGithub className="h-3.5 w-3.5" /> Código abierto en GitHub
                </a>
            </div>
        </div>
    </footer>
);

export default Footer;
