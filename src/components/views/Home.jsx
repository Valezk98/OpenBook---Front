import apiCon from "../../api/APIcon";
import { useState, useEffect, useContext } from "react";
import BookCard from "../BookCard";
import { AuthContext } from "../../context/AuthContext";
import addBook from "../../api/books";
import { toast } from "react-toastify";
import { useSearchParams } from "react-router";

export default function Home(){

    const {user, token} = useContext(AuthContext)

    const [searchParams, setSearchParams] = useSearchParams();

    //la busqueda y la pagina salen de la url (?q=...&page=...)
    const query = (searchParams.get("q") || "").trim();
    const page = Math.max(parseInt(searchParams.get("page"), 10) || 1, 1);
    //hay resultados para mostrar cuando la url tiene una busqueda
    const hasSearched = Boolean(query);

    //guarda el texto que el user escribe en el input
    const [search, setSearch] = useState(query)
    //guarda los resultados que vienen de la api
    const [books, setBooks] = useState([])    
    //loading indica si está esperando una respuesta de la api
    const [loading, setLoading] = useState(Boolean(query))
    //guarda un mensaje cuando hay un error
    const [error, setError] = useState("")
    //la cantidad total de libros que devuelve la api
    const [totalBooks, setTotalBooks] = useState(0);
    //la cantidad total de paginas
    const [totalPages, setTotalPages] = useState(0);

    const handleAddBook = async (book) =>{

        if(!user){
            toast.info("Inicia sesión para agregar libros.")
            return false; 
        }

        try {
            const response = await addBook(book, token);
            toast.success(response.message);

            return true;
            
        } catch (error) {
            if(error.response?.status === 409){
                toast.warning("Este libro ya está en tu biblioteca")
            } else {
                toast.error("No se pudo agregar")
            }
            return false
        }
    }

    
    //pide los resultados cada vez que cambia la busqueda o la pagina en la url
    useEffect(() => {
        if (!query) return;

        let cancelled = false;

        apiCon(query, page)
            .then((results) => {
                if (cancelled) return;
                setError("");
                setBooks(results.books);
                setTotalBooks(results.totalBooks);
                setTotalPages(results.totalPages);
            })
            .catch((error) => {
                console.error(error);
                if (!cancelled) setError("No se han podido obtener los datos, intenta nuevamente");
            })
            .finally(() => {
                if (!cancelled) setLoading(false);
            });

        return () => {
            cancelled = true;
        };
    }, [query, page]);

    const handleSearch = (event) => {
        event.preventDefault();

        const nextQuery = search.trim();
        if (!nextQuery) return;

        //si es la misma busqueda en la pagina 1 no hay nada que pedir
        if (nextQuery === query && page === 1) return;

        setLoading(true);
        setError("");

        //buscar de nuevo vuelve a la pagina 1
        setSearchParams({ q: nextQuery });
    };

    // función que se ejecuta cuando se hace click en los botones de la paginación
    const handlePageChange = (newPage) => {
        if (newPage < 1 || newPage > totalPages) return;

        setLoading(true);
        setError("");

        const nextParams = new URLSearchParams(searchParams);
        if (newPage > 1) {
            nextParams.set("page", String(newPage));
        } else {
            nextParams.delete("page");
        }

        setSearchParams(nextParams, { replace: true });
    };

    return(
        <main className="home-page">
            {/* HERO */}

            <section className="home-hero">

                <div className="home-hero__overlay"></div>

                <div className="home-hero__content">

                    <span className="home-hero__eyebrow">
                        TU BIBLIOTECA PERSONAL
                    </span>

                    <h1 className="home-hero__title">
                        OpenBook
                    </h1>

                    <p className="home-hero__subtitle">
                        Cada libro, una historia.
                        Cada lector, un mundo.
                    </p>

                <form onSubmit={handleSearch} className="home-search">
                    <input 
                    className="home-search__input"
                    type="text"
                    aria-label="Buscar libros"
                    placeholder="Busca un libro" 
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}                    />

                    <button className="btn-primary home-search__button" type="submit" disabled={loading}>
                    {loading ? "Buscando..." : "Buscar"}
                    </button>
                </form>

                <p className="home-hero__hint">
                        DESCUBRÍ TU PRÓXIMA LECTURA
                    </p>

                </div>

                {hasSearched && 
                    <a
                        href="#home-results"
                        className="home-hero__scroll animate-pulse"
                    >
                        Tus resultados
                        <span>↓</span>
                    </a>
                }

            </section>


            {/* RESULTADOS */}

            {hasSearched && 
                <section
                id="home-results"
                className="home-results-section"
            >

                <div className="home-container">

                    {error && (
                        <p className="home-empty">
                            {error}
                        </p>
                    )}

                    {loading && (
                        <p className="home-empty">
                            Buscando libros...
                        </p>
                    )}

                    {hasSearched && !loading && books.length === 0 && !error && (
                        <p className="home-empty">
                            No se encontraron resultados.
                        </p>
                    )}

                    {books.length > 0 && (
                        <>
                            {totalPages > 1 && (
                                <div className="home-pagination">

                                    <button
                                        type="button"
                                        disabled={page === 1 || loading}
                                        onClick={() => handlePageChange(page - 1)}
                                    >
                                        Anterior
                                    </button>

                                    <span>
                                        Página {page} de {totalPages}
                                    </span>

                                    <button
                                        type="button"
                                        disabled={page >= totalPages || loading}
                                        onClick={() => handlePageChange(page + 1)}
                                    >
                                        Siguiente
                                    </button>

                                </div>
                            )}

                            <h2 className="home-results__title">
                                Resultados de búsqueda
                                <span> ({totalBooks})</span>
                            </h2>

                            <div className="book-grid">

                                {books.map((book) => (
                                    <div
                                        key={book.key}
                                        className="book-grid__item"
                                    >
                                        <BookCard
                                            book={book}
                                            onAddBook={handleAddBook}
                                        />
                                    </div>
                                ))}

                            </div>

                            {totalPages > 1 && (
                                <div className="home-pagination">

                                    <button
                                        type="button"
                                        disabled={page === 1 || loading}
                                        onClick={() => handlePageChange(page - 1)}
                                    >
                                        Anterior
                                    </button>

                                    <span>
                                        Página {page} de {totalPages}
                                    </span>

                                    <button
                                        type="button"
                                        disabled={page >= totalPages || loading}
                                        onClick={() => handlePageChange(page + 1)}
                                    >
                                        Siguiente
                                    </button>

                                </div>
                            )}
                        </>
                    )}

                </div>

            </section>
                
            }

        </main>
    );
}