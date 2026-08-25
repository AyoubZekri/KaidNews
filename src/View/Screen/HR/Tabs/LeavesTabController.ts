import { useState, useMemo, useEffect } from 'react';
import { useUsersController } from '../../UsersManagement/Users/UsersController';

export interface LeaveRequest {
  id: string;
  employeeId: string;
  employeeName: string;
  startDate: string;
  endDate: string;
  reason: string;
  documentName?: string;
  status: 'pending' | 'approved' | 'rejected';
}

export const useLeavesTabController = () => {
  const { users } = useUsersController();
  const [requests, setRequests] = useState<LeaveRequest[]>([
    {
      id: '1',
      employeeId: '1',
      employeeName: 'أحمد محمد',
      startDate: '2026-08-15',
      endDate: '2026-08-20',
      reason: 'عطلة سنوية',
      documentName: 'medical_report.pdf',
      status: 'pending'
    }
  ]);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);

  const addRequest = (req: Omit<LeaveRequest, 'id' | 'status' | 'employeeName' | 'employeeId'>) => {
    // Simulate current logged-in user
    const currentUser = users.length > 0 ? users[0] : { id: '99', firstName: 'مستخدم', lastName: 'حالي' };
    
    const newReq: LeaveRequest = {
      ...req,
      id: Date.now().toString(),
      employeeId: currentUser.id,
      employeeName: `${currentUser.firstName} ${currentUser.lastName}`,
      status: 'pending'
    };
    setRequests([newReq, ...requests]);
    setIsAddDialogOpen(false);
  };

  const updateStatus = (id: string, status: 'approved' | 'rejected') => {
    setRequests(requests.map(r => r.id === id ? { ...r, status } : r));
  };

  const printDocument = (req: LeaveRequest) => {
    const printContent = `
      <html dir="rtl">
        <head>
          <title>وثيقة عطلة - ${req.employeeName}</title>
          <style>
            body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; padding: 40px; color: #333; line-height: 1.6; }
            h1 { text-align: center; color: #1f2937; border-bottom: 2px solid #e5e7eb; padding-bottom: 10px; }
            .content { margin-top: 30px; font-size: 18px; }
            .footer { margin-top: 60px; display: flex; justify-content: space-between; font-weight: bold; }
          </style>
        </head>
        <body>
          <h1>وثيقة تصريح بعطلة</h1>
          <div class="content">
            <p><strong>مقدم الطلب:</strong> ${req.employeeName}</p>
            <p><strong>تاريخ البداية:</strong> ${req.startDate}</p>
            <p><strong>تاريخ النهاية:</strong> ${req.endDate}</p>
            <p><strong>السبب:</strong> ${req.reason}</p>
            <p><strong>حالة الطلب:</strong> تمت الموافقة</p>
          </div>
          <div class="footer">
            <div>إمضاء الموظف</div>
            <div>إمضاء الإدارة</div>
          </div>
        </body>
      </html>
    `;
    const printWindow = window.open('', '', 'width=800,height=600');
    if (printWindow) {
      printWindow.document.write(printContent);
      printWindow.document.close();
      printWindow.focus();
      printWindow.setTimeout(() => {
        printWindow.print();
        printWindow.close();
      }, 500);
    }
  };

  return {
    requests,
    users,
    isAddDialogOpen,
    setIsAddDialogOpen,
    addRequest,
    updateStatus,
    printDocument
  };
};
