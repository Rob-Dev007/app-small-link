// Encabezado y contenido de cada pantalla de acceso (el marco está en layout/AuthShell)
const AuthLayout = ({ titulo, acento, subtitulo, children, pie })=>(
    <div>
        <h1 className="text-balance text-4xl font-semibold tracking-[-0.04em] text-zinc-950 dark:text-white">
            { titulo }{ acento && <> <span className="text-gradient pr-1 font-display font-normal italic tracking-normal">{ acento }</span></> }
        </h1>
        { subtitulo && <p className="mt-3 text-zinc-500 dark:text-zinc-400">{ subtitulo }</p> }
        <div className="mt-9">{ children }</div>
        { pie && <p className="mt-8 text-center text-sm text-zinc-500 dark:text-zinc-400">{ pie }</p> }
    </div>
);

export default AuthLayout;
