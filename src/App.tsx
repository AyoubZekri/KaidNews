import { Saidpar } from './View/Screen/Saidpar/Saidpar';
import { useSaidparController } from './View/Screen/Saidpar/SaidparController';
import { DailyTasks } from './View/Screen/TaskManagement/DailyTasks/DailyTasks';
import { Topbar } from './View/Screen/Topbar/Topbar';
import { Roles } from './View/Screen/UserManagement/Roles/Roles';
import { Users } from './View/Screen/UserManagement/Users/Users';
import { HR } from './View/Screen/HR/HR';
import './App.css'; // You might want to clean up App.css later

function App() {
  const controller = useSaidparController();

  // Determine page title based on active item
  let pageTitle = 'الرئيسية';
  if (controller.activeItem === 'Home') pageTitle = 'جدول المهام';
  if (controller.activeItem === 'Tasks') pageTitle = 'المهام اليومية';

  if (controller.activeItem === 'Roles') pageTitle = 'الأدوار والصلاحيات';
  if (controller.activeItem === 'Users') pageTitle = 'المستخدمون';
  if (controller.activeItem === 'HR') pageTitle = 'الموارد البشرية وشؤون العمال';

  return (
    <>
      <Saidpar controller={controller} />
      <main className="main-content" dir="rtl">
        <Topbar title={pageTitle} controller={controller} />

        {/* Simple Router based on activeItem */}
        {controller.activeItem === 'Home' && (
          <div>
            <p>أنت الآن في جدول المهام (الرئيسية).</p>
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

      </main>
    </>
  );
}

export default App;
