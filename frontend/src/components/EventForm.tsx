import React, { useEffect, useState } from 'react';
import { Event } from '../types/Event';
import { toLocalInputValue } from '../utils/date';

type Props = {
  onSubmit: (data: Omit<Event, 'id'>) => void;
  initialData?: Event | null;
};

const EventForm: React.FC<Props> = ({ onSubmit, initialData = null }) => {
  const [title, setTitle] = useState(initialData?.title ?? '');
  const [description, setDescription] = useState(initialData?.description ?? '');
  const [startTime, setStartTime] = useState(toLocalInputValue(initialData?.startTime));
  const [endTime, setEndTime] = useState(toLocalInputValue(initialData?.endTime));

  useEffect(() => {
    setTitle(initialData?.title ?? '');
    setDescription(initialData?.description ?? '');
    setStartTime(toLocalInputValue(initialData?.startTime));
    setEndTime(toLocalInputValue(initialData?.endTime));
  }, [initialData]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !startTime || !endTime) return;

    const startIso = new Date(startTime).toISOString();
    const endIso = new Date(endTime).toISOString();

    onSubmit({
      title,
      description: description || null,
      startTime: startIso,
      endTime: endIso,
      googleEventId: initialData?.googleEventId ?? null,
    });
  };

  const isInvalid = !title || !startTime || !endTime || new Date(startTime) >= new Date(endTime);

  return (
    <form onSubmit={handleSubmit} style={{ display: 'grid', gap: 8 }}>
      <input
        type="text"
        placeholder="Event title"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
      />
      <input
        type="text"
        placeholder="Description (optional)"
        value={description}
        onChange={(e) => setDescription(e.target.value)}
      />

      <label>
        Start
        <input
          type="datetime-local"
          value={startTime}
          onChange={(e) => setStartTime(e.target.value)}
        />
      </label>

      <label>
        End
        <input
          type="datetime-local"
          value={endTime}
          onChange={(e) => setEndTime(e.target.value)}
        />
      </label>

      <button type="submit" disabled={isInvalid}>
        {initialData ? 'Update event' : 'Create event'}
      </button>
    </form>
  );
};

export default EventForm;
