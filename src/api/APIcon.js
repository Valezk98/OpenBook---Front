import axios from "axios";
import { OPEN_LIBRARY_URL } from "./config";

const api = OPEN_LIBRARY_URL

export default async function apiCon(query, page = 1){
        const limit = 12
        const response = await axios.get(api, {
            params:{
                page,
                limit,
                q: query,
                fields: "key, title, author_name, first_publish_year,cover_i,subject,ia,availability",
                
            }
        })

        
        const totalBooks = response.data.numFound ||0

        return { books: response.data.docs || [], totalBooks, totalPages: Math.ceil(totalBooks / limit)}
}