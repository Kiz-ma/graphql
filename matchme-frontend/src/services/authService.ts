import axios from 'axios';

// 1. Keep your interfaces (they are great for type safety!)
interface loginCredentials {
  email: string;
  password: string;
}

interface RegisterData {
  email: string;
  username: string;
  password: string;
  firstName: string;
  lastName: string;
  dateOfBirth: string;
}

interface authResponse {
  token: string;
  userId: {
    id: number;
    email: string;
    username: string;
  };
}

// 2. Point to your 9090 backend
const USER_API = 'http://localhost:9090/api/users';
const AUTH_API = 'http://localhost:9090/auth';

export const authService = {
  // 2. Add :loginCredentials and :Promise<authResponse> 🚀
  login: async (credentials: loginCredentials): Promise<authResponse> => {
    const response = await axios.post(`${AUTH_API}/login`, credentials);
    return response.data;
  },

  // 3. Update the data type here too
  register: async (data: RegisterData): Promise<void> => {
    await axios.post(`${USER_API}/register`, data);
  },

  setToken: (token: string) => {
    localStorage.setItem("authToken", token);
    axios.defaults.headers.common["Authorization"] = `Bearer ${token}`;
  },

  getToken: (): string | null => {
    return localStorage.getItem("authToken");
  },

  removeToken: () => {
    localStorage.removeItem("authToken");
    delete axios.defaults.headers.common["Authorization"];
  },

  isAuthenticated: (): boolean => {
    return !!authService.getToken();
  },
};