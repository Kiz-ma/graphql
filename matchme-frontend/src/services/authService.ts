interface loginCredentials {
    email: string;
    password: string;
}

interface authResponse {
    token: string;
    userId: {
        id: number;
        email: string;
        username: string;
    };
}

export const authService = {

    login: async (credentials: loginCredentials) : Promise<authResponse> => {
        await new Promise((resolve) => setTimeout(resolve, 1000));


    if (credentials.email && credentials.password) {

        return{
            token: 'mock-jwt-token-' + Date.now(),
            userId: {
                id: 1,
                email: credentials.email,
                username: 'Test user',
            },
        };
    }
    throw new Error('Invalid credentials');
},

    register: async (data: {email: string; password: string; username: string }): Promise<void> => {
        await new Promise((resolve) => setTimeout(resolve, 30));

        //This is a mock for now, will be replaced with an actual API function once that shit is ready
        console.log('registered:', data);
    },

    setToken: (token: string) => {
        localStorage.setItem('authToken', token);
    },

    getToken: (): string | null => {
        return localStorage.getItem('authToken');
    },

    removeToken: () => {
        localStorage.removeItem('authToken');
    },

    isAuthenticated: (): boolean => {
        return !!authService.getToken();
    },
};