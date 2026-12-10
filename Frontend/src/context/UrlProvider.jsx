import { createContext, useState, useEffect, useCallback } from "react";
import clienteAxios from "../config/axios";
import UseAuth from "../hooks/UseAuth";

const UrlContext = createContext();

const LIMITE = 8;

const authConfig = () => ({
    headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${localStorage.getItem('token')}`
    }
});

export const UrlProvider = ({ children })=>{

    const { auth } = UseAuth();
    const usuarioId = auth?._id;

    const [ urlRecortada, setUrlRecortada ] = useState([]);
    const [ page, setPage ] = useState(1);
    const [ totalPages, setTotalPages ] = useState(1);
    const [ total, setTotal ] = useState(0);
    const [ resumen, setResumen ] = useState(null);
    const [ cargandoUrls, setCargandoUrls ] = useState(true);
    const [ search, setSearch ] = useState('');
    const [ debounceSearch, setDebounceSearch ] = useState(search);

    useEffect(()=>{
        const handler = setTimeout(()=>{
            setDebounceSearch(search);
            setPage(1);
        }, 400);
        return ()=> clearTimeout(handler);
    },[search]);

    const fetchUrls = useCallback(async()=>{
        if(!usuarioId || !localStorage.getItem('token')) return;
        try {
            const params = new URLSearchParams({ page, limit: LIMITE, search: debounceSearch });
            const { data } = await clienteAxios.get(`/urls?${params}`, authConfig());
            setUrlRecortada(data.urls);
            setTotalPages(Math.max(1, data.totalPages));
            setTotal(data.total);
            setResumen(data.resumen ?? null);
            // Si se borró el último enlace de la última página, el backend devuelve otra página
            if(data.currentPage && data.currentPage !== page) setPage(data.currentPage);
            return data;
        } catch (error) {
            console.error(error);
        } finally {
            setCargandoUrls(false);
        }
    },[usuarioId, page, debounceSearch]);

    // Al cambiar de usuario (o cerrar sesión) no se deben ver los enlaces del anterior
    useEffect(()=>{
        setUrlRecortada([]);
        setTotal(0);
        setResumen(null);
        setPage(1);
        setSearch('');
        setCargandoUrls(true);
    },[usuarioId]);

    useEffect(()=>{
        fetchUrls();
    },[fetchUrls]);

    // Al volver a la pestaña se refrescan los clics
    useEffect(()=>{
        window.addEventListener('focus', fetchUrls);
        return ()=> window.removeEventListener('focus', fetchUrls);
    },[fetchUrls]);

    // Estas tres funciones no capturan errores: los propagan para que la pantalla
    // muestre el mensaje del backend (p. ej. "Alias en uso").
    const guardarUrl = async(url)=>{
        await clienteAxios.post('/urls', url, authConfig());
        // Se recarga la página para que el total y la paginación queden exactos
        if(page !== 1) setPage(1); else await fetchUrls();
    };

    const editarUrl = async(id, urlActualizada)=>{
        const { data } = await clienteAxios.put(`/urls/${id}`, urlActualizada, authConfig());
        setUrlRecortada((prevUrls) =>
            prevUrls.map((url) => (url._id === id ? { ...url, ...data } : url))
        );
    }

    const eliminarUrl = async(id)=>{
        await clienteAxios.delete(`/urls/${id}`, authConfig());
        setUrlRecortada((prevUrls) => prevUrls.filter((url) => url._id !== id));
        await fetchUrls();
    }

    return(
        <UrlContext.Provider
            value={{
                urlRecortada,
                fetchUrls,
                guardarUrl,
                editarUrl,
                eliminarUrl,
                page,
                setPage,
                totalPages,
                total,
                resumen,
                cargandoUrls,
                search,
                setSearch
            }}
        >
            { children }
        </UrlContext.Provider>
    )
};

export default UrlContext;
