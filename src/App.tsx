/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { DashboardApp } from './components/DashboardApp';
import { LandingPage } from './components/LandingPage';
import { ToastNotification } from './components/ui/ToastNotification';
import { SkillSwapProvider, useSkillSwap } from './context/SkillSwapContext';
import { DashboardTab, SkillCategory } from './types';

const SkillSwapRoot: React.FC = () => {
  const { viewMode, setViewMode, setActiveTab } = useSkillSwap();
  const [marketplaceCategory, setMarketplaceCategory] = useState<SkillCategory | 'All'>('All');

  const handleEnterApp = (tab: DashboardTab = 'overview', category?: SkillCategory | 'All') => {
    if (category) {
      setMarketplaceCategory(category);
    } else if (tab === 'marketplace') {
      setMarketplaceCategory('All');
    }
    setActiveTab(tab);
    setViewMode('app');
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  };

  return (
    <>
      {viewMode === 'landing' ? (
        <LandingPage onEnterApp={handleEnterApp} />
      ) : (
        <DashboardApp initialMarketplaceCategory={marketplaceCategory} />
      )}
      <ToastNotification />
    </>
  );
};

export default function App() {
  return (
    <SkillSwapProvider>
      <SkillSwapRoot />
    </SkillSwapProvider>
  );
}
