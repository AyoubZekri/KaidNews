import { useState } from 'react';

export type AdsTab = 'advertisers-contracts' | 'reports';

export const useAdsRevenuesController = () => {
  const [activeTab, setActiveTab] = useState<AdsTab>('advertisers-contracts');

  return {
    activeTab,
    setActiveTab,
  };
};
