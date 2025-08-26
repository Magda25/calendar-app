import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthUser } from '../hooks/useAuthUser';

const GoogleCallback = () => {
  const navigate = useNavigate();
  const { data: user, isLoading } = useAuthUser();

  useEffect(() => {
    if (!isLoading) {
      if (user) {
        navigate('/'); // ako se logira odi na Dashboard
      } else {
        navigate('/login');
      }
    }
  }, [isLoading, user, navigate]);

  return <p>Logging in with Google...</p>;
};

export default GoogleCallback;
