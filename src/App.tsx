import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Saidpar } from './View/Screen/Saidpar/Saidpar';
import { useSaidparController } from './View/Screen/Saidpar/SaidparController';
import { DailyTasks } from './View/Screen/Tasks/DailyTasks/DailyTasks';
import { Topbar } from './View/Screen/Topbar/Topbar';
import { Roles } from './View/Screen/UsersManagement/Roles/Roles';
import { Users } from './View/Screen/UsersManagement/Users/Users';
import { HR } from './View/Screen/HR/HR';
import { AdsRevenues } from './View/Screen/AdsRevenues/AdsRevenues';
import { AdminDocs } from './View/Screen/AdminDocs/AdminDocs';
import { MeetingsTab } from './View/Screen/MeetingsGroup/Tabs/Meetings/MeetingsTab';
import { DecisionsTab } from './View/Screen/MeetingsGroup/Tabs/Decisions/DecisionsTab';
import { DamageReportsTab } from './View/Screen/MeetingsGroup/Tabs/DamageReports/DamageReportsTab';
import { AgendaTab } from './View/Screen/MonitoringPlanning/Agenda/AgendaTab';
import './App.css'; 

function App() {
  const controller = useSaidparController();
  const { t, i18n } = useTranslation();

  // Manage HTML direction
  useEffect(() => {
    document.documentElement.dir = i18n.language === 'ar' ? 'rtl' : 'ltr';
    document.documentElement.lang = i18n.language;
  }, [i18n.language]);

  // Determine page title based on active item
  let pageTitle = t('sidebar.dashboard');
  if (controller.activeItem === 'Home') pageTitle = t('sidebar.dashboard');
  if (controller.activeItem === 'Tasks') pageTitle = t('sidebar.tasks');
  if (controller.activeItem === 'Roles') pageTitle = t('sidebar.roles');
  if (controller.activeItem === 'Users') pageTitle = t('sidebar.users');
  if (controller.activeItem === 'HR') pageTitle = t('sidebar.hr');
  if (controller.activeItem === 'AdsRevenues-AdvertisersContracts') pageTitle = t('sidebar.advertisers_contracts');
  if (controller.activeItem === 'AdsRevenues-Ads') pageTitle = t('sidebar.ads');
  if (controller.activeItem === 'AdminDocs-MissionOrders') pageTitle = t('sidebar.mission_orders');
  if (controller.activeItem === 'AdminDocs-ExitPermits') pageTitle = t('sidebar.exit_permits');
  if (controller.activeItem === 'AdminDocs-Correspondences') pageTitle = t('sidebar.correspondences', 'المراسلات');
  if (controller.activeItem === 'AdminDocs-Certificates') pageTitle = t('sidebar.certificates', 'الشهادات');
  if (controller.activeItem === 'AdminDocs-CertificateTemplates') pageTitle = t('sidebar.certificate_templates', 'قوالب الشهادات');
  if (controller.activeItem === 'AdminDocs-Visits') pageTitle = t('sidebar.visits', 'الزيارات والمواعيد');
  if (controller.activeItem === 'Meetings-Meeting') pageTitle = t('admin_docs.meeting', 'الإجتماع');
  if (controller.activeItem === 'Meetings-Decisions') pageTitle = t('admin_docs.decisions_tracking', 'متابعة القرارات');
  if (controller.activeItem === 'Meetings-DamageReports') pageTitle = t('admin_docs.damage_reports', 'محاضر الإتلاف');
  if (controller.activeItem === 'MonitoringPlanning-Agenda') pageTitle = t('agenda.title', 'الأجندة');

  return (
    <>
      <Saidpar controller={controller} />
      <main className="main-content">
        <Topbar title={pageTitle} controller={controller} />

        {/* Simple Router based on activeItem */}
        {controller.activeItem === 'Home' && (
          <div>
            <p>{t('sidebar.dashboard', 'لوحة القيادة')}</p>
          </div>
        )}

        {controller.activeItem === 'Tasks' && (
          <DailyTasks />
        )}

        {controller.activeItem === 'Roles' && (
          <Roles />
        )}

        {controller.activeItem === 'Users' && (
          <Users />
        )}

        {controller.activeItem === 'HR' && (
          <HR />
        )}

        {controller.activeItem === 'AdsRevenues-AdvertisersContracts' && (
          <AdsRevenues initialTab="advertisers-contracts" />
        )}
        
        {controller.activeItem === 'AdsRevenues-Ads' && (
          <AdsRevenues initialTab="ads" />
        )}

        {controller.activeItem === 'AdminDocs-MissionOrders' && (
          <AdminDocs activeTab="mission_orders" />
        )}

        {controller.activeItem === 'AdminDocs-ExitPermits' && (
          <AdminDocs activeTab="exit_permits" />
        )}

        {controller.activeItem === 'AdminDocs-Correspondences' && (
          <AdminDocs activeTab="correspondences" />
        )}

        {controller.activeItem === 'AdminDocs-Certificates' && (
          <AdminDocs activeTab="certificates" />
        )}

        {controller.activeItem === 'AdminDocs-CertificateTemplates' && (
          <AdminDocs activeTab="certificate-templates" />
        )}

        {controller.activeItem === 'AdminDocs-Visits' && (
          <AdminDocs activeTab="visits" />
        )}

        {controller.activeItem === 'Meetings-Meeting' && (
          <div style={{ padding: '0px', height: '100%' }}>
            <MeetingsTab />
          </div>
        )}

        {controller.activeItem === 'Meetings-Decisions' && (
          <div style={{ padding: '0px', height: '100%' }}>
            <DecisionsTab />
          </div>
        )}

        {controller.activeItem === 'Meetings-DamageReports' && (
          <div style={{ padding: '0px', height: '100%' }}>
            <DamageReportsTab />
          </div>
        )}

        {controller.activeItem === 'MonitoringPlanning-Agenda' && (
          <div style={{ padding: '0px', height: '100%' }}>
            <AgendaTab />
          </div>
        )}

      </main>
    </>
  );
}

export default App;
