import { useState, useEffect } from 'react';

export interface DetailItem {
  id: string;
  title: string;
  classification: 'internal' | 'phone' | 'field';
  recurrenceType: 'today_only' | 'period' | 'always';
  startDate?: string;
  endDate?: string;
}

export interface Task {
  id: string;
  title: string;
  startTime: string;
  endTime: string;
  assignees: string[];
  status: 'pending' | 'in_progress' | 'completed';
  priority: 'low' | 'medium' | 'high';
  detailsList: DetailItem[];
  
  templateId?: string;
  date?: string;
}

const getTodayString = () => {
  const today = new Date();
  return `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
};

const initialTemplates: Task[] = [
  {
    id: 'T1',
    title: 'مراجعة التصاميم النهائية للمشروع',
    startTime: '09:00 ص',
    endTime: '10:30 ص',
    assignees: ['أحمد', 'محمد'],
    status: 'pending',
    priority: 'high',
    detailsList: [
      {
        id: 'D1',
        title: 'تأكيد الألوان مع العميل',
        classification: 'internal',
        recurrenceType: 'always',
      },
      {
        id: 'D1_2',
        title: 'اعتماد الخطوط والتنسيقات',
        classification: 'phone',
        recurrenceType: 'always',
      }
    ],
  },
  {
    id: 'T2',
    title: 'اجتماع مع فريق المبيعات',
    startTime: '11:00 ص',
    endTime: '12:00 م',
    assignees: ['سارة', 'خالد'],
    status: 'in_progress',
    priority: 'medium',
    detailsList: [
      {
        id: 'D2',
        title: 'متابعة تقييم العملاء',
        classification: 'phone',
        recurrenceType: 'always',
      }
    ],
  },
  {
    id: 'T3',
    title: 'زيارة ميدانية للموقع الجديد',
    startTime: '01:00 م',
    endTime: '03:00 م',
    assignees: ['عمر', 'علي'],
    status: 'completed',
    priority: 'low',
    detailsList: [
      {
        id: 'D3',
        title: 'فحص التجهيزات الأمنية',
        classification: 'field',
        recurrenceType: 'always',
      }
    ],
  },
  {
    id: 'T4',
    title: 'إعداد وتجهيز التقرير الشهري',
    startTime: '03:30 م',
    endTime: '05:00 م',
    assignees: ['فاطمة'],
    status: 'pending',
    priority: 'high',
    detailsList: [],
  }
];

export const useDailyTasksController = () => {
  const [selectedDate, setSelectedDate] = useState(getTodayString());
  const [selectedEmployee, setSelectedEmployee] = useState<string>('all');
  const [tasks, setTasks] = useState<Task[]>([]);
  
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [taskToEdit, setTaskToEdit] = useState<Task | null>(null);

  const [isDetailDialogOpen, setIsDetailDialogOpen] = useState(false);
  const [taskForDetail, setTaskForDetail] = useState<Task | null>(null);

  const [taskToViewDetails, setTaskToViewDetails] = useState<Task | null>(null);

  useEffect(() => {
    // Clear cache temporarily to show the new dummy data
    localStorage.removeItem('task_templates');
    localStorage.removeItem('daily_tasks');

    // Load templates
    const savedTemplates = localStorage.getItem('task_templates');
    let templates: Task[] = savedTemplates ? JSON.parse(savedTemplates) : initialTemplates;
    if (!savedTemplates) {
       localStorage.setItem('task_templates', JSON.stringify(templates));
    }

    // Load all daily tasks
    const savedDailyTasks = localStorage.getItem('daily_tasks');
    let allDailyTasks: Task[] = savedDailyTasks ? JSON.parse(savedDailyTasks) : [];

    // Tasks for the selected date
    const tasksForDate = allDailyTasks.filter(t => t.date === selectedDate);

    // Generate if empty
    if (tasksForDate.length === 0 && templates.length > 0) {
      const newTasksForDate: Task[] = templates.map(tpl => {
        // Filter details based on recurrence
        const activeDetails = tpl.detailsList.filter(detail => {
          if (detail.recurrenceType === 'always') return true;
          if (detail.recurrenceType === 'period') {
            if (detail.startDate && detail.endDate) {
              return selectedDate >= detail.startDate && selectedDate <= detail.endDate;
            }
            if (detail.startDate) return selectedDate >= detail.startDate;
            if (detail.endDate) return selectedDate <= detail.endDate;
          }
          return false; // 'today_only' details are not saved in templates or don't carry over
        });

        return {
          ...tpl,
          id: `D_${tpl.id}_${selectedDate}_${Math.random().toString(36).substring(2, 7)}`,
          templateId: tpl.id,
          date: selectedDate,
          status: 'pending',
          detailsList: activeDetails,
        };
      });

      if (newTasksForDate.length > 0) {
        allDailyTasks = [...allDailyTasks, ...newTasksForDate];
        localStorage.setItem('daily_tasks', JSON.stringify(allDailyTasks));
      }
      setTasks(newTasksForDate);
    } else {
      setTasks(tasksForDate);
    }
  }, [selectedDate]);

  const filteredTasks = tasks.filter(task => 
    selectedEmployee === 'all' || task.assignees.includes(selectedEmployee)
  );

  // Extract unique assignees from all tasks for the date (to populate dropdown)
  const availableEmployees = Array.from(new Set(tasks.flatMap(t => t.assignees)));

  const saveToStorage = (newTasksForDate: Task[]) => {
    setTasks(newTasksForDate);
    
    const savedDailyTasks = localStorage.getItem('daily_tasks');
    let allDailyTasks: Task[] = savedDailyTasks ? JSON.parse(savedDailyTasks) : [];
    
    allDailyTasks = allDailyTasks.filter(t => t.date !== selectedDate);
    allDailyTasks = [...allDailyTasks, ...newTasksForDate];
    
    localStorage.setItem('daily_tasks', JSON.stringify(allDailyTasks));
  };

  const addTask = (newTask: Omit<Task, 'id' | 'detailsList'>) => {
    const newTemplate: Task = {
      ...newTask,
      id: 'T' + Math.random().toString(36).substring(2, 9),
      status: 'pending', 
      detailsList: [],
    };
    
    const savedTemplates = localStorage.getItem('task_templates');
    const templates: Task[] = savedTemplates ? JSON.parse(savedTemplates) : [];
    templates.push(newTemplate);
    localStorage.setItem('task_templates', JSON.stringify(templates));

    const taskForDate: Task = {
      ...newTemplate,
      id: `D_${newTemplate.id}_${selectedDate}_${Math.random().toString(36).substring(2, 7)}`,
      templateId: newTemplate.id,
      date: selectedDate,
    };
    saveToStorage([taskForDate, ...tasks]);
    setIsAddDialogOpen(false);
  };

  const editTask = (updatedTask: Omit<Task, 'detailsList'>, updateTemplate: boolean = false) => {
    // We don't touch detailsList here, just preserve it
    const newTasks = tasks.map(t => {
      if (t.id === updatedTask.id) {
        return { ...updatedTask, detailsList: t.detailsList } as Task;
      }
      return t;
    });
    saveToStorage(newTasks);

    if (updateTemplate && updatedTask.templateId) {
      const savedTemplates = localStorage.getItem('task_templates');
      let templates: Task[] = savedTemplates ? JSON.parse(savedTemplates) : [];
      templates = templates.map(tpl => {
        if (tpl.id === updatedTask.templateId) {
          return {
            ...tpl,
            title: updatedTask.title,
            startTime: updatedTask.startTime,
            endTime: updatedTask.endTime,
            assignees: updatedTask.assignees,
            priority: updatedTask.priority,
            // detailsList is preserved in template
          };
        }
        return tpl;
      });
      localStorage.setItem('task_templates', JSON.stringify(templates));
    }

    setIsEditDialogOpen(false);
    setTaskToEdit(null);
  };

  const changeTaskStatus = (taskId: string, status: Task['status']) => {
    const newTasks = tasks.map(t => (t.id === taskId ? { ...t, status } : t));
    saveToStorage(newTasks);
  };

  const addDetailToTask = (taskId: string, templateId: string | undefined, detail: Omit<DetailItem, 'id'>) => {
    const newDetail: DetailItem = { ...detail, id: 'Det' + Math.random().toString(36).substring(2, 9) };
    
    // Add to current daily task
    const newTasks = tasks.map(t => {
      if (t.id === taskId) {
        return { ...t, detailsList: [...t.detailsList, newDetail] };
      }
      return t;
    });
    saveToStorage(newTasks);

    // If it's period or always, add to template as well
    if (templateId && (detail.recurrenceType === 'always' || detail.recurrenceType === 'period')) {
      const savedTemplates = localStorage.getItem('task_templates');
      let templates: Task[] = savedTemplates ? JSON.parse(savedTemplates) : [];
      templates = templates.map(tpl => {
        if (tpl.id === templateId) {
          return { ...tpl, detailsList: [...tpl.detailsList, newDetail] };
        }
        return tpl;
      });
      localStorage.setItem('task_templates', JSON.stringify(templates));
    }
    
    setIsDetailDialogOpen(false);
    setTaskForDetail(null);
  };

  return {
    selectedDate,
    setSelectedDate,
    selectedEmployee,
    setSelectedEmployee,
    tasks: filteredTasks,
    availableEmployees,
    isAddDialogOpen,
    setIsAddDialogOpen,
    addTask,
    isEditDialogOpen,
    setIsEditDialogOpen,
    taskToEdit,
    setTaskToEdit,
    openEditDialog: (task: Task) => { setTaskToEdit(task); setIsEditDialogOpen(true); },
    editTask,
    changeTaskStatus,
    isDetailDialogOpen,
    setIsDetailDialogOpen,
    taskForDetail,
    setTaskForDetail,
    openDetailDialog: (task: Task) => { setTaskForDetail(task); setIsDetailDialogOpen(true); },
    addDetailToTask,
    taskToViewDetails,
    setTaskToViewDetails,
  };
};
