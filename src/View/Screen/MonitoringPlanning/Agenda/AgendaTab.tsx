import React, { useState } from 'react';
import { Plus, Edit2, Trash2, Calendar, MapPin, Clock, Search, CheckCircle, XCircle, HelpCircle, Users, Camera, X, ChevronDown, Check, Filter } from 'lucide-react';
import { useAgendaController, mockTeamMembers, mockEquipment, type CoverageDecision } from './AgendaController';
import './AgendaTab.css'; 
import { DateInput } from '../../../shared/DateInput';

export const AgendaTab: React.FC = () => {
  const [openDropdownId, setOpenDropdownId] = useState<string | null>(null);
  const [filterDropdownOpen, setFilterDropdownOpen] = useState(false);

  const {
    t,
    filteredEvents,
    searchQuery,
    setSearchQuery,
    isEditorOpen,
    formData,
    setFormData,
    openAdd,
    openEdit,
    closeEditor,
    handleSave,
    handleDelete,
    handleCoverageDecisionChange
  } = useAgendaController();

  const [activeFilter, setActiveFilter] = useState<'all' | CoverageDecision>('all');

  const displayedEvents = filteredEvents.filter(e => activeFilter === 'all' ? true : e.coverageDecision === activeFilter);

  const getCoverageConfig = (decision: CoverageDecision) => {
    switch (decision) {
      case 'cover': return { color: '#10b981', bg: '#ecfdf5', icon: CheckCircle, label: t('agenda.decision_cover', 'تغطية') };
      case 'no_cover': return { color: '#ef4444', bg: '#fef2f2', icon: XCircle, label: t('agenda.decision_no_cover', 'إلغاء التغطية') };
      default: return { color: '#f59e0b', bg: '#fffbeb', icon: HelpCircle, label: t('agenda.decision_pending', 'قيد الانتظار') };
    }
  };

  const getFilterLabel = (filter: 'all' | CoverageDecision) => {
    if (filter === 'all') return t('agenda.all_events', 'جميع الأحداث');
    return getCoverageConfig(filter).label;
  };

  return (
    <div className="agenda-tab-container fade-in">
      {(openDropdownId || filterDropdownOpen) && (
        <div 
          className="agenda-overlay"
          onClick={() => { setOpenDropdownId(null); setFilterDropdownOpen(false); }}
        />
      )}
      
      {/* Header Section */}
      <div className="agenda-header">
        <h2 className="agenda-title">
          {t('agenda.title', 'الأجندة')}
        </h2>
        
        <div className="agenda-header-actions">
          {/* Beautiful Search */}
          <div className="agenda-search-container">
            <Search size={18} className="agenda-search-icon" />
            <input 
              type="text" 
              className="agenda-search-input"
              placeholder={t('agenda.search', 'بحث...')} 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          
          {/* Filter Dropdown */}
          <div className="agenda-filter-wrapper" style={{ zIndex: filterDropdownOpen ? 50 : 1 }}>
            <div 
              className="agenda-filter-trigger"
              onClick={() => setFilterDropdownOpen(!filterDropdownOpen)}
            >
              <Filter size={16} color="#64748b" />
              <span>{getFilterLabel(activeFilter)}</span>
              <ChevronDown size={16} color="#94a3b8" style={{ transform: filterDropdownOpen ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s' }} />
            </div>
            
            {filterDropdownOpen && (
              <div className="agenda-filter-dropdown fade-in">
                {(['all', 'cover', 'pending', 'no_cover'] as const).map((filterOpt) => {
                  const isSelected = activeFilter === filterOpt;
                  return (
                    <div 
                      key={filterOpt}
                      className={`agenda-filter-option ${isSelected ? 'selected' : ''}`}
                      onClick={() => { setActiveFilter(filterOpt); setFilterDropdownOpen(false); }}
                    >
                      <span className="agenda-filter-option-text">{getFilterLabel(filterOpt)}</span>
                      {isSelected && <Check size={16} color="#EF4444" />}
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Add Button */}
          <button 
            className="agenda-add-btn" 
            onClick={openAdd}
          >
            <Plus size={18} />
            {t('agenda.add_event', 'إضافة حدث')}
          </button>
        </div>
      </div>

      {/* Premium Cards Grid Section */}
      <div className="agenda-grid">
        {displayedEvents.length === 0 ? (
          <div className="agenda-empty-state">
            <Calendar size={64} color="#EF4444" style={{ marginBottom: '20px', opacity: 0.2 }} />
            <h3 style={{ color: '#475569', fontSize: '1.5rem', margin: '0 0 10px 0' }}>{t('agenda.empty_state', 'لا توجد أحداث مطابقة')}</h3>
            <p style={{ color: '#94a3b8', fontSize: '1rem', margin: 0 }}>{t('agenda.empty_state_desc', 'قم بإضافة أحداث جديدة أو تغيير إعدادات التصفية.')}</p>
          </div>
        ) : (
          displayedEvents.map(event => (
            <div key={event.id} className="agenda-card fade-in">
              <div className="agenda-card-body">
                <div className="agenda-card-header">
                  
                  {/* Date Badge */}
                  <div className="agenda-date-badge">
                    <span className="agenda-date-month">
                      {new Date(event.date).toLocaleDateString('ar-DZ-u-nu-latn', { month: 'short' })}
                    </span>
                    <span className="agenda-date-day">
                      {new Date(event.date).getDate()}
                    </span>
                  </div>

                  <div className="agenda-card-info">
                    <h3 className="agenda-card-title">{event.name}</h3>
                    <div className="agenda-card-meta">
                      <span className="agenda-meta-tag"><Clock size={14} color="#3b82f6" /> {event.time}</span>
                      <span className="agenda-meta-tag"><MapPin size={14} color="#f59e0b" /> {event.location}</span>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="agenda-card-actions">
                    <button className="agenda-action-btn edit" onClick={() => openEdit(event)} title={t('agenda.edit', 'تعديل')}>
                      <Edit2 size={16} />
                    </button>
                    <button className="agenda-action-btn delete" onClick={() => handleDelete(event.id)} title={t('agenda.delete', 'حذف')}>
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
                
                <p className="agenda-card-details">
                  {event.details || <span style={{ color: '#94a3b8', fontStyle: 'italic' }}>{t('agenda.no_additional_details', 'لا توجد تفاصيل إضافية')}</span>}
                </p>
              </div>

              {/* Footer / Decision Block pushed to bottom */}
              <div className="agenda-card-footer">
                {event.needsDecision ? (
                  <div className="agenda-decision-block">
                    <div className="agenda-decision-header">
                      <h4 className="agenda-decision-title">{t('agenda.coverage_decision', 'قرار التغطية')}</h4>
                    
                    {/* Status Dropdown */}
                    <div className="agenda-decision-dropdown-wrapper" style={{ zIndex: openDropdownId === event.id ? 50 : 1 }}>
                      <div 
                        className="agenda-decision-trigger"
                        onClick={() => setOpenDropdownId(openDropdownId === event.id ? null : event.id)}
                        style={{ border: openDropdownId === event.id ? `2px solid ${getCoverageConfig(event.coverageDecision).color}` : '1px solid #e2e8f0' }}
                      >
                        <div className="agenda-decision-trigger-content" style={{ color: getCoverageConfig(event.coverageDecision).color }}>
                          {React.createElement(getCoverageConfig(event.coverageDecision).icon, { size: 18 })}
                          <span>{getCoverageConfig(event.coverageDecision).label}</span>
                        </div>
                        <ChevronDown size={18} color="#94a3b8" style={{ transform: openDropdownId === event.id ? 'rotate(180deg)' : 'none' }} />
                      </div>

                      {openDropdownId === event.id && (
                        <div className="agenda-decision-menu fade-in">
                          {(['cover', 'pending', 'no_cover'] as CoverageDecision[]).map((statusOption) => {
                            const optionConfig = getCoverageConfig(statusOption);
                            const isSelected = event.coverageDecision === statusOption;
                            return (
                              <div 
                                key={statusOption}
                                className="agenda-decision-option"
                                onClick={() => { handleCoverageDecisionChange(event.id, statusOption); setOpenDropdownId(null); }} 
                                style={{ background: isSelected ? optionConfig.bg : 'white' }}
                              >
                                <div className="agenda-decision-option-content" style={{ color: optionConfig.color }}>
                                  {React.createElement(optionConfig.icon, { size: 18 })}
                                  <span>{optionConfig.label}</span>
                                </div>
                                {isSelected && <Check size={18} color={optionConfig.color} />}
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  </div>

                  {event.coverageDecision === 'cover' && (
                    <div className="agenda-assignments-info fade-in">
                      <div className="agenda-assignment-item team">
                        <Users size={16} /> 
                        {event.assignedTeam.length > 0 ? `${event.assignedTeam.length} ${t('agenda.assigned_members', 'أعضاء مكلفين')}` : t('agenda.no_team_assigned', 'لم يعين فريق')}
                      </div>
                      
                      <div className="agenda-assignment-item equipment">
                        <Camera size={16} /> 
                        {event.assignedEquipment.length > 0 ? `${event.assignedEquipment.length} ${t('agenda.required_equipment', 'معدات مطلوبة')}` : t('agenda.no_equipment', 'بدون معدات')}
                      </div>
                    </div>
                  )}
                </div>
                ) : (
                  <div className="agenda-no-coverage">
                    {t('agenda.does_not_need_coverage', 'لا يتطلب تغطية صحفية')}
                  </div>
                )}
              </div>
            </div>
          ))
        )}
      </div>

      {/* Premium Modal Section */}
      {isEditorOpen && (
        <div className="agenda-modal-overlay" onClick={closeEditor}>
          <div className="agenda-modal-content fade-in" onClick={e => e.stopPropagation()}>
            
            {/* Modal Header */}
            <div className="agenda-modal-header">
              <h2 className="agenda-modal-title">
                <div className="agenda-modal-icon">
                   {formData.id ? <Edit2 size={24} /> : <Calendar size={24} />}
                </div>
                {formData.id ? t('agenda.edit_event', 'تعديل بيانات الحدث') : t('agenda.add_event', 'إضافة حدث قادم جديد')}
              </h2>
              <button className="agenda-modal-close" onClick={closeEditor}>
                <X size={20} />
              </button>
            </div>
            
            {/* Modal Body */}
            <div className="agenda-modal-body custom-scroll">
              
              <div className="agenda-form-group">
                <label className="agenda-form-label">{t('agenda.event_name', 'اسم الحدث (العنوان الرئيسي)')}</label>
                <div className="agenda-input-wrapper">
                  <Edit2 size={18} className="agenda-input-icon" />
                  <input type="text" className="agenda-input with-icon-right" value={formData.name || ''} onChange={e => setFormData({...formData, name: e.target.value})} placeholder={t('agenda.event_name_placeholder', 'أدخل عنوان الحدث المعني بالتغطية...')} />
                </div>
              </div>

              <div className="agenda-form-row">
                <div className="agenda-form-col">
                  <label className="agenda-form-label">{t('agenda.event_date', 'تاريخ الحدث')}</label>
                  <div className="agenda-input-wrapper">
                    <Calendar size={18} className="agenda-input-icon" />
                    <DateInput type="date" className="agenda-input with-icon-right" value={formData.date || ''} onChange={e => setFormData({...formData, date: e.target.value})} />
                  </div>
                </div>
                <div className="agenda-form-col">
                  <label className="agenda-form-label">{t('agenda.scheduled_time', 'توقيت الحدث')}</label>
                  <div className="agenda-input-wrapper">
                    <Clock size={18} className="agenda-input-icon" />
                    <DateInput type="time" className="agenda-input with-icon-right" value={formData.time || ''} onChange={e => setFormData({...formData, time: e.target.value})} />
                  </div>
                </div>
              </div>

              <div className="agenda-form-group">
                <label className="agenda-form-label">{t('agenda.event_location', 'موقع الحدث بالتفصيل')}</label>
                <div className="agenda-input-wrapper">
                  <MapPin size={18} className="agenda-input-icon" />
                  <input type="text" className="agenda-input with-icon-right" value={formData.location || ''} onChange={e => setFormData({...formData, location: e.target.value})} placeholder={t('agenda.event_location_placeholder', 'مثال: قصر المؤتمرات - القاعة الشرفية')} />
                </div>
              </div>

              <div className="agenda-form-group">
                <label className="agenda-form-label">{t('agenda.event_details', 'تفاصيل وملاحظات إضافية')}</label>
                <textarea className="agenda-textarea" value={formData.details || ''} onChange={e => setFormData({...formData, details: e.target.value})} rows={4} placeholder={t('agenda.event_details_placeholder', 'أضف أي معلومات إضافية تهم فريق التغطية...')} />
              </div>

              {/* Custom Toggle for Needs Decision */}
              <div 
                className={`agenda-toggle-container ${formData.needsDecision !== false ? 'active' : 'inactive'}`}
                onClick={() => setFormData({...formData, needsDecision: !(formData.needsDecision !== false)})}
              >
                <div className="agenda-toggle-info">
                  <span className={`agenda-toggle-title ${formData.needsDecision !== false ? 'active' : 'inactive'}`}>{t('agenda.needs_decision', 'هذا الحدث يتطلب قرار تغطية صحفية')}</span>
                  <span className={`agenda-toggle-desc ${formData.needsDecision !== false ? 'active' : 'inactive'}`}>{t('agenda.needs_decision_desc', 'سيتم تنبيه المسؤولين ومطالبتهم باتخاذ قرار بشأن التغطية وتعيين الفرق.')}</span>
                </div>
                <div className={`agenda-toggle-track ${formData.needsDecision !== false ? 'active' : 'inactive'}`}>
                  <div className={`agenda-toggle-thumb ${formData.needsDecision !== false ? 'active' : 'inactive'}`} />
                </div>
              </div>

              {/* Decision and Assignments Section */}
              {formData.needsDecision !== false && (
                <div className="agenda-decision-section fade-in">
                  
                  <div className="agenda-form-group">
                    <label className="agenda-form-label">{t('agenda.coverage_decision', 'القرار الأولي للتغطية')}</label>
                    <div className="agenda-input-wrapper">
                      <select className="agenda-select" value={formData.coverageDecision || 'pending'} onChange={e => setFormData({...formData, coverageDecision: e.target.value as CoverageDecision})}>
                        <option value="pending">{t('agenda.decision_pending', '⏳ قيد الانتظار (سيتم اتخاذ القرار لاحقاً)')}</option>
                        <option value="cover">{t('agenda.decision_cover', '✅ تغطية الحدث (مؤكد)')}</option>
                        <option value="no_cover">{t('agenda.decision_no_cover', '❌ إلغاء التغطية (لا يتم التغطية)')}</option>
                      </select>
                      <ChevronDown size={20} className="agenda-input-icon" style={{ left: '16px', right: 'auto' }} />
                    </div>
                  </div>

                  {formData.coverageDecision === 'cover' && (
                    <div className="agenda-assignments-section fade-in">
                      
                      {/* Team Grid Selection */}
                      <div className="agenda-form-group">
                        <div className="agenda-pill-header">
                          <label className="agenda-pill-title">
                            <Users size={20} color="#3b82f6" /> {t('agenda.team_assignment', 'تحديد الفريق الميداني')}
                          </label>
                          <span className="agenda-pill-count">
                            {formData.assignedTeam?.length || 0} {t('agenda.selected', 'محدد')}
                          </span>
                        </div>
                        <div className="agenda-pill-grid custom-scroll">
                          {mockTeamMembers.map(member => {
                            const isSelected = formData.assignedTeam?.includes(member.id);
                            return (
                              <div 
                                key={member.id}
                                className={`agenda-pill team ${isSelected ? 'selected' : 'unselected'}`}
                                onClick={() => {
                                  const current = formData.assignedTeam || [];
                                  const updated = isSelected ? current.filter(id => id !== member.id) : [...current, member.id];
                                  setFormData({...formData, assignedTeam: updated});
                                }}
                              >
                                {isSelected ? <CheckCircle size={16} /> : <div className="agenda-pill-circle" />}
                                {member.name}
                              </div>
                            )
                          })}
                        </div>
                      </div>

                      {/* Equipment Grid Selection */}
                      <div className="agenda-form-group">
                        <div className="agenda-pill-header">
                          <label className="agenda-pill-title">
                            <Camera size={20} color="#ef4444" /> {t('agenda.equipment_assignment', 'المعدات اللوجستية')}
                          </label>
                          <span className="agenda-pill-count">
                            {formData.assignedEquipment?.length || 0} {t('agenda.selected', 'محدد')}
                          </span>
                        </div>
                        <div className="agenda-pill-grid custom-scroll">
                          {mockEquipment.map(eq => {
                            const isSelected = formData.assignedEquipment?.includes(eq.id);
                            return (
                              <div 
                                key={eq.id}
                                className={`agenda-pill eq ${isSelected ? 'selected' : 'unselected'}`}
                                onClick={() => {
                                  const current = formData.assignedEquipment || [];
                                  const updated = isSelected ? current.filter(id => id !== eq.id) : [...current, eq.id];
                                  setFormData({...formData, assignedEquipment: updated});
                                }}
                              >
                                {isSelected ? <CheckCircle size={16} /> : <div className="agenda-pill-circle" />}
                                {eq.name}
                              </div>
                            )
                          })}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Modal Footer / Action Buttons */}
            <div className="agenda-modal-footer">
              <button className="agenda-btn-cancel" onClick={closeEditor}>
                {t('agenda.cancel', 'إلغاء وتراجع')}
              </button>
              <button className="agenda-btn-save" onClick={handleSave}>
                <CheckCircle size={20} />
                {t('agenda.save', 'حفظ بيانات الحدث')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
