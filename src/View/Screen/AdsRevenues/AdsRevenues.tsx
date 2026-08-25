import React from 'react';
import { AdvertisersContractsTab } from './Tabs/AdvertisersContractsTab';
import { AdsTab } from './Tabs/AdsTab';
import './AdsRevenues.css';

interface AdsRevenuesProps {
  initialTab?: 'advertisers-contracts' | 'ads';
}

export const AdsRevenues: React.FC<AdsRevenuesProps> = ({ initialTab = 'advertisers-contracts' }) => {
  const renderTabContent = () => {
    switch (initialTab) {
      case 'advertisers-contracts':
        return <AdvertisersContractsTab />;
      case 'ads':
        return <AdsTab />;
      default:
        return null;
    }
  };

  return (
    <div className="ads-container fade-in">
      <div className="ads-content-area">
        {renderTabContent()}
      </div>
    </div>
  );
};
