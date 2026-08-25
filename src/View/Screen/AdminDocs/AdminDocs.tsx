import React from 'react';
import { MissionOrdersTab } from './Tabs/MissionOrders/MissionOrdersTab';
import { ExitPermitsTab } from './Tabs/ExitPermits/ExitPermitsTab';
import { CorrespondencesTab } from './Tabs/Correspondences/CorrespondencesTab';
import { CertificatesTab } from './Tabs/Certificates/CertificatesTab';
import { CertificateTemplatesTab } from './Tabs/CertificateTemplates/CertificateTemplatesTab';
import { VisitsTab } from './Tabs/Visits/VisitsTab';
import './AdminDocs.css';

interface Props {
  activeTab: 'mission_orders' | 'exit_permits' | 'correspondences' | 'certificates' | 'certificate-templates' | 'visits';
}

export const AdminDocs: React.FC<Props> = ({ activeTab }) => {
  return (
    <div className="admin-docs-container fade-in">
      <div className="admin-docs-content-area">
        {activeTab === 'mission_orders' && <MissionOrdersTab />}
        {activeTab === 'exit_permits' && <ExitPermitsTab />}
        {activeTab === 'correspondences' && <CorrespondencesTab />}
        {activeTab === 'certificates' && <CertificatesTab />}
        {activeTab === 'certificate-templates' && <CertificateTemplatesTab />}
        {activeTab === 'visits' && <VisitsTab />}
      </div>
    </div>
  );
};
