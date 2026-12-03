//este archivo se encarga de mandar los datos al backend

import axios from "axios";
import { API_URL } from "./config";

export default async function addBook(book, token){

    //datos enviados al backend
    const bookData = {
        openLibraryKey: book.key,
        title: book.title,
        author: book.author_name || [],
        coverId: book.cover_i ?? null
    }

    const response = await axios.post(`${API_URL}/api/books`, bookData,
        {
            headers: 
            {
                Authorization: `Bearer ${token}`
            }
        }
    )

    return response.data
}

export async function getBooks(token, page = 1){
    const response = await axios.get(`${API_URL}/api/books`,
        {
            params: {
                page
            },
            headers: {
            Authorization : `Bearer ${token}`
        }}
    )

    return response.data;
}

//busca un libro puntual de la biblioteca por su clave de Open Library
//devuelve el libro o null si no está en la biblioteca del usuario
export async function getBookFromLibrary(token, openLibraryKey){
    const response = await axios.get(`${API_URL}/api/books`,
        {
            params: {
                openLibraryKey
            },
            headers: {
                Authorization : `Bearer ${token}`
            }
        }
    )

    return response.data.books[0] || null;
}

export async function updateBook(bookId, bookData, token){

    const response = await axios.patch(`${API_URL}/api/books/${bookId}`,
        bookData, { headers: { Authorization : `Bearer ${token}`}}
    )

    return response.data;
}

export async function deleteBook(bookId, token){

    const response = await axios.delete(`${API_URL}/api/books/${bookId}`,
        {
            headers: {
                Authorization: `Bearer ${token}`
            }
        }
    )

    return response.data
}