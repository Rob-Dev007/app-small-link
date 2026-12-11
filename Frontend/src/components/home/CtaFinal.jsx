import { Link } from "react-router-dom";
import { FiArrowRight, FiGithub } from "react-icons/fi";
import Reveal from "../ui/Reveal";
import { REPO_URL } from "../../config/enlaces";

// Bloque final: siempre oscuro, en los dos temas
const CtaFinal = ()=>(
    <section className="pb-24 sm:pb-32">
        <div className="container-app">
            <Reveal className="relative isolate overflow-hidden rounded-[2rem] bg-zinc-950 px-6 py-20 text-center ring-1 ring-white/10 sm:px-16 sm:py-24">
                <div aria-hidden="true" className="absolute -top-40 left-1/2 -z-10 h-[30rem] w-[50rem] -translate-x-1/2 rounded-full bg-gradient-to-r from-indigo-600/50 via-fuchsia-600/30 to-cyan-500/40 blur-[100px]" />
                <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[linear-gradient(to_right,rgba(255,255,255,0.05)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.05)_1px,transparent_1px)] bg-[size:56px_56px] [mask-image:radial-gradient(ellipse_60%_70%_at_50%_0%,black,transparent)]" />
                <div aria-hidden="true" className="absolute inset-0 -z-10 bg-grain opacity-[0.08]" />

                <h2 className="mx-auto max-w-3xl text-balance text-4xl font-semibold tracking-[-0.04em] text-white sm:text-6xl">
                    Tu próximo enlace merece{" "}
                    <span className="bg-gradient-to-r from-indigo-300 via-violet-300 to-cyan-300 bg-clip-text pr-1 font-display font-normal italic tracking-normal text-transparent">verse bien</span>
                </h2>
                <p className="mx-auto mt-6 max-w-xl text-lg text-zinc-400">
                    Crea tu cuenta en menos de un minuto y ten todos tus enlaces en un solo panel.
                </p>
                <div className="mt-10 flex flex-col justify-center gap-3 sm:flex-row">
                    <Link to="/registrar" className="btn bg-white px-7 py-3.5 text-base text-zinc-950 shadow-[0_0_40px_-8px_rgba(255,255,255,0.5)] hover:bg-zinc-200">
                        Empezar gratis <FiArrowRight />
                    </Link>
                    <a href={ REPO_URL } target="_blank" rel="noreferrer" className="btn border border-white/15 bg-white/5 px-7 py-3.5 text-base text-white backdrop-blur hover:bg-white/10">
                        <FiGithub /> Ver en GitHub
                    </a>
                </div>
            </Reveal>
        </div>
    </section>
);

export default CtaFinal;
