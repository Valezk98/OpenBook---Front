import axios from "axios";
import { API_URL } from "./config";

export async function getProfile(token){
    const response = await axios.get(`${API_URL}/api/users/me`,
        {
            headers: { Authorization: `Bearer ${token}` }
        }
    );

    return response.data
}

export async function updateProfile(profileData, token){
    const response = await axios.patch(`${API_URL}/api/users/me`, profileData,
        {
            headers: {Authorization: `Bearer ${token}`}
        }
    )

    return response.data
}

export async function deleteProfile(token, currentPassword){
    const response = await axios.delete(`${API_URL}/api/users/me`,
        {
            headers: {
                Authorization: `Bearer ${token}`
            },
            data: {
                currentPassword
            }
        }
    )

    return response.data
}