import { api } from '../api/api';
import { useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';

export const useAuth = () => {
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  const login = async (email: string, password: string) => {
    try {
      await api.post('/auth/login', { email, password }, { withCredentials: true });
      await queryClient.invalidateQueries({ queryKey: ['me'] });
      navigate('/'); 
    } catch (err) {
      console.error('Login failed', err);
      throw err;
    }
  };

  const register = async (name: string, email: string, password: string) => {
    try {
      await api.post('/auth/register', { name, email, password }, { withCredentials: true });
      await queryClient.invalidateQueries({ queryKey: ['me'] });
      navigate('/'); 
    } catch (err) {
      console.error('Register failed', err);
      throw err;
    }
  };

  const logout = async () => {
    try {
      await api.post('/auth/logout', {}, { withCredentials: true });
      await queryClient.invalidateQueries({ queryKey: ['me'] });
      navigate('/login'); 
    } catch (err) {
      console.error('Logout failed', err);
      throw err;
    }
  };

  return { login, register, logout };
};
