import axios from "axios";
import { OPEN_LIBRARY_URL } from "./config";

const api = OPEN_LIBRARY_URL

export default async function apiCon(query, page = 1, availabilityFilter= []){

        const limit = 12

        // Parámetros iniciales
        const params = {
            page,
            limit,
            q: query,
            fields: "key, title, author_name, first_publish_year,cover_i,subject,ia,availability"
        };

        
        /* Filtros */
        
        const directRead = availabilityFilter.includes("open")
        const borrowable = availabilityFilter.includes("borrowable")
        
        //solo lectura directa
        if(directRead && !borrowable){
            params.public_scan = "true"
        }
        //solo prestables
        else if(borrowable && !directRead){
            params.has_fulltext = "true"
            params.public_scan = "false"
        }
        //ambos
        else if(borrowable && directRead){
            params.has_fulltext="true"
        }
        
        const response = await axios.get(api, { params })
        const totalBooks = response.data.numFound ||0

        return { books: response.data.docs || [], totalBooks, totalPages: Math.ceil(totalBooks / limit)}
}