import { useQuery } from '@tanstack/react-query';
import { api } from '../api/api';

export const useAuthUser = () => {
  return useQuery({
    queryKey: ['me'],
    queryFn: async () => {
      try {
        const res = await api.get('/auth/me');
        return res.data.user;
      } catch (err) {
        return null; 
      }
    },
    retry: false,
    refetchOnWindowFocus: false,
  });
};
