import axios from "axios";
import { API_URL } from "./config";

const ADMIN_URL = import.meta.env.VITE_ADMINURL || `${API_URL}/api/admin`;

export const getAdminUsers = async (token, page = 1) => {
    const response = await axios.get(`${ADMIN_URL}/users`, {
        params: { page },
        headers: {
            Authorization: `Bearer ${token}`
        }
    });
    return response.data;
};

export const getAdminUserBooks = async(token, userId)=>{
    const response = await axios.get(`${ADMIN_URL}/users/${userId}/books`,
        {
            headers: {
                Authorization: `Bearer ${token}`
            }
        }
    )

    return response.data
}

export const deleteAdminUser = async(token, userId) =>{
    const response = await axios.delete(`${ADMIN_URL}/users/${userId}`,
        {
            headers: {
                Authorization: `Bearer ${token}`
            }
        }
    )

    return response.data
}