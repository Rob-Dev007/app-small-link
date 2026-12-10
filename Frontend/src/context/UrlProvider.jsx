import { createContext, useState, useEffect } from "react";
import clienteAxios from "../config/axios";

const UrlContext = createContext();

export const UrlProvider = ({ children })=>{

    const [ urlRecortada, setUrlRecortada ] = useState([]);
    const [ alerta, setAlerta ] = useState({});
    const [ page, setPage ] = useState(1);
    const [ limit ] = useState(8);
    const [ totalPages, setTotalPages ] = useState(1);
    const [ search, setSearch ] = useState('');
    const [ debounceSearch, setDebounceSearch ] = useState(search);

    useEffect(()=>{
        const handler = setTimeout(()=>{
            setDebounceSearch(search);
            setPage(1);
        }, 500);

        return ()=>{
            clearTimeout(handler);
        }
    },[search]);

    const fetchUrls = async()=>{
             try {
                const token = localStorage.getItem('token');
                if(!token) return

                const config = {
                    headers:{
                        "Content-Type" : "application/json",
                        Authorization : `Bearer ${token}`
                    }
                }

                const { data } = await clienteAxios.get( `/urls?page=${page}&limit=${limit}&search=${debounceSearch}`, config);

                setUrlRecortada(data.urls);
                setTotalPages(data.totalPages);
                return data;
            } catch (error) {
                console.log(error);
            }
        }

    useEffect(()=>{
        fetchUrls();
    },[page, limit, debounceSearch])

    useEffect(()=>{
        const onFocus = ()=>{
            fetchUrls();
        }

        window.addEventListener('focus', onFocus);

        return()=>{
            window.removeEventListener('focus', onFocus);
        }
    }, [page, debounceSearch])

    // Estas tres funciones no capturan errores: los propagan para que la pantalla
    // muestre el mensaje del backend (p. ej. "Alias en uso").
    const authConfig = () => ({
        headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${localStorage.getItem('token')}`
        }
    });

    const guardarUrl = async(url)=>{
        const { data } = await clienteAxios.post('/urls', url, authConfig());
        // eslint-disable-next-line no-unused-vars
        const { __v, updateAt, ...urlAlmacenado } = data;
        setUrlRecortada((prevUrls) => [urlAlmacenado, ...prevUrls]);
    };

    const editarUrl = async(id, urlActualizada)=>{
        const { data } = await clienteAxios.put(`/urls/${id}`, urlActualizada, authConfig());
        setUrlRecortada((prevUrls) =>
            prevUrls.map((url) => (url._id === id ? { ...url, ...data } : url))
        );
    }

    const eliminarUrl = async(id)=>{
        await clienteAxios.delete(`/urls/${id}`, authConfig());
        setUrlRecortada((prevUrls) => prevUrls.filter((url) => url._id !== id))
    }


    return(
        <UrlContext.Provider
            value={{
                urlRecortada,
                fetchUrls,
                guardarUrl,
                editarUrl,
                eliminarUrl,
                alerta,
                page,
                setPage,
                totalPages,
                search,
                setSearch
            }}
        >
            { children }
        </UrlContext.Provider>
    )
};

export default UrlContext;

