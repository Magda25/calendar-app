import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { fetchEvents, createEvent, updateEvent, deleteEvent } from '../api/events.api';
import { Event } from '../types/Event';
import { useNavigate } from 'react-router-dom';

export const useEvents = () => {
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  const handleAuthError = (err: unknown) => {
    if (typeof err === 'object' && err !== null && 'response' in err) {
      // @ts-ignore
      if (err.response?.status === 401) {
        localStorage.removeItem('token');
        navigate('/login');
      }
    }
  };

  const eventsQuery = useQuery<Event[]>({
    queryKey: ['events'],
    queryFn: async () => {
      const data = await fetchEvents();

      if (
        data &&
        typeof data === 'object' &&
        'local' in data &&
        'google' in data
      ) {
        const localEvents = Array.isArray((data as any).local)
          ? ((data as any).local as Event[])
          : [];
        const googleEvents = Array.isArray((data as any).google)
          ? ((data as any).google as Event[])
          : [];

        return [...localEvents, ...googleEvents];
      }

      return Array.isArray(data) ? (data as Event[]) : [];
    },
  });

  const createMutation = useMutation<Event, unknown, Omit<Event, 'id'>>({
    mutationFn: createEvent,
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: ['events'] }),
    onError: handleAuthError,
  });

  const updateMutation = useMutation<Event, unknown, Event>({
    mutationFn: updateEvent,
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: ['events'] }),
    onError: handleAuthError,
  });

  const deleteMutation = useMutation<void, unknown, number>({
    mutationFn: deleteEvent,
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: ['events'] }),
    onError: handleAuthError,
  });

  return { eventsQuery, createMutation, updateMutation, deleteMutation };
};
