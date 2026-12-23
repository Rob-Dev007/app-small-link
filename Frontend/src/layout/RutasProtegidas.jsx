import { Outlet, Navigate } from "react-router-dom";
import UseAuth from "../hooks/UseAuth";
import DashboardHeader from "../components/DashboardHeader";
import FondoPanel from "../components/dashboard/FondoPanel";
import Spinner from "../components/ui/Spinner";
import { Suspense } from "react";
import Cargando from "../components/ui/Cargando";

const RutaProtegida = ()=>{
    const { auth, cargando } = UseAuth();

    if(cargando){
        return (
            <div className="flex min-h-screen items-center justify-center text-primary dark:text-primary-light">
                <Spinner className="h-8 w-8" />
                <span className="sr-only">Cargando…</span>
            </div>
        );
    }

    if(!auth?._id) return <Navigate to="/login" replace />;

    return (
        <div className="relative isolate flex min-h-screen flex-col lg:pl-72">
            <FondoPanel />
            <DashboardHeader />
            <main className="mx-auto w-full max-w-5xl flex-1 px-4 pb-20 pt-8 sm:px-6 sm:pt-12 lg:px-10">
                <Suspense fallback={ <Cargando /> }>
                    <Outlet />
                </Suspense>
            </main>
        </div>
    );
};

export default RutaProtegida;
