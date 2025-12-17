import axios from 'axios';

export interface RegisterRequest {
    username: string;
    email: string;
    password?: string;
}

// 🚀 FIXED: Port changed to 9090
const API_URL = 'http://localhost:9090/api/users';

export const registerUser = async (formData: RegisterRequest) => {
    console.log("🚀 Sending to 9090:", formData);
    return await axios.post(`${API_URL}/register`, formData);
};