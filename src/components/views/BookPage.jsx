
import getBookDetails from "../../api/openL.js";
import { useState, useEffect, useContext } from "react";
import { useParams, Link } from "react-router";
import { AuthContext } from "../../context/AuthContext.jsx";
import addBook, { getBookFromLibrary, updateBook } from "../../api/books.js";
import BookCover from "../BookCover.jsx";

export default function BookPage() {

    const { workId } = useParams();
    const { token } = useContext(AuthContext);

    const [userBook, setUserBook] = useState(null);
    const [checkingLibrary, setCheckingLibrary] = useState(true);

    const [book, setBook] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [updateError, setUpdateError] = useState("");
    const [addingBook, setAddingBook] = useState(false);
    const [addError, setAddError] = useState("");


    // Agregar libro a la biblioteca

    const handleAddBook = async () => {

        try {
            setAddingBook(true);
            setAddError("");

            const bookToAdd = {
                key: `/works/${workId}`,
                title: book.title,
                author_name: book.authorNames || [],
                cover_i: book.covers?.[0] ?? null
            };

            const response = await addBook(bookToAdd, token);

            setUserBook(response.book);

        } catch (error) {

            console.error(error);

            if (error.response?.status === 409) {
                setAddError("Este libro ya está en tu biblioteca.");
            } else {
                setAddError("No se pudo agregar el libro, intentalo nuevamente.");
            }

        } finally {
            setAddingBook(false);
        }
    };


    // Actualizar información personal del libro

    const handleUpdateUserBook = async (field, value) => {

        try {
            setUpdateError("");

            const fieldToUpdate = {
                [field]: value
            };

            await updateBook(userBook._id, fieldToUpdate, token);

            setUserBook((prevBook) => ({
                ...prevBook,
                ...fieldToUpdate
            }));

        } catch (error) {

            console.error(error);

            setUpdateError(
                "No se ha podido actualizar, intentalo nuevamente."
            );
        }
    };


    // Obtener información de Open Library

    useEffect(() => {

        const fetchBook = async () => {

            try {
                setLoading(true);
                setError("");
                setBook(null);

                const data = await getBookDetails(workId);
                ;

                setBook(data);

            } catch (error) {

                console.error(error);

                setError(
                    "No se pudo obtener información del libro, intenta nuevamente."
                );

            } finally {
                setLoading(false);
            }
        };

        fetchBook();

    }, [workId]);


    // Comprobar si el libro ya está en la biblioteca

    useEffect(() => {

        const checkLibrary = async () => {

            if (!token) {
                setUserBook(null);
                setCheckingLibrary(false);
                return;
            }

            try {
                setCheckingLibrary(true);

                //pide directamente el libro a la biblioteca (no pagina los resultados)
                //así funciona aunque el usuario tenga más libros que el límite de una página
                const foundBook = await getBookFromLibrary(token, `/works/${workId}`);

                setUserBook(foundBook);

            } catch (error) {
                console.error(error);

            } finally {
                setCheckingLibrary(false);
            }
        };

        checkLibrary();

    }, [workId, token]);


    // Estados de carga y error

    if (loading) {
        return (
            <main className="book-page">
                <div className="book-container">
                    <p className="book-page__state">
                        Cargando información del libro...
                    </p>
                </div>
            </main>
        );
    }

    if (error) {
        return (
            <main className="book-page">
                <div className="book-container">
                    <p className="book-page__state book-page__state--error">
                        {error}
                    </p>
                    <Link to="/" className="book-page__back">
                        Volver al inicio
                    </Link>
                </div>
            </main>
        );
    }

    if (!book) {
        return (
            <main className="book-page">
                <div className="book-container">
                    <p className="book-page__state">
                        No se encontró el libro.
                    </p>
                </div>
            </main>
        );
    }

    // Preparar información del libro

    const description = typeof book.description === "string"
        ? book.description
        : book.description?.value;

    const coverId = book.covers?.[0];

    const authors = book.authorNames?.join(", ") || "Autor desconocido";

    const readerUrl = book.readerId
    ? `https://archive.org/stream/${encodeURIComponent(book.readerId)}?ui=embed`
    : null;

    return (

        <main className="book-page">

            <div className="book-container">

                <Link to="/" className="book-page__back">
                    ← Volver al catálogo
                </Link>

                {/* INFORMACIÓN PRINCIPAL */}

                <section className="book-detail">

                    {/* PORTADA */}

                    <aside className="book-detail__cover-column">

                        <div className="book-detail__cover-wrapper">

                            <BookCover
                                key={coverId || "fallback"}
                                coverId={coverId}
                                title={book.title}
                                size="L"
                                className="book-detail__cover-image"
                            />

                        </div>

                        <a
                            href={`https://openlibrary.org/works/${workId}`}
                            target="_blank"
                            rel="noreferrer"
                            className="book-detail__source"
                        >
                            Consultar en Open Library ↗
                        </a>

                    </aside>


                    {/* INFORMACIÓN DEL LIBRO */}

                    <div className="book-detail__content">

                        <header className="book-detail__header">

                            <span className="book-detail__eyebrow">
                                DETALLES DEL LIBRO
                            </span>

                            <h1 className="book-detail__title">
                                {book.title}
                            </h1>

                            {book.subtitle && (
                                <h2 className="book-detail__subtitle">
                                    {book.subtitle}
                                </h2>
                            )}

                        </header>

                        {/* DATOS */}

                        <div className="book-detail__metadata">

                            <div>
                                <span>Autor/es</span>
                                <p>{authors}</p>
                            </div>

                            <div>
                                <span>Primera publicación</span>
                                <p>{book.first_publish_date || "Sin información"}</p>
                            </div>

                        </div>

                        {/* TEMÁTICAS */}

                        {book.subjects?.length > 0 && (

                            <section className="book-detail__subjects">

                                <h3>Temáticas</h3>

                                <div className="book-detail__tags">

                                    {book.subjects.slice(0, 8).map((subject, index) => (
                                        <span key={`${subject}-${index}`}>
                                            {subject}
                                        </span>

                                    ))}

                                </div>

                            </section>
                        )}

                        {/* DESCRIPCIÓN */}

                        <section className="book-description">

                            <h2>Sobre este libro</h2>

                            <p>
                                {description || "No hay una descripción disponible para este libro."}
                            </p>

                        </section>

                        
                        {/* LECTOR DIGITAL */}

                        {readerUrl && (

                            <section className="book-reader">

                                <header className="book-reader__header">

                                    <div>
                                        <span className="book-reader__eyebrow">
                                            LECTURA DIGITAL
                                        </span>

                                        <h2>Leer en línea</h2>

                                        <p>
                                            Disfrutá de esta edición digital directamente desde OpenBook.
                                        </p>
                                    </div>

                                    <a
                                        href={readerUrl}
                                        target="_blank"
                                        rel="noreferrer"
                                        className="book-reader__external"
                                    >
                                        Abrir en otra pestaña ↗
                                    </a>

                                </header>

                                <div className="book-reader__viewport">

                                    <iframe
                                        src={readerUrl}
                                        title={`Lector de ${book.title}`}
                                        className="book-reader__iframe"
                                        allowFullScreen
                                        loading="lazy"
                                    />

                                </div>

                            </section>

                        )}
                        
                        {/* BIBLIOTECA PERSONAL */}

                        <section className="book-library">

                            <header className="book-library__header">

                                <span>OpenBook</span>

                                <h2>Mi biblioteca</h2>

                            </header>

                            {!token ? (

                                <div className="book-library__empty">

                                    <p>
                                        Iniciá sesión para agregar este libro
                                        y llevar un registro de tus lecturas.
                                    </p>

                                    <Link
                                        to="/login"
                                        className="book-library__button"
                                    >
                                        Iniciar sesión
                                    </Link>

                                </div>

                            ) : checkingLibrary ? (

                                <p className="book-library__message">
                                    Comprobando tu biblioteca...
                                </p>

                            ) : userBook ? (

                                <div className="book-library__fields">

                                    <p className="book-library__success">
                                        ✓ Este libro ya está en tu biblioteca.
                                    </p>

                                    <div className="book-library__field">

                                        <label htmlFor="status">
                                            Estado de lectura
                                        </label>

                                        <select
                                            id="status"
                                            value={userBook.status}
                                            onChange={(e) =>
                                                handleUpdateUserBook(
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

                                    <div className="book-library__field">

                                        <label htmlFor="rating">
                                            Puntuación personal
                                        </label>

                                        <input
                                            key={userBook._id}
                                            type="number"
                                            id="rating"
                                            defaultValue={userBook.rating ?? 0}
                                            min="0"
                                            max="10"
                                            step="1"
                                            onBlur={(e) => {

                                                const newRating = e.target.value === ""
                                                    ? 0
                                                    : Number(e.target.value);

                                                const invalidRating =
                                                    !Number.isInteger(newRating) ||
                                                    newRating < 0 ||
                                                    newRating > 10;

                                                if (invalidRating) {
                                                    e.target.value = userBook.rating ?? 0;
                                                    return;
                                                }

                                                if (newRating !== userBook.rating) {
                                                    handleUpdateUserBook(
                                                        "rating",
                                                        newRating
                                                    );
                                                }
                                            }}
                                        />

                                    </div>

                                    <div className="book-library__field">

                                        <label htmlFor="notes">
                                            Notas personales
                                        </label>

                                        <textarea
                                            key={userBook._id}
                                            id="notes"
                                            defaultValue={userBook.notes ?? ""}
                                            placeholder="Escribe tus impresiones sobre este libro..."
                                            onBlur={(e) => {

                                                const newNotes = e.target.value;

                                                if (newNotes !== (userBook.notes ?? "")) {
                                                    handleUpdateUserBook(
                                                        "notes",
                                                        newNotes
                                                    );
                                                }
                                            }}
                                        />

                                    </div>

                                    {updateError && (
                                        <p className="book-library__error" role="alert">
                                            {updateError}
                                        </p>
                                    )}

                                </div>

                            ) : (
                                <div className="book-library__empty">

                                    <p>
                                        Este libro todavía no está en tu biblioteca.
                                    </p>

                                    <button
                                        type="button"
                                        className="book-library__button"
                                        onClick={handleAddBook}
                                        disabled={addingBook}
                                    >
                                        {addingBook ? "Agregando..." : "Agregar a mi biblioteca"}
                                    </button>

                                    {addError && (
                                        <p className="book-library__error" role="alert">
                                            {addError}
                                        </p>
                                    )}

                                </div>
                            )}

                        </section>

                    </div>

                </section>

            </div>
        </main>
    );
}
