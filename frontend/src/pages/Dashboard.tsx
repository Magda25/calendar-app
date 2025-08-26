import { useState } from 'react';
import { useEvents } from '../hooks/useEvents';
import EventList from '../components/EventList';
import EventForm from '../components/EventForm';
import CalendarView from '../components/CalendarView';
import { Event } from '../types/Event';
import { useAuth } from '../hooks/useAuth';
import { useAuthUser } from "../hooks/useAuthUser";

const Dashboard = () => {
  const { eventsQuery, createMutation, updateMutation, deleteMutation } = useEvents();
  const { logout } = useAuth();
  const [selectedEvent, setSelectedEvent] = useState<Event | null>(null);
  
  const { data: user } = useAuthUser();
  
  if (eventsQuery.isLoading) return <p>Loading events...</p>;
  if (eventsQuery.isError) return <p>Error fetching events</p>;

  const events: Event[] = eventsQuery.data ?? [];

  const handleCreate = (data: Omit<Event, 'id'>) => {
    createMutation.mutate(data, { onError: (err) => console.error('Create failed', err) });
  };

  const handleUpdate = (data: Omit<Event, 'id'>) => {
    if (!selectedEvent) return;
    updateMutation.mutate({ id: selectedEvent.id, ...data }, {
      onError: (err) => console.error('Update failed', err),
    });
    setSelectedEvent(null);
  };

  const handleDelete = (id: number) => {
    deleteMutation.mutate(id, { onError: (err) => console.error('Delete failed', err) });
    setSelectedEvent(null);
  };

  return (
    <div style={{ padding: 20 }}>
      <button onClick={logout}>Logout</button>
      <hr/>
      <div>
        <h2>Welcome, {user.name}</h2>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, marginTop: 20 }}>
        <div>
          <h2>Events</h2>
          <EventList events={events} onSelect={setSelectedEvent} onDelete={handleDelete} />

          <h2>{selectedEvent ? 'Edit Event' : 'Create Event'}</h2>
          <EventForm
            initialData={selectedEvent || null}
            onSubmit={selectedEvent ? handleUpdate : handleCreate}
          />
        </div>

        <div>
          <h2>Calendar</h2>
          <CalendarView events={events} onSelectEvent={setSelectedEvent} />
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
