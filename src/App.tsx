import { useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { Saidpar } from './View/Screen/Saidpar/Saidpar';
import { useSaidparController } from './View/Screen/Saidpar/SaidparController';
import { DailyTasks } from './View/Screen/Tasks/DailyTasks/DailyTasks';
import { Topbar } from './View/Screen/Topbar/Topbar';
import { Roles } from './View/Screen/UsersManagement/Roles/Roles';
import { HR } from './View/Screen/HR/HR';
import { AdsRevenues } from './View/Screen/AdsRevenues/AdsRevenues';
import { AdminDocs } from './View/Screen/AdminDocs/AdminDocs';
import { MeetingsTab } from './View/Screen/MeetingsGroup/Tabs/Meetings/MeetingsTab';
import { DecisionsTab } from './View/Screen/MeetingsGroup/Tabs/Decisions/DecisionsTab';
import { DamageReportsTab } from './View/Screen/MeetingsGroup/Tabs/DamageReports/DamageReportsTab';
import { AgendaTab } from './View/Screen/MonitoringPlanning/Agenda/AgendaTab';
import './App.css'; 
import { useIsMobile } from './core/functions/useIsMobile';
import { MobileBottomNav } from './View/Mobile/MobileBottomNav/MobileBottomNav';
import { Members } from './View/Screen/Members/Members';
import { HomeTasks } from './View/Screen/Tasks/HomeTasks';
import { MyHome } from './View/Screen/Tasks/MyHome';
import { TasksHome } from './View/Screen/Tasks/TasksHome';
import { MyAppointments } from './View/Screen/Tasks/MyAppointments';
import { useCan, usePageAllowed } from './core/functions/useCan';
import { Program } from './View/Screen/Program/Program';
import { usePublishReminders } from './core/functions/usePublishReminders';
import { usePushNotifications } from './core/functions/usePushNotifications';
import { TaskAlerts } from './View/widget/TaskAlerts/TaskAlertStack';
import { DocViewerHost } from './View/widget/DocViewer';
import { Reception } from './View/Screen/Reception/Reception';
import { Passwords } from './View/Screen/Passwords/Passwords';
import { Coverages } from './View/Screen/Coverages/Coverages';
import { Equipment } from './View/Screen/Equipment/Equipment';
import { EquipmentOperations } from './View/Screen/Equipment/EquipmentOperations';
// OEO's shared styles the finance pages need (global in OEO), kept inside .fin-scope — before the pages' own CSS
import './View/Screen/Payments/finance/finance-shared.css';
import { Finance } from './View/Screen/Finance/Finance';
import { Feedback } from './View/Screen/Feedback/Feedback';
import { Ads } from './View/Screen/Ads/Ads';
import { Bag } from './View/Screen/Bag/Bag';
import { Honors } from './View/Screen/Honors/Honors';
import { Meetings } from './View/Screen/Meetings/Meetings';
import { Absences } from './View/Screen/Absences/Absences';
import { TransportCoffee } from './View/Screen/TransportCoffee/TransportCoffee';
import { Payments } from './View/Screen/Payments/Payments';
import { Funds } from './View/Screen/Funds/Funds';
import { Debts } from './View/Screen/Debts/Debts';
import { Reports } from './View/Screen/Reports/Reports';
import { VisitorAlert } from './View/widget/VisitorAlert/VisitorAlert';
import { MobileMore } from './View/Mobile/MobileMore/MobileMore';
import { MobileAppBar } from './View/Mobile/widgets/MobileAppBar';
import { MobileBackContext } from './View/Mobile/widgets/mobileBack';
import { useBackCloses } from './View/Mobile/widgets/useBackCloses';
import { useNavPages } from './View/Mobile/MobileBottomNav/MobileBottomNav';

function App() {
  const controller = useSaidparController();
  const { t, i18n } = useTranslation();
  const isMobile = useIsMobile();
  // Phones: the pages with their own app bar (as OEO's) show it instead of the top bar
  const ownAppBar = isMobile && ['Home', 'Appointments', 'Program', 'Members', 'Roles', 'More', 'Reception', 'Passwords', 'Coverages', 'Equipment', 'EquipmentOperations', 'Finance', 'TransportCoffee', 'Payments', 'Funds', 'Debts', 'Reports', 'Feedback', 'Absences', 'Ads', 'Bag', 'Honors', 'Meetings'].includes(controller.activeItem);
  const can = useCan();
  // Phones: a page opened from «المزيد» goes back to it (its app bar's button, and the phone's back button)
  const { more } = useNavPages();
  const fromMore = isMobile && more.some(p => p.name === controller.activeItem);
  const backToMore = () => controller.handleItemClick('More');
  useBackCloses(backToMore, !fromMore);
  // «الأعضاء» and «إدارة المستخدمين» only with their permission: without it (a link, a role changed), the home page
  const allowedNow = usePageAllowed()(controller.activeItem);
  useEffect(() => {
    if (!allowedNow || (controller.activeItem === 'More' && !isMobile)) controller.handleItemClick('Home');
  }, [allowedNow, isMobile]); // eslint-disable-line react-hooks/exhaustive-deps -- controller.handleItemClick only sets the page
  // The publishing rule of «الشبكة البرامجية»: a reminder every 5 minutes of the last half hour, anywhere in the app
  usePublishReminders(true);
  // The Android app's notifications (Firebase): this phone's token for the account, a tapped one's place
  usePushNotifications();
  

  // Another page: it starts from its top (the scroll is the main area's)
  const pageRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    pageRef.current?.closest('.main-content')?.scrollTo({ top: 0 });
  }, [controller.activeItem]);

  // Manage HTML direction
  useEffect(() => {
    document.documentElement.dir = i18n.language === 'ar' ? 'rtl' : 'ltr';
    // Arabic with Western digits: the date and time fields follow the page's language
    document.documentElement.lang = i18n.language === 'ar' ? 'ar-u-nu-latn' : i18n.language;
  }, [i18n.language]);

  // Determine page title based on active item
  let pageTitle = t('sidebar.dashboard');
  if (controller.activeItem === 'Home') pageTitle = t('sidebar.home', 'الرئيسية');
  if (controller.activeItem === 'Appointments') pageTitle = t('sidebar.appointments', 'المواعيد');
  if (controller.activeItem === 'Program') pageTitle = t('sidebar.program', 'الشبكة البرامجية');
  if (controller.activeItem === 'Reception') pageTitle = t('sidebar.reception', 'الاستقبال');
  if (controller.activeItem === 'Passwords') pageTitle = t('sidebar.passwords', 'كلمات المرور');
  if (controller.activeItem === 'Coverages') pageTitle = t('sidebar.coverages', 'التغطيات');
  if (controller.activeItem === 'Equipment') pageTitle = t('sidebar.equipment', 'العتاد');
  if (controller.activeItem === 'EquipmentOperations') pageTitle = t('sidebar.equipment_operations', 'عمليات العتاد');
  if (controller.activeItem === 'Finance') pageTitle = t('sidebar.finance', 'المالية');
  if (controller.activeItem === 'TransportCoffee') pageTitle = t('sidebar.transport_coffee', 'النقل والقهوة');
  if (controller.activeItem === 'Payments') pageTitle = t('sidebar.payments', 'المصاريف والمدفوعات');
  if (controller.activeItem === 'Funds') pageTitle = t('sidebar.funds', 'الصناديق المالية');
  if (controller.activeItem === 'Debts') pageTitle = t('sidebar.debts', 'الديون');
  if (controller.activeItem === 'Reports') pageTitle = t('sidebar.reports', 'التقارير المالية');
  if (controller.activeItem === 'Feedback') pageTitle = t('sidebar.feedback', 'الانشغالات');
  if (controller.activeItem === 'Ads') pageTitle = t('sidebar.ads', 'الإشهارات');
  if (controller.activeItem === 'Bag') pageTitle = t('sidebar.bag', 'الحقيبة الرقمية');
  if (controller.activeItem === 'Honors') pageTitle = t('sidebar.honors', 'سجلّ الوفاء والتحفيز');
  if (controller.activeItem === 'Meetings') pageTitle = t('sidebar.meetings', 'الاجتماعات');
  if (controller.activeItem === 'Absences') pageTitle = t('sidebar.absences', 'الغيابات');
  if (controller.activeItem === 'Tasks') pageTitle = t('sidebar.tasks');
  if (controller.activeItem === 'Roles') pageTitle = t('sidebar.users_management');
  if (controller.activeItem === 'Members') pageTitle = t('sidebar.members', 'الأعضاء');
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
      {/* Phones: no sidebar (the pages are in the bottom bar) */}
      {!isMobile && <Saidpar controller={controller} />}
      <MobileBackContext.Provider value={fromMore ? backToMore : null}>
      <main className="main-content">
        {!ownAppBar && <Topbar title={pageTitle} controller={controller} />}

        {/* Each page fades in when it opens (not a sudden switch); the key gives the new page its own entrance */}
        <div key={controller.activeItem} ref={pageRef} className="page-view">
          {/* Simple Router based on activeItem */}
          {/* OEO's home page: the tasks given to the members (with the tasks' permission), else one's own */}
          {controller.activeItem === 'Home' && (can('tasks') ? <HomeTasks /> : <MyHome />)}

          {/* OEO's appointments: all of them (with their permission), else one's own */}
          {controller.activeItem === 'Appointments' && (can('appointments') ? <TasksHome /> : <MyAppointments />)}

          {/* «الشبكة البرامجية»: the team's grid (with its permission), else one's own day */}
          {controller.activeItem === 'Program' && <Program />}

          {controller.activeItem === 'Tasks' && (
            <DailyTasks />
          )}

          {/* «الاستقبال»: the desk (only with its permission) */}
          {controller.activeItem === 'Reception' && allowedNow && (
            <>
              {isMobile && <MobileAppBar title={t('sidebar.reception', 'الاستقبال')} />}
              <Reception />
            </>
          )}

          {/* «التغطيات»: each day's coverages, their reminders and evaluation (without its permission: only one's own) */}
          {controller.activeItem === 'Coverages' && allowedNow && (
            <>
              {isMobile && <MobileAppBar title={t('sidebar.coverages', 'التغطيات')} />}
              <Coverages />
            </>
          )}

          {/* «العتاد» and «عمليات العتاد» (OEO's, only with their permission): the phone's pages have their own app bar */}
          {controller.activeItem === 'Equipment' && allowedNow && <Equipment />}
          {controller.activeItem === 'EquipmentOperations' && allowedNow && <EquipmentOperations />}
          {controller.activeItem === 'Finance' && allowedNow && <div className="fin-scope"><Finance /></div>}
          {controller.activeItem === 'TransportCoffee' && allowedNow && <TransportCoffee />}
          {controller.activeItem === 'Payments' && allowedNow && <div className="fin-scope"><Payments /></div>}
          {controller.activeItem === 'Funds' && allowedNow && <div className="fin-scope"><Funds /></div>}
          {controller.activeItem === 'Debts' && allowedNow && <div className="fin-scope"><Debts /></div>}
          {controller.activeItem === 'Reports' && allowedNow && <div className="fin-scope"><Reports /></div>}
          {/* «الانشغالات»: everyone (their own; with «view» all of them) */}
          {controller.activeItem === 'Feedback' && allowedNow && <Feedback />}
          {controller.activeItem === 'Ads' && allowedNow && <Ads />}
          {controller.activeItem === 'Bag' && allowedNow && <Bag />}
          {controller.activeItem === 'Honors' && allowedNow && <Honors />}
          {/* «الاجتماعات»: everyone (the ones they are in; with «view» all of them) */}
          {controller.activeItem === 'Meetings' && allowedNow && <Meetings />}
          {controller.activeItem === 'Absences' && allowedNow && <Absences />}

          {/* «كلمات المرور»: the team's shared accounts (only with its permission) */}
          {controller.activeItem === 'Passwords' && allowedNow && (
            <>
              {isMobile && <MobileAppBar title={t('sidebar.passwords', 'كلمات المرور')} />}
              <Passwords />
            </>
          )}

          {/* The phone's «المزيد»: the pages the bottom bar has no room for */}
          {controller.activeItem === 'More' && isMobile && <MobileMore onNavigate={controller.handleItemClick} />}

          {controller.activeItem === 'Members' && allowedNow && (
            <Members />
          )}

          {controller.activeItem === 'Roles' && allowedNow && (
            <Roles />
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
        </div>
      </main>
      </MobileBackContext.Provider>
      {/* The documents' viewer (a member's documents open in it) */}
      <DocViewerHost />
      {/* The alerts inside the app (computer: at the side; phone: behind the app bar's bell) */}
      <TaskAlerts />
      {/* A visitor at the desk for me: the window to answer, over every page */}
      <VisitorAlert />
      {/* Phones: the bottom bar (as OEO's) */}
      {isMobile && <MobileBottomNav activeItem={controller.activeItem} onNavigate={controller.handleItemClick} />}
    </>
  );
}

export default App;
