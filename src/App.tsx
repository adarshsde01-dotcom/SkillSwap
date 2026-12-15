/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { AuthPage } from './components/auth/AuthPages';
import { DashboardApp } from './components/DashboardApp';
import { ErrorBoundary } from './components/ErrorBoundary';
import { LandingPage } from './components/LandingPage';
import { ToastNotification } from './components/ui/ToastNotification';
import { AppViewMode, SkillSwapProvider, useSkillSwap } from './context/SkillSwapContext';
import { DashboardTab, SkillCategory } from './types';

const SkillSwapRoot: React.FC = () => {
  const { viewMode, setViewMode, setActiveTab, continueAsDemoMember, authUser } = useSkillSwap();
  const [marketplaceCategory, setMarketplaceCategory] = useState<SkillCategory | 'All'>('All');

  const handleEnterApp = (tab: DashboardTab = 'overview', category?: SkillCategory | 'All') => {
    if (category) {
      setMarketplaceCategory(category);
    } else if (tab === 'marketplace') {
      setMarketplaceCategory('All');
    }
    if (authUser) {
      setActiveTab(tab);
      setViewMode('app');
    } else {
      continueAsDemoMember(tab);
    }
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  };

  const handleNavigateAuth = (mode: Extract<AppViewMode, 'signin' | 'signup'>) => {
    setViewMode(mode);
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  };

  return (
    <>
      {viewMode === 'landing' && (
        <LandingPage onEnterApp={handleEnterApp} onNavigateAuth={handleNavigateAuth} />
      )}
      {viewMode === 'signin' && (
        <AuthPage
          mode="signin"
          onSwitchMode={(m) => setViewMode(m)}
          onBackToLanding={() => setViewMode('landing')}
        />
      )}
      {viewMode === 'signup' && (
        <AuthPage
          mode="signup"
          onSwitchMode={(m) => setViewMode(m)}
          onBackToLanding={() => setViewMode('landing')}
        />
      )}
      {viewMode === 'app' && (
        <DashboardApp initialMarketplaceCategory={marketplaceCategory} />
      )}
      <ToastNotification />
    </>
  );
};

export default function App() {
  return (
    <ErrorBoundary>
      <SkillSwapProvider>
        <SkillSwapRoot />
      </SkillSwapProvider>
    </ErrorBoundary>
  );
}
