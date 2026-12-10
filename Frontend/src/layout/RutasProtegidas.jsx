import { Outlet, Navigate } from "react-router-dom";
import UseAuth from "../hooks/UseAuth";
import DashboardHeader from "../components/DashboardHeader";
import Spinner from "../components/ui/Spinner";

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
        <div className="flex min-h-screen flex-col">
            <DashboardHeader />
            <main className="container-app flex-1 py-8 lg:py-10">
                <Outlet />
            </main>
        </div>
    );
};

export default RutaProtegida;
