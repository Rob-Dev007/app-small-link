import { Outlet } from "react-router-dom";
import Header from "../components/Header";
import Footer from "../components/Footer";
import { Suspense } from "react";
import Cargando from "../components/ui/Cargando";

const HeaderAndFooter = ()=>(
    <div className="flex min-h-screen flex-col">
        <Header />
        <main className="flex-1">
            <Suspense fallback={ <Cargando /> }>
                <Outlet />
            </Suspense>
        </main>
        <Footer />
    </div>
);

export default HeaderAndFooter;
