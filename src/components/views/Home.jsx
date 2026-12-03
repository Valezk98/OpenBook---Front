import apiCon from "../../api/APIcon";
import { useState, useEffect, useContext } from "react";
import BookCard from "../BookCard";
import { AuthContext } from "../../context/AuthContext";
import addBook from "../../api/books";
import { toast } from "react-toastify";
import { useSearchParams } from "react-router";

export default function Home() {

    const { user, token } = useContext(AuthContext);

    const [searchParams, setSearchParams] = useSearchParams();

    // La búsqueda y la página se obtienen de la URL
    const query = (searchParams.get("q") || "").trim();
    const page = Math.max(parseInt(searchParams.get("page"), 10) || 1, 1);

    //los filtros se mantienen aunque se cambie de pagina
    const availabilityParam = searchParams.get("availability") ?? "";
    const availabilityFilter = availabilityParam
    .split(",")
    .filter((filter) => ["open", "borrowable"].includes(filter));


    const hasSearched = Boolean(query);

    // Estados
    const [search, setSearch] = useState(query);
    const [books, setBooks] = useState([]);
    const [loading, setLoading] = useState(Boolean(query));
    const [error, setError] = useState("");
    const [totalBooks, setTotalBooks] = useState(0);
    const [totalPages, setTotalPages] = useState(0);


    // Sincroniza el input cuando cambia la búsqueda en la URL
    useEffect(() => {
        setSearch(query);
    }, [query]);


    // Obtiene los libros cada vez que cambia la búsqueda o la página
    useEffect(() => {

        if (!query) {
            setBooks([]);
            setTotalBooks(0);
            setTotalPages(0);
            setLoading(false);
            setError("");
            return;
        }

        let cancelled = false;

        const loadBooks = async () => {

            setLoading(true);
            setError("");

            try {
                const results = await apiCon(query, page, availabilityFilter);

                if (cancelled) return;

                setBooks(results.books);
                setTotalBooks(results.totalBooks);
                setTotalPages(results.totalPages);

            } catch (error) {
                console.error(error);

                if (!cancelled) {
                    setBooks([]);
                    setError("No se han podido obtener los datos, intenta nuevamente");
                }

            } finally {
                if (!cancelled) {
                    setLoading(false);
                }
            }
        };

        loadBooks();

        return () => {
            cancelled = true;
        };

    }, [query, page, availabilityParam]);


    // Agrega un libro a la biblioteca del usuario
    const handleAddBook = async (book) => {

        if (!user) {
            toast.info("Inicia sesión para agregar libros.");
            return false;
        }

        try {
            const response = await addBook(book, token);
            toast.success(response.message);

            return true;

        } catch (error) {
            if (error.response?.status === 409) {
                toast.warning("Este libro ya está en tu biblioteca");
            } else {
                toast.error("No se pudo agregar");
            }

            return false;
        }
    };


    // Realiza una nueva búsqueda y vuelve a la página 1
    const handleSearch = (event) => {
        event.preventDefault();

        const nextQuery = search.trim();

        if (!nextQuery) return;

        // Evita repetir la misma búsqueda si ya estamos en la página 1
        if (nextQuery === query && page === 1) return;

        setSearchParams({ q: nextQuery });
    };


    // Cambia la página mediante la URL
    const handlePageChange = (newPage) => {

        if (newPage < 1 || newPage > totalPages) return;

        const params = new URLSearchParams;

        params.set("q", query);

        if(newPage > 1){
            params.set("page", String(newPage))
        }

        if(availabilityParam){
            params.set("availability", availabilityParam)
        }

        setSearchParams(params);
    };


    // función para modificar los filtros
    const toggleAvFilter = (status) =>{
        const nextFilters = availabilityFilter.includes(status)
        ? availabilityFilter.filter(filter => filter !== status)
        : [...availabilityFilter, status];

        const params = new URLSearchParams(searchParams)

        params.delete("page")

        if(nextFilters.length > 0){
            params.set("availability", nextFilters.join(","));
        } else {
            params.delete("availability")
        }

        setSearchParams(params);
    }
    
    //para borrar los filtros
    const clearAvFilters = () => {
        const params = new URLSearchParams(searchParams);

        params.delete("availability")
        params.delete("page")

        setSearchParams(params)
    }
    return (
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
                            onChange={(event) => setSearch(event.target.value)}
                        />

                        <button
                            className="btn-primary home-search__button"
                            type="submit"
                            disabled={loading}
                        >
                            {loading ? "Buscando..." : "Buscar"}
                        </button>

                    </form>

                    <p className="home-hero__hint">
                        DESCUBRÍ TU PRÓXIMA LECTURA
                    </p>

                </div>

                {hasSearched && (
                    <a
                        href="#home-results"
                        className="home-hero__scroll animate-pulse"
                    >
                        Tus resultados
                        <span>↓</span>
                    </a>
                )}

            </section>


            {/* RESULTADOS */}

            {hasSearched && (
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

                        {!loading && books.length === 0 && !error && (
                            <p className="home-empty">
                                {availabilityFilter.length > 0
                                    ? "No se encontraron libros con la disponibilidad seleccionada."
                                    : "No se encontraron resultados."
                                }
                            </p>
                        )}

                        {!loading && books.length > 0 && (
                            <>

                            {/* PAGINACIÓN */}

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

                                
                                <div className="home-results__toolbar">

                                    <h2 className="home-results__title">
                                        Resultados de búsqueda
                                        <span> ({totalBooks})</span>
                                    </h2>

                                    <details className="home-filter">

                                        <summary className="home-filter__trigger">

                                            <span>Disponibilidad</span>

                                            {availabilityFilter.length > 0 && (
                                                <span className="home-filter__count">
                                                    {availabilityFilter.length}
                                                </span>
                                            )}

                                            <span className="home-filter__arrow">▼</span>

                                        </summary>

                                        <div className="home-filter__menu">

                                            <p className="home-filter__title">
                                                Filtrar por disponibilidad
                                            </p>

                                            <label className="home-filter__option">

                                                <input
                                                    type="checkbox"
                                                    checked={availabilityFilter.includes("open")}
                                                    onChange={() => toggleAvFilter("open")}
                                                />

                                                <span>Lectura directa</span>
                                            </label>

                                            <label className="home-filter__option">

                                                <input
                                                    type="checkbox"
                                                    checked={availabilityFilter.includes("borrowable")}
                                                    onChange={() => toggleAvFilter("borrowable")}
                                                />
                                                <span>Préstamo digital</span>

                                            </label>

                                            <button
                                                type="button"
                                                className="home-filter__clear"
                                                onClick={clearAvFilters}
                                                disabled={availabilityFilter.length === 0}
                                            >
                                                Limpiar filtros
                                            </button>
                                        </div>

                                    </details>

                                </div>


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


                                {/* PAGINACIÓN */}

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
            )}
        </main>
    );
}