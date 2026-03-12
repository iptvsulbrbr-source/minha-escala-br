
import React, { useEffect, useState } from 'react';
import { getUserProfile, saveUserProfile, getAppSettings, clearShiftData, wipeAllData } from './services/storage';
import { UserProfile } from './types';
import { OnboardingScreen } from './components/OnboardingScreen';
import { HomeScreen } from './components/HomeScreen';
import { NotificationManager } from './components/NotificationManager';
import { SplashScreen } from './components/SplashScreen';
import { LicenseModal } from './components/LicenseModal';
import { AdminModal } from './components/AdminModal';
import { useDraggableScroll } from './hooks/useDraggableScroll';

const App: React.FC = () => {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [showSplash, setShowSplash] = useState(true);
  const [showLicenseModal, setShowLicenseModal] = useState(false);
  const [showAdminModal, setShowAdminModal] = useState(false);
  
  // Usado para forçar re-render quando o tema muda
  const [, setThemeTick] = useState(0);

  // Usado para forçar o HomeScreen a recarregar
  const [homeRefreshKey, setHomeRefreshKey] = useState(0);

  // Hook para scroll arrastável (estilo mobile)
  const { ref, events } = useDraggableScroll();

  // Função para aplicar tema
  const applyTheme = () => {
    const settings = getAppSettings();
    const theme = settings.theme;
    
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else if (theme === 'light') {
      document.documentElement.classList.remove('dark');
    } else {
      // Sistema
      if (window.matchMedia('(prefers-color-scheme: dark)').matches) {
        document.documentElement.classList.add('dark');
      } else {
        document.documentElement.classList.remove('dark');
      }
    }
  };

  const loadData = () => {
    const storedUser = getUserProfile();
    if (storedUser) setUser(storedUser);
    else setUser(null); // Reset user if wiped
  };

  useEffect(() => {
    applyTheme();

    const handleSettingsChange = () => {
        applyTheme();
        setThemeTick(prev => prev + 1);
    };

    const handleDataRestored = () => {
        loadData(); // Reload User
        setHomeRefreshKey(prev => prev + 1); // Force HomeScreen reload
    };

    window.addEventListener('storage-settings-changed', handleSettingsChange);
    window.addEventListener('storage-data-restored', handleDataRestored);
    
    const systemThemeListener = (e: MediaQueryListEvent) => {
        const settings = getAppSettings();
        if (settings.theme === 'system') {
            if (e.matches) {
                document.documentElement.classList.add('dark');
            } else {
                document.documentElement.classList.remove('dark');
            }
        }
    };
    
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    mediaQuery.addEventListener('change', systemThemeListener);

    // Carregar dados em background enquanto a splash roda
    loadData();
    
    return () => {
        window.removeEventListener('storage-settings-changed', handleSettingsChange);
        window.removeEventListener('storage-data-restored', handleDataRestored);
        mediaQuery.removeEventListener('change', systemThemeListener);
    };
  }, []);

  const handleOnboardingComplete = (profile: UserProfile) => {
    saveUserProfile(profile);
    setUser(profile);
  };

  const handleResetShift = () => {
    clearShiftData();
    setHomeRefreshKey(prev => prev + 1);
  };

  const handleFullReset = () => {
    wipeAllData();
    setUser(null);
  };

  // 1. Exibir Splash Screen primeiro (ocupa a tela toda)
  if (showSplash) {
    return <SplashScreen onComplete={() => setShowSplash(false)} />;
  }

  // 2. Conteúdo Principal do App com Animação de Entrada
  return (
    <div 
        className="bg-slate-900 text-white h-screen font-sans transition-colors duration-300 overflow-y-auto hide-scrollbar"
        ref={ref}
        {...events}
    >
      <NotificationManager />
      
      {/* Modals Global */}
      <LicenseModal 
        isOpen={showLicenseModal} 
        onClose={() => setShowLicenseModal(false)}
        onSuccess={() => setShowLicenseModal(false)} 
      />

      <AdminModal
        isOpen={showAdminModal}
        onClose={() => setShowAdminModal(false)}
      />

      {/* 
          A chave (key) força o React a recriar o container quando o estado 'user' muda.
          Isso re-dispara a animação CSS 'animate-in fade-in'.
      */}
      <div 
        key={user ? 'home-view' : 'onboarding-view'}
        className="min-h-screen animate-in fade-in duration-1000 fill-mode-forwards"
      >
          {!user ? (
            <OnboardingScreen onComplete={handleOnboardingComplete} />
          ) : (
            <HomeScreen 
              key={homeRefreshKey} 
              user={user} 
              onResetShift={handleResetShift}
              onFullReset={handleFullReset}
              onOpenLicense={() => setShowLicenseModal(true)}
              onOpenAdmin={() => setShowAdminModal(true)}
            />
          )}
      </div>
    </div>
  );
};

export default App;
