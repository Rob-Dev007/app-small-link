// Fondo del panel: el mismo lenguaje del hero de la home, más sutil
const FondoPanel = ()=>(
    <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[36rem] overflow-hidden [mask-image:linear-gradient(to_bottom,black_55%,transparent)]">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_70%_60%_at_50%_-10%,rgba(79,70,229,0.12),transparent_70%)] dark:bg-[radial-gradient(ellipse_70%_60%_at_50%_-10%,rgba(99,102,241,0.25),transparent_70%)]" />
        <div className="absolute -top-32 left-[5%] h-96 w-96 rounded-full bg-indigo-400/20 blur-[110px] dark:bg-indigo-600/20" />
        <div className="absolute -top-20 right-[5%] h-80 w-80 rounded-full bg-cyan-300/20 blur-[110px] dark:bg-cyan-500/10" />
        <div className="absolute inset-0 bg-grid [mask-image:radial-gradient(ellipse_60%_60%_at_50%_0%,black_20%,transparent_70%)]" />
        <div className="absolute inset-0 bg-grain opacity-[0.03] dark:opacity-[0.06]" />
    </div>
);

export default FondoPanel;
