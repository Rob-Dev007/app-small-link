import { Component } from "react";

// Si un componente lanza un error al renderizar, React desmonta toda la app y deja la
// página en blanco. Este límite muestra un aviso con salida en su lugar.
// (Los límites de error solo pueden ser componentes de clase.)
class ErrorBoundary extends Component {
    state = { error: null };

    static getDerivedStateFromError(error){
        return { error };
    }

    componentDidCatch(error, info){
        console.error('Error de la interfaz:', error, info.componentStack);
    }

    render(){
        if(!this.state.error) return this.props.children;

        return (
            <div role="alert" className="flex min-h-screen flex-col items-center justify-center gap-4 px-6 text-center">
                <h1 className="font-display text-4xl tracking-tight text-zinc-950 dark:text-white">Algo ha fallado</h1>
                <p className="max-w-md text-zinc-600 dark:text-zinc-400">
                    Ha ocurrido un error inesperado. Recarga la página; si se repite, vuelve más tarde.
                </p>
                {/* Recarga completa: también recupera un archivo de la app que no llegó a descargarse */}
                <button type="button" onClick={ ()=> window.location.reload() } className="btn-premium h-11 px-6">
                    Recargar la página
                </button>
            </div>
        );
    }
}

export default ErrorBoundary;
