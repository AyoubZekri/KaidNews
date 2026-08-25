import React, { useState } from 'react';
import { Plus, Edit2, Trash2, Calendar, Clock, MapPin, Users, List, CheckCircle, XCircle, X, Check } from 'lucide-react';
import { useMeetingsController, type Attendee, type Meeting } from './MeetingsController';
import { useTranslation } from 'react-i18next';
import '../../../AdminDocs/Tabs/MissionOrders/MissionOrdersTab.css'; // Reusing base styles
import './MeetingsTab.css';

export const MeetingsTab: React.FC = () => {
  const { t } = useTranslation();
  const {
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
  } = useMeetingsController();

  return (
    <div className="visits-tab-container fade-in">
      {/* Header Section */}
      <div className="mission-orders-header" style={{ marginBottom: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h2 style={{ fontSize: '1.6rem', color: '#0f172a', marginBottom: '4px' }}>{t('admin_docs.meetings', 'الاجتماعات')}</h2>
        </div>
        <button 
          className="premium-btn" 
          onClick={openAdd}
        >
          <Plus size={18} />
          {t('admin_docs.add_meeting', 'إضافة إجتماع')}
        </button>
      </div>

      {/* Grid Section */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '16px' }}>
        {meetings.map(meeting => (
          <div 
            key={meeting.id} 
            className="premium-card fade-in"
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
              <h3 style={{ margin: 0, fontSize: '1.15rem', color: '#1e293b', fontWeight: 'bold' }}>{meeting.topic}</h3>
              <div style={{ display: 'flex', gap: '6px' }}>
                <button onClick={() => openEdit(meeting)} className="premium-icon-btn" title={t('admin_docs.edit', 'تعديل')}>
                  <Edit2 size={16} />
                </button>
                <button onClick={() => handleDelete(meeting.id)} className="premium-icon-btn delete" title={t('admin_docs.delete', 'حذف')}>
                  <Trash2 size={16} />
                </button>
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '16px', fontSize: '0.9rem', color: '#475569' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Calendar size={16} color="#94a3b8" />
                <span>{meeting.date}</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Clock size={16} color="#94a3b8" />
                <span>{meeting.time}</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <MapPin size={16} color="#94a3b8" />
                <span>{meeting.room}</span>
              </div>
            </div>

            <button 
              onClick={() => setExpandedMeetingId(expandedMeetingId === meeting.id ? null : meeting.id)}
              style={{ background: '#f8fafc', border: '1px dashed #cbd5e1', padding: '8px', borderRadius: '8px', width: '100%', color: '#475569', cursor: 'pointer', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '8px', fontWeight: '600' }}
            >
              <Users size={16} /> 
              {expandedMeetingId === meeting.id ? t('admin_docs.hide_details', 'إخفاء التفاصيل') : t('admin_docs.show_details', 'عرض الحضور والنقاط')}
            </button>

            {expandedMeetingId === meeting.id && (
              <div style={{ marginTop: '12px', paddingTop: '12px', animation: 'fadeInDown 0.2s ease-out' }}>
                <div style={{ marginBottom: '16px' }}>
                  <h4 style={{ margin: '0 0 8px 0', fontSize: '0.9rem', color: '#334155', display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <List size={14} /> {t('admin_docs.agenda_points', 'نقاط الإجتماع')}
                  </h4>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    {meeting.points.length > 0 ? meeting.points.map((pt, i) => (
                      <div key={i} style={{ 
                        display: 'flex', alignItems: 'center', gap: '12px', background: '#ffffff', 
                        padding: '12px 16px', borderRadius: '12px', border: '1px solid #e2e8f0', 
                        boxShadow: '0 2px 4px rgba(0,0,0,0.02)', overflow: 'hidden' 
                      }}>
                        <div style={{ 
                          background: '#fef2f2', color: '#ef4444', width: '28px', height: '28px', 
                          borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', 
                          fontWeight: 'bold', fontSize: '0.9rem', flexShrink: 0 
                        }}>
                          {i + 1}
                        </div>
                        <div style={{ flex: 1, fontSize: '0.95rem', color: '#334155', fontWeight: '500' }}>
                          {pt}
                        </div>
                      </div>
                    )) : <div style={{ fontSize: '0.9rem', color: '#64748b' }}>{t('admin_docs.no_points', 'لا توجد نقاط محددة')}</div>}
                  </div>
                </div>

                <div>
                  <h4 style={{ margin: '0 0 8px 0', fontSize: '0.9rem', color: '#334155', display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <Users size={14} /> {t('admin_docs.attendees', 'قائمة الحضور')}
                  </h4>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    {meeting.attendees.length > 0 ? meeting.attendees.map(a => (
                      <div key={a.id} style={{ 
                        display: 'flex', justifyContent: 'space-between', alignItems: 'center', 
                        background: '#ffffff', padding: '12px 16px', borderRadius: '12px', 
                        border: '1px solid #e2e8f0', boxShadow: '0 2px 4px rgba(0,0,0,0.02)'
                      }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                          <div style={{ 
                            width: '40px', height: '40px', borderRadius: '50%', 
                            background: '#f1f5f9', display: 'flex', alignItems: 'center', justifyContent: 'center',
                            color: '#64748b', fontWeight: 'bold', fontSize: '1.2rem'
                          }}>
                            {a.name.charAt(0)}
                          </div>
                          <div>
                            <div style={{ fontWeight: '600', color: '#1e293b', fontSize: '1rem' }}>{a.name}</div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginTop: '4px' }}>
                              {a.status === 'pending' && <span style={{ fontSize: '0.75rem', color: '#d97706', background: '#fef3c7', padding: '2px 8px', borderRadius: '12px', fontWeight: '500' }}>{t('admin_docs.status_pending', 'قيد الانتظار')}</span>}
                              {a.status === 'confirmed' && <span style={{ fontSize: '0.75rem', color: '#059669', background: '#d1fae5', padding: '2px 8px', borderRadius: '12px', fontWeight: '500' }}>{t('admin_docs.status_confirmed', 'مؤكد')}</span>}
                              {a.status === 'absent' && <span style={{ fontSize: '0.75rem', color: '#dc2626', background: '#fee2e2', padding: '2px 8px', borderRadius: '12px', fontWeight: '500' }}>{t('admin_docs.status_absent', 'غائب')}</span>}
                              {a.reason && <span style={{ fontSize: '0.75rem', color: '#64748b' }}>- {a.reason}</span>}
                            </div>
                          </div>
                        </div>
                        <div style={{ display: 'flex', gap: '6px' }}>
                          <button onClick={() => changeAttendeeStatus(meeting.id, a.id, 'confirmed')} style={{ 
                            background: a.status === 'confirmed' ? '#10b981' : '#f8fafc', color: a.status === 'confirmed' ? 'white' : '#10b981', 
                            border: `1px solid ${a.status === 'confirmed' ? '#10b981' : '#e2e8f0'}`, padding: '8px', borderRadius: '8px', cursor: 'pointer', transition: 'all 0.2s' 
                          }} title={t('admin_docs.confirm_attendance', 'تأكيد الحضور')}>
                            <Check size={16} strokeWidth={a.status === 'confirmed' ? 3 : 2} />
                          </button>
                          <button onClick={() => setActiveReasonModal({ meetingId: meeting.id, attendeeId: a.id })} style={{ 
                            background: a.status === 'absent' ? '#ef4444' : '#f8fafc', color: a.status === 'absent' ? 'white' : '#ef4444', 
                            border: `1px solid ${a.status === 'absent' ? '#ef4444' : '#e2e8f0'}`, padding: '8px', borderRadius: '8px', cursor: 'pointer', transition: 'all 0.2s' 
                          }} title={t('admin_docs.mark_absent', 'غياب')}>
                            <X size={16} strokeWidth={a.status === 'absent' ? 3 : 2} />
                          </button>
                        </div>
                      </div>
                    )) : <div style={{ fontSize: '0.9rem', color: '#64748b', textAlign: 'center', padding: '16px', background: '#f8fafc', borderRadius: '8px' }}>{t('admin_docs.no_attendees', 'لا يوجد حضور محددين')}</div>}
                  </div>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>

      {meetings.length === 0 && (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '60px 20px', background: 'white', borderRadius: '16px', border: '1px dashed #cbd5e1', marginTop: '24px' }}>
          <div style={{ background: '#f1f5f9', padding: '20px', borderRadius: '50%', marginBottom: '16px' }}>
            <Users size={48} color="#94a3b8" />
          </div>
          <h3 style={{ fontSize: '1.2rem', color: '#475569', marginBottom: '8px' }}>{t('admin_docs.no_meetings', 'لا توجد اجتماعات حالياً')}</h3>
        </div>
      )}

      {/* Editor Modal */}
      {isEditorOpen && (
        <div className="premium-modal-overlay" onClick={closeEditor}>
          <div className="premium-modal" onClick={e => e.stopPropagation()}>
            <form onSubmit={handleSave}>
              <div style={{ background: '#f8fafc', padding: '20px 24px', borderBottom: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center', position: 'sticky', top: 0, zIndex: 10 }}>
                <h3 style={{ margin: 0, fontSize: '1.25rem', color: '#0f172a', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  {editingId ? <><Edit2 size={20} color="#EF4444" /> {t('admin_docs.edit_meeting', 'تعديل الإجتماع')}</> : <><Plus size={20} color="#EF4444" /> {t('admin_docs.add_meeting', 'إضافة إجتماع')}</>}
                </h3>
                <button type="button" onClick={closeEditor} style={{ background: 'transparent', border: 'none', color: '#94a3b8', cursor: 'pointer' }}>
                  <XCircle size={24} />
                </button>
              </div>
              
              <div style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.9rem', color: '#475569', marginBottom: '8px', fontWeight: '600' }}>{t('admin_docs.meeting_topic', 'سبب الإجتماع')} *</label>
                  <input type="text" value={topic} onChange={e => setTopic(e.target.value)} required className="premium-input" />
                </div>
                
                <div style={{ display: 'flex', gap: '16px' }}>
                  <div style={{ flex: 1 }}>
                    <label style={{ display: 'block', fontSize: '0.9rem', color: '#475569', marginBottom: '8px', fontWeight: '600' }}>{t('admin_docs.meeting_date', 'التاريخ')} *</label>
                    <input type="date" value={date} onChange={e => setDate(e.target.value)} required style={{ width: '100%', padding: '12px 16px', borderRadius: '10px', border: '1px solid #cbd5e1', fontSize: '0.95rem', outline: 'none' }} />
                  </div>
                  <div style={{ flex: 1 }}>
                    <label style={{ display: 'block', fontSize: '0.9rem', color: '#475569', marginBottom: '8px', fontWeight: '600' }}>{t('admin_docs.meeting_time', 'الوقت')} *</label>
                    <input type="time" value={time} onChange={e => setTime(e.target.value)} required className="premium-input" />
                  </div>
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '0.9rem', color: '#475569', marginBottom: '8px', fontWeight: '600' }}>{t('admin_docs.meeting_room', 'قاعة الإجتماع')} *</label>
                  <input type="text" value={room} onChange={e => setRoom(e.target.value)} required placeholder="مثال: قاعة الاجتماعات الرئيسية" className="premium-input" />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '0.9rem', color: '#475569', marginBottom: '8px', fontWeight: '600' }}>{t('admin_docs.agenda_points', 'نقاط الإجتماع')}</label>
                  <div style={{ display: 'flex', gap: '8px', marginBottom: '8px' }}>
                    <input type="text" value={newPoint} onChange={e => setNewPoint(e.target.value)} placeholder={t('admin_docs.add_point_placeholder', 'اكتب نقطة للمناقشة...')} className="premium-input" style={{ flex: 1 }} onKeyPress={(e) => { if(e.key === 'Enter') { e.preventDefault(); handleAddPoint(); }}} />
                    <button type="button" onClick={handleAddPoint} className="premium-btn-outline" style={{ padding: '0 24px' }}>{t('admin_docs.add_point', 'إضافة نقطة')}</button>
                  </div>
                  {points.length > 0 && (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                      {points.map((pt, i) => (
                        <div key={i} style={{ 
                          display: 'flex', alignItems: 'center', gap: '12px', background: '#ffffff', 
                          padding: '12px 16px', borderRadius: '12px', border: '1px solid #e2e8f0', 
                          boxShadow: '0 2px 4px rgba(0,0,0,0.02)', overflow: 'hidden' 
                        }}>
                          <div style={{ 
                            background: '#fef2f2', color: '#ef4444', width: '28px', height: '28px', 
                            borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', 
                            fontWeight: 'bold', fontSize: '0.9rem', flexShrink: 0 
                          }}>
                            {i + 1}
                          </div>
                          <div style={{ flex: 1, fontSize: '0.95rem', color: '#334155', fontWeight: '500' }}>
                            {pt}
                          </div>
                          <button type="button" onClick={() => handleRemovePoint(i)} style={{ 
                            background: '#fef2f2', border: 'none', color: '#ef4444', borderRadius: '8px', 
                            width: '32px', height: '32px', display: 'flex', alignItems: 'center', justifyContent: 'center', 
                            cursor: 'pointer', transition: 'all 0.2s ease'
                          }}>
                            <X size={16} />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '0.9rem', color: '#475569', marginBottom: '8px', fontWeight: '600' }}>{t('admin_docs.attendees', 'قائمة الحضور')}</label>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: '10px', background: '#f8fafc', padding: '16px', borderRadius: '12px', border: '1px solid #e2e8f0', maxHeight: '200px', overflowY: 'auto' }}>
                    {mockEmployees.map(emp => {
                      const isSelected = attendees.some(a => a.id === emp.id);
                      return (
                        <div 
                          key={emp.id} 
                          onClick={() => toggleEmployee(emp.id, emp.name)}
                          style={{ 
                            display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 12px', 
                            background: isSelected ? '#fef2f2' : 'white', 
                            border: `1px solid ${isSelected ? '#fca5a5' : '#cbd5e1'}`, 
                            borderRadius: '8px', cursor: 'pointer', transition: 'all 0.2s ease' 
                          }}
                        >
                          <div style={{ 
                            width: '20px', height: '20px', borderRadius: '4px', 
                            border: `2px solid ${isSelected ? '#ef4444' : '#cbd5e1'}`, 
                            background: isSelected ? '#ef4444' : 'transparent',
                            display: 'flex', alignItems: 'center', justifyContent: 'center'
                          }}>
                            {isSelected && <Check size={14} color="white" strokeWidth={3} />}
                          </div>
                          <div>
                            <div style={{ fontSize: '0.9rem', fontWeight: '600', color: isSelected ? '#991b1b' : '#334155' }}>{emp.name}</div>
                            <div style={{ fontSize: '0.75rem', color: isSelected ? '#ef4444' : '#64748b' }}>{emp.role}</div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
              
              <div style={{ background: '#f8fafc', padding: '20px 24px', borderTop: '1px solid #e2e8f0', display: 'flex', justifyContent: 'flex-end', gap: '12px', position: 'sticky', bottom: 0, zIndex: 10 }}>
                <button type="button" onClick={closeEditor} className="premium-btn-outline">{t('admin_docs.cancel', 'إلغاء')}</button>
                <button type="submit" className="premium-btn">{t('admin_docs.save_meeting', 'حفظ الإجتماع')}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Absence Reason Modal */}
      {activeReasonModal && (
        <div className="premium-modal-overlay">
          <div className="premium-modal" style={{ maxWidth: '400px' }}>
            <div style={{ padding: '24px' }}>
              <h3 style={{ margin: '0 0 16px 0', fontSize: '1.25rem', color: '#0f172a' }}>{t('admin_docs.absence_reason', 'سبب الغياب')}</h3>
              <textarea 
                value={absenceReason} 
                onChange={e => setAbsenceReason(e.target.value)} 
                placeholder={t('admin_docs.absence_reason_placeholder', 'اكتب سبب الغياب...')}
                rows={3}
                className="premium-textarea"
                style={{ marginBottom: '20px', resize: 'vertical' }}
              />
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px' }}>
                <button onClick={() => { setActiveReasonModal(null); setAbsenceReason(''); }} className="premium-btn-outline">{t('admin_docs.cancel', 'إلغاء')}</button>
                <button onClick={submitAbsence} className="premium-btn">{t('admin_docs.confirm_absence', 'تأكيد الغياب')}</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
