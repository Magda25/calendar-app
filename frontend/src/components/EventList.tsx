import React from 'react';
import { Event } from '../types/Event';
import { formatDateRange } from '../utils/date';

type Props = {
  events: Event[];
  onSelect: (event: Event) => void;
  onDelete: (id: number) => void;
};

const EventList: React.FC<Props> = ({ events, onSelect, onDelete }) => {
  if (!events.length) return <p>No events available.</p>;

  return (
    <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
      {events.map((ev) => (
        <li
          key={ev.id}
          style={{
            padding: 8,
            marginBottom: 6,
            border: '1px solid #ddd',
            borderRadius: 6,
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: 8,
          }}
        >
          <div
            style={{ cursor: 'pointer', flex: 1 }}
            onClick={() => onSelect(ev)}
            title="Edit this event"
          >
            <strong>{ev.title}</strong>
            <div style={{ fontSize: 12, opacity: 0.8 }}>
              {ev.startTime && ev.endTime ? formatDateRange(ev.startTime, ev.endTime) : 'No date'}
            </div>
          </div>

          <button onClick={() => onDelete(ev.id)}>Delete</button>
        </li>
      ))}
    </ul>
  );
};

export default EventList;
