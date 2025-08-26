import { api } from './api';
import { Event } from '../types/Event';

export const fetchEvents = async (): Promise<Event[]> => {
  const token = localStorage.getItem('token');
  const res = await api.get('/events', {
    headers: { Authorization: `Bearer ${token}` },
  });
  return res.data;
};

export const createEvent = async (event: Omit<Event, 'id'>): Promise<Event> => {
  const token = localStorage.getItem('token');
  const { title, description, startTime, endTime } = event;
  const res = await api.post(
    '/events',
    { title, description, startTime, endTime },
    { headers: { Authorization: `Bearer ${token}` } },
  );
  return res.data;
};

export const updateEvent = async (event: Event): Promise<Event> => {
  const token = localStorage.getItem('token');
  const { title, description, startTime, endTime } = event;
  const res = await api.put(
    `/events/${event.id}`,
    { title, description, startTime, endTime },
    { headers: { Authorization: `Bearer ${token}` } },
  );
  return res.data;
};

export const deleteEvent = async (id: number): Promise<void> => {
  const token = localStorage.getItem('token');
  await api.delete(`/events/${id}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
};
