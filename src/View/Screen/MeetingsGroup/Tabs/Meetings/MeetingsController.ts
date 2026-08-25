import { useState, useEffect } from 'react';

export const mockEmployees = [
  { id: '1', name: 'أحمد بن علي', role: 'صحفي' },
  { id: '2', name: 'محمد صالح', role: 'مراسل' },
  { id: '3', name: 'سارة خالد', role: 'محررة' },
  { id: '4', name: 'بن سالم بريك', role: 'المكلف بالعتاد و الاستديو' }
];

export type AttendeeStatus = 'pending' | 'confirmed' | 'absent';

export interface Attendee {
  id: string;
  name: string;
  status: AttendeeStatus;
  reason?: string;
}

export interface Meeting {
  id: string;
  topic: string;
  date: string;
  time: string;
  room: string;
  attendees: Attendee[];
  points: string[];
}

export function useMeetingsController() {
  const [meetings, setMeetings] = useState<Meeting[]>(() => {
    const saved = localStorage.getItem('kaidnews_meetings');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        return [];
      }
    }
    return [];
  });

  const [isEditorOpen, setIsEditorOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  // Form State
  const [topic, setTopic] = useState('');
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [room, setRoom] = useState('');
  const [attendees, setAttendees] = useState<Attendee[]>([]);
  const [points, setPoints] = useState<string[]>([]);

  useEffect(() => {
    localStorage.setItem('kaidnews_meetings', JSON.stringify(meetings));
  }, [meetings]);

  const openAdd = () => {
    setEditingId(null);
    setTopic('');
    setDate('');
    setTime('');
    setRoom('');
    setAttendees([]);
    setPoints([]);
    setIsEditorOpen(true);
  };

  const openEdit = (meeting: Meeting) => {
    setEditingId(meeting.id);
    setTopic(meeting.topic);
    setDate(meeting.date);
    setTime(meeting.time);
    setRoom(meeting.room);
    setAttendees([...meeting.attendees]);
    setPoints([...meeting.points]);
    setIsEditorOpen(true);
  };

  const closeEditor = () => {
    setIsEditorOpen(false);
    setEditingId(null);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!topic || !date || !time || !room) return;

    const newMeeting: Meeting = {
      id: editingId || Date.now().toString(),
      topic,
      date,
      time,
      room,
      attendees,
      points
    };

    if (editingId) {
      setMeetings(prev => prev.map(m => m.id === editingId ? newMeeting : m));
    } else {
      setMeetings(prev => [newMeeting, ...prev]);
    }

    closeEditor();
  };

  const handleDelete = (id: string) => {
    if (window.confirm('هل أنت متأكد من حذف هذا الاجتماع؟')) {
      setMeetings(prev => prev.filter(m => m.id !== id));
    }
  };

  const changeAttendeeStatus = (meetingId: string, attendeeId: string, status: AttendeeStatus, reason?: string) => {
    setMeetings(prev => prev.map(m => {
      if (m.id === meetingId) {
        return {
          ...m,
          attendees: m.attendees.map(a => 
            a.id === attendeeId ? { ...a, status, reason: reason || a.reason } : a
          )
        };
      }
      return m;
    }));
  };

  const [newAttendeeName, setNewAttendeeName] = useState('');
  const [newPoint, setNewPoint] = useState('');
  const [activeReasonModal, setActiveReasonModal] = useState<{ meetingId: string, attendeeId: string } | null>(null);
  const [absenceReason, setAbsenceReason] = useState('');
  const [expandedMeetingId, setExpandedMeetingId] = useState<string | null>(null);

  const toggleEmployee = (employeeId: string, employeeName: string) => {
    if (attendees.some(a => a.id === employeeId)) {
      setAttendees(attendees.filter(a => a.id !== employeeId));
    } else {
      setAttendees([...attendees, { id: employeeId, name: employeeName, status: 'pending' }]);
    }
  };

  const handleRemoveAttendee = (id: string) => {
    setAttendees(attendees.filter(a => a.id !== id));
  };

  const handleAddPoint = () => {
    if (newPoint.trim()) {
      setPoints([...points, newPoint.trim()]);
      setNewPoint('');
    }
  };

  const handleRemovePoint = (index: number) => {
    setPoints(points.filter((_, i) => i !== index));
  };

  const submitAbsence = () => {
    if (activeReasonModal) {
      changeAttendeeStatus(activeReasonModal.meetingId, activeReasonModal.attendeeId, 'absent', absenceReason);
      setActiveReasonModal(null);
      setAbsenceReason('');
    }
  };

  return {
    meetings,
    isEditorOpen,
    editingId,
    topic, setTopic,
    date, setDate,
    time, setTime,
    room, setRoom,
    attendees, setAttendees,
    points, setPoints,
    openAdd,
    openEdit,
    closeEditor,
    handleSave,
    handleDelete,
    changeAttendeeStatus,
    mockEmployees,
    
    newAttendeeName, setNewAttendeeName,
    newPoint, setNewPoint,
    activeReasonModal, setActiveReasonModal,
    absenceReason, setAbsenceReason,
    expandedMeetingId, setExpandedMeetingId,
    toggleEmployee,
    handleRemoveAttendee,
    handleAddPoint,
    handleRemovePoint,
    submitAbsence
  };
}
