import React, { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { CalendarX, Clock, Award, ShieldCheck, User } from 'lucide-react';
import { useUsersController } from '../../UsersManagement/Users/UsersController';
import './EvaluationTab.css';

interface EvaluationTabProps {
  selectedEmployee: string;
  startDate: string;
  endDate: string;
}

export const EvaluationTab: React.FC<EvaluationTabProps> = ({ selectedEmployee, startDate, endDate }) => {
  const { users } = useUsersController();
  const { t } = useTranslation();

  // Mock calculation logic for the evaluation
  const evaluationData = useMemo(() => {
    // In a real app, we would fetch records based on the employee ID and date range.
    // For UI demonstration, we will generate deterministic mock numbers based on the employee ID or default.
    let absences = 0;
    let delayHours = 0;
    let rewards = 0;
    
    if (selectedEmployee === 'all' || !selectedEmployee) {
      // General company averages or totals
      absences = 12;
      delayHours = 24.5;
      rewards = 8;
    } else {
      // Generate some dummy data that varies by user id length/chars just to look realistic
      const factor = selectedEmployee.length;
      absences = factor % 4;
      delayHours = (factor % 5) * 1.5;
      rewards = factor % 3;
    }

    // Discipline Calculation: Start at 100%
    // Deduct 5% for each absence, 2% for each delay hour
    // Add 3% for each reward
    let disciplineScore = 100 - (absences * 5) - (Math.floor(delayHours) * 2) + (rewards * 3);
    if (disciplineScore > 100) disciplineScore = 100;
    if (disciplineScore < 0) disciplineScore = 0;

    return {
      absences,
      delayHours,
      rewards,
      disciplineScore
    };
  }, [selectedEmployee, startDate, endDate]);

  const employeeName = selectedEmployee === 'all' 
    ? t('hr_eval.all') 
    : (users.find(u => u.id === selectedEmployee)?.firstName + ' ' + users.find(u => u.id === selectedEmployee)?.lastName || t('hr_eval.unknown_employee'));

  const getScoreColor = (score: number) => {
    if (score >= 90) return '#10b981'; // Green
    if (score >= 70) return '#f59e0b'; // Yellow/Orange
    return '#ef4444'; // Red
  };

  const scoreColor = getScoreColor(evaluationData.disciplineScore);

  return (
    <div className="eval-container fade-in">
      <div className="eval-header">
        <h2>{t('hr_eval.title')}</h2>
        <div className="eval-context">
          <div className="eval-badge">
            <User size={16} />
            <span>{employeeName}</span>
          </div>
          {(startDate || endDate) && (
            <div className="eval-badge date-badge">
              {t('hr_eval.period')} {startDate || t('hr_eval.all')} {t('hr.to')} {endDate || t('hr_eval.all')}
            </div>
          )}
        </div>
      </div>

      <div className="eval-kpi-grid">
        {/* Absences Card */}
        <div className="kpi-card">
          <div className="kpi-icon abs-icon">
            <CalendarX size={28} />
          </div>
          <div className="kpi-details">
            <h3>{t('hr_eval.absences')}</h3>
            <div className="kpi-value">{evaluationData.absences} <span className="kpi-unit">{t('hr_eval.days')}</span></div>
            <p className="kpi-desc">{t('hr_eval.absences_desc')}</p>
          </div>
        </div>

        {/* Delays Card */}
        <div className="kpi-card">
          <div className="kpi-icon delay-icon">
            <Clock size={28} />
          </div>
          <div className="kpi-details">
            <h3>{t('hr_eval.delays')}</h3>
            <div className="kpi-value">{evaluationData.delayHours} <span className="kpi-unit">{t('hr_eval.hours')}</span></div>
            <p className="kpi-desc">{t('hr_eval.delays_desc')}</p>
          </div>
        </div>

        {/* Rewards Card */}
        <div className="kpi-card">
          <div className="kpi-icon reward-icon">
            <Award size={28} />
          </div>
          <div className="kpi-details">
            <h3>{t('hr_eval.rewards')}</h3>
            <div className="kpi-value">{evaluationData.rewards} <span className="kpi-unit">{t('hr_eval.reward')}</span></div>
            <p className="kpi-desc">{t('hr_eval.rewards_desc')}</p>
          </div>
        </div>

        {/* Discipline Score Card */}
        <div className="kpi-card score-card" style={{ '--score-color': scoreColor } as React.CSSProperties}>
          <div className="kpi-icon score-icon" style={{ background: `${scoreColor}15`, color: scoreColor }}>
            <ShieldCheck size={28} />
          </div>
          <div className="kpi-details">
            <h3>{t('hr_eval.discipline_index')}</h3>
            <div className="kpi-value" style={{ color: scoreColor }}>
              {evaluationData.disciplineScore}%
            </div>
            <div className="score-bar-bg">
              <div className="score-bar-fill" style={{ width: `${evaluationData.disciplineScore}%`, backgroundColor: scoreColor }}></div>
            </div>
            <p className="kpi-desc">{t('hr_eval.discipline_desc')}</p>
          </div>
        </div>
      </div>

      <div className="eval-summary">
        <h3>{t('hr_eval.summary_title')}</h3>
        <p>
          {evaluationData.disciplineScore >= 90 && t('hr_eval.excellent')}
          {evaluationData.disciplineScore >= 70 && evaluationData.disciplineScore < 90 && t('hr_eval.good')}
          {evaluationData.disciplineScore < 70 && t('hr_eval.low')}
        </p>
      </div>
    </div>
  );
};
