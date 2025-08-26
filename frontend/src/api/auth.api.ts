import { api } from './api';

interface LoginData {
  email: string;
  password: string;
}

interface RegisterData {
  name: string;
  email: string;
  password: string;
}

interface AuthResponse {
  access_token: string;
  user?: { id: number; name: string; email: string }; 
}

export const login = async (data: LoginData): Promise<AuthResponse> => {
  const res = await api.post<AuthResponse>('/auth/login', data);
  localStorage.setItem('token', res.data.access_token);
  return res.data;
};

export const register = async (data: RegisterData): Promise<AuthResponse> => {
  const res = await api.post<AuthResponse>('/auth/register', data);
  localStorage.setItem('token', res.data.access_token);
  return res.data;
};

export const logout = () => {
  localStorage.removeItem('token');
};
