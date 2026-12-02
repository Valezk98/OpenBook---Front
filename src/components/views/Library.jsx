import { useState, useEffect, useContext } from "react";
import { AuthContext } from "../../context/AuthContext";
import { getBooks, updateBook, deleteBook } from "../../api/books";
import BookCover from "../BookCover.jsx";
import { Link, useSearchParams } from "react-router";

export default function Library(){

    const {token} = useContext(AuthContext);

    const [books, setBooks] = useState([])    
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState("")

    const [searchParams, setSearchParams] = useSearchParams();

    const page = Math.max(parseInt(searchParams.get("page"), 10) || 1, 1);

    const setPage = (next) => {
        const value = typeof next === "function" ? next(page) : next;
        setSearchParams(value > 1 ? { page: String(value) } : {}, { replace: true });
    };

    const [refresh, setRefresh] = useState(false);

    const [pagination, setPagination] = useState({
        currentPage: 1,
        totalPages: 0,
        totalBooks: 0
    })

    const handleUpdateBooks = async(bookId, field, value) =>{
        try {

            const fieldToUpdate = {
                [field]: value
            }

            await updateBook(bookId, fieldToUpdate, token);

            //prevBooks es el/los libro/s actual/es
            setBooks((prevBooks)=>(
                prevBooks.map( (book)=>(book._id === bookId ? {...book, ...fieldToUpdate} : book) )
            ))
        } catch (error) {
            console.error(error)
            setError("No se ha podido actualizar el libro, intenta nuevamente")
        }
    }

    const handleDeleteBooks = async(bookId) =>{
        try {

            let confirm = window.confirm("¿Eliminar este libro? Esta acción es irreversible")

            if (!confirm) return;

            await deleteBook(bookId, token)

            // esto va a evitar que quede una pagina vacia si se elimina el ultimo libro de dicha pagina
            if(books.length === 1 && page > 1){
                setPage(current => current -1)
            } else {
                setRefresh(prev => prev + 1);
            }

            setBooks(prevBooks => (
                prevBooks.filter((book) => (book._id !== bookId))
            ))
        } catch (error) {
            console.error(error)
            setError("No se pudo eliminar, intentalo nuevamente")
        }
    }

    useEffect(()=>{
        const loadBooks = async () => {
        try {
            const result = await getBooks(token, page)

                setBooks(result.books)
                setPagination(result.pagination)

            } catch (error) {
                console.error(error)
                setError("Hubo un error al obetener tus libros")
            } finally {
                setLoading(false)
            }
        }

        if(token){
            loadBooks()
        } else {
            setLoading(false)
        }    
}, [token, page, refresh]);


    return(
        <main className="library-page">

            <div className="library-container">

                {/* CABECERA */}

                <header className="library-header">

                    <div>
                        <span className="library-header__eyebrow">
                            TU ESPACIO DE LECTURA
                        </span>

                        <h1 className="library-header__title">
                            Mi biblioteca
                        </h1>

                        <p className="library-header__subtitle">
                            Todos tus libros, reunidos en un solo lugar.
                        </p>
                    </div>

                    {!loading && !error && books.length > 0 && (
                        <div className="library-header__count">
                            <span>{pagination.totalBooks}</span>
                            <p>
                                {pagination.totalBooks === 1 ? "libro guardado" : "libros guardados"}
                            </p>
                        </div>
                    )}

                </header>


                {/* ESTADOS */}

                {loading && (
                    <p className="library-state">
                        Cargando tu biblioteca...
                    </p>
                )}

                {error && (
                    <p className="library-state library-state--error" role="alert">
                        {error}
                    </p>
                )}

                {!loading && !error && pagination.totalBooks=== 0 && (
                    <div className="library-empty">
                        <h2>Tu biblioteca está vacía</h2>
                        <p>
                            Todavía no agregaste ningún libro.
                            Explora el catálogo y encuentra tu próxima lectura.
                        </p>
                    </div>
                )}

                {/* LIBROS */}

                {!loading && books.length > 0 && (
                    <section className="library-grid" aria-label="Mis libros">

                        {books.map((book) => {
                            const workId = book.openLibraryKey?.split("/").pop();
                            const bookPath = workId ? `/book/${workId}` : null;

                            return (
                            <article className="library-card" key={book._id}>

                                {/* INFORMACION DEL LIBRO */}

                                <div className="library-card__summary">

                                    <div className="library-card__cover">
                                        {bookPath ? (
                                            <Link to={bookPath}>
                                                <BookCover
                                                    coverId={book.coverId}
                                                    title={book.title}
                                                    imageTitle={book.title}
                                                    size="M"
                                                    className="library-card__cover-image"/>
                                            </Link>
                                        ):
                                        (
                                            <BookCover
                                                coverId={book.coverId}
                                                title={book.title}
                                                imageTitle={book.title}
                                                size="M"
                                                className="library-card__cover-image"
                                        />
                                        )}
                                    </div>

                                    <div className="library-card__details">

                                        <div className="library-card__title-row">

                                            <h2 className="library-card__title">
                                                {bookPath ? (
                                                    <Link to={bookPath}>
                                                        {book.title}
                                                    </Link>
                                                ) : (
                                                    book.title
                                                )}
                                            </h2>

                                            <button
                                                type="button"
                                                className="library-card__delete"
                                                aria-label={`Eliminar ${book.title}`}
                                                onClick={() => handleDeleteBooks(book._id)}
                                            >
                                                Eliminar
                                            </button>

                                        </div>

                                        <p className="library-card__author">
                                            {book.author.join(", ") || "Autor desconocido"}
                                        </p>

                                    </div>

                                </div>


                                {/* CONTROLES */}

                                <div className="library-card__fields">

                                    <div className="library-field">

                                        <label htmlFor={`status-${book._id}`}>
                                            Estado de lectura
                                        </label>

                                        <select
                                            id={`status-${book._id}`}
                                            className="library-field__input"
                                            value={book.status}
                                            onChange={(e) =>
                                                handleUpdateBooks(
                                                    book._id,
                                                    "status",
                                                    e.target.value
                                                )
                                            }
                                        >
                                            <option value="Por leer">Por leer</option>
                                            <option value="Leyendo">Leyendo</option>
                                            <option value="Leído">Leído</option>
                                            <option value="Abandonado">Abandonado</option>
                                            <option value="En pausa">En pausa</option>
                                        </select>

                                    </div>


                                    <div className="library-field">

                                        <label htmlFor={`rating-${book._id}`}>
                                            Puntuación
                                        </label>

                                        <input
                                            type="number"
                                            id={`rating-${book._id}`}
                                            className="library-field__input"
                                            defaultValue={book.rating ?? ""}
                                            min="0"
                                            max="10"
                                            step="1"
                                            placeholder="0 - 10"
                                            onBlur={(e) => {

                                                const newRating = e.target.value === ""
                                                    ? null
                                                    : Number(e.target.value);

                                                const invalidRating =
                                                    newRating !== null &&
                                                    (!Number.isInteger(newRating) ||
                                                        newRating < 0 ||
                                                        newRating > 10);

                                                if (invalidRating) {
                                                    e.target.value = book.rating ?? "";
                                                    return;
                                                }

                                                if (newRating !== (book.rating ?? null)) {
                                                    handleUpdateBooks(
                                                        book._id,
                                                        "rating",
                                                        newRating
                                                    );
                                                }
                                            }}
                                        />

                                    </div>


                                    <div className="library-field library-field--notes">

                                        <label htmlFor={`notes-${book._id}`}>
                                            Notas personales
                                        </label>

                                        <textarea
                                            id={`notes-${book._id}`}
                                            className="library-field__input library-field__textarea"
                                            defaultValue={book.notes ?? ""}
                                            placeholder="Que piensas de este libro?"
                                            onBlur={(e) => {
                                                const newNotes = e.target.value;
                                                const currentNotes = book.notes ?? "";

                                                if (newNotes !== currentNotes) {
                                                    handleUpdateBooks(
                                                        book._id,
                                                        "notes",
                                                        newNotes
                                                    );
                                                }
                                            }}
                                        />
                                    </div>
                                </div>
                            </article>        
                )})}
                    </section>      
                       
                )}

                {pagination.totalPages > 1 && (
                    <div className="library-pagination">

                        <button
                            type="button"
                            disabled={page === 1 || loading}
                            onClick={() => setPage(current => current - 1)}
                        >
                            Anterior
                        </button>

                        <span>
                            Página {pagination.currentPage} de {pagination.totalPages}
                        </span>

                        <button
                            type="button"
                            disabled={page >= pagination.totalPages || loading}
                            onClick={() => setPage(current => current + 1)}
                        >
                            Siguiente
                        </button>

                    </div>
                )}
            </div>

        </main>
    )
}