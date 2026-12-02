import { Link } from "react-router";
import BookCover from "./BookCover";

export default function BookCard({ book, onAddBook }) {

    const workId = book.key?.split("/").pop();

    const authors = book.author_name?.join(", ") || "Autor desconocido";

    const availabilityInfo = {
        open: {
            label: "Lectura online",
            className: "open",
            action: "Leer en Archive.org"
        },

        borrow_available: {
            label: "Préstamo disponible",
            className: "borrow",
            action: "Consultar préstamo"
        },

        borrow_unavailable: {
            label: "Préstamo no disponible",
            className: "unavailable",
            action: "Ver opciones"
        },

        private: {
            label: "Acceso restringido",
            className: "restricted",
            action: "Consultar acceso"
        }

    }[book.availability?.status];

    const archiveUrl = book.availability?.identifier
        ? `https://archive.org/details/${encodeURIComponent(book.availability.identifier)}`
        : null;

    return (
        <article className="book-card">

            {/* PORTADA */}

            <div className="book-card__cover-wrapper">
                <BookCover
                    key={book.cover_i || "fallback"}
                    coverId={book.cover_i}
                    title={book.title}
                    size="M"
                    className="book-card__cover"
                />
            </div>

            {/* INFORMACIÓN */}
            <div className="book-card__body">

                <h2 className="book-card__title">
                    {book.title}
                </h2>

                <p className="book-card__author">
                    {authors}
                </p>

                {book.first_publish_year && (
                    <p className="book-card__year">
                        Publicado en {book.first_publish_year}
                    </p>
                )}

                {/* DISPONIBILIDAD */}

                {availabilityInfo && (

                    <div className={`book-card__availability book-card__availability--${availabilityInfo.className}`}>

                        <span>
                            {availabilityInfo.label}
                        </span>
                        {archiveUrl && (
                            <a
                                href={archiveUrl}
                                target="_blank"
                                rel="noreferrer"
                            >
                                {availabilityInfo.action} ↗
                            </a>
                        )}
                    </div>
                )}

                {/* ACCIONES */}
                <div className="book-card__actions">

                    <Link to={`/book/${workId}`} target="_blank" className="btn-secondary">
                        Ver detalles
                    </Link>

                    <button type="button" className="btn-primary" onClick={() => 
                    onAddBook(book)
                    }>
                        Agregar
                    </button>
                </div>
            </div>
        </article>
    );
}