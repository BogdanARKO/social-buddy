import { useState, useEffect, useRef, lazy, Suspense } from 'react';
import Nav from './components/Nav';
import LanguageSelector from './components/LanguageSelector';
import AudioControl from './components/AudioControl';
import AuthModal from './components/AuthModal';
import AccountModal from './components/AccountModal';
import PrivacyModal from './components/PrivacyModal';
import Overview from './pages/Overview';
import { NavSection, AppState } from './types';
import { loadState, saveState, fetchServerState, getFreshState } from './storage';
import { getAuthUser, getAuthDisplayName, fetchCurrentUser, serverLogout } from './auth';
import { useI18n } from './i18n';
import { I18nProvider } from './components/I18nProvider';
import { CORE_LOCALES } from './locales/core';
import { animatePageEntrance } from './utils/motion';
import './index.css';

const Progress = lazy(() => import('./pages/Progress'));
const Assistant = lazy(() => import('./pages/Assistant'));
const SelfCheck = lazy(() => import('./pages/SelfCheck'));
const Learn = lazy(() => import('./pages/Learn'));
const Help = lazy(() => import('./pages/Help'));
const EyeCare = lazy(() => import('./pages/EyeCare'));
const About = lazy(() => import('./pages/About'));
const Background3D = lazy(() => import('./components/Background3D'));

const DARK_MODE_KEY = 'social-buddy-dark-mode';

function PageFallback() {
  const { lang } = useI18n();
  return (
    <div className="space-y-4" aria-busy="true" aria-label={CORE_LOCALES[lang].assistant.thinkingAria}>
      <div className="skeleton h-8 w-56" />
      <div className="skeleton h-4 w-80 max-w-full" />
      <div className="grid grid-cols-1 md:grid-cols-12 gap-4 pt-2">
        <div className="card md:col-span-5 h-32 skeleton border-0" />
        <div className="card md:col-span-7 h-32 skeleton border-0" />
      </div>
      <div className="card h-56 skeleton border-0" />
    </div>
  );
}

export default function App() {
  const [activeSection, setActiveSection] = useState<NavSection>(() => {
    try {
      const saved = localStorage.getItem('social-buddy-active-tab');
      if (saved && ['overview', 'progress', 'assistant', 'selfcheck', 'learn', 'help', 'eyecare', 'about'].includes(saved)) {
        return saved as NavSection;
      }
    } catch {
      // ignore
    }
    return 'overview';
  });

  const [darkMode, setDarkMode] = useState<boolean>(() => {
    try {
      return localStorage.getItem(DARK_MODE_KEY) === 'true';
    } catch {
      return false;
    }
  });

  const [currentUser, setCurrentUser] = useState<string | null>(getAuthUser);
  const [displayName, setDisplayName] = useState<string | null>(getAuthDisplayName);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [showAccountModal, setShowAccountModal] = useState(false);
  const [showPrivacyModal, setShowPrivacyModal] = useState(false);
  const [appState, setAppState] = useState<AppState>(() => loadState(getAuthUser()));
  const pageContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    animatePageEntrance(pageContainerRef.current);
  }, [activeSection]);

  useEffect(() => {
    if (!currentUser) return;
    fetchServerState(currentUser).then((serverState) => {
      if (serverState && serverState.entries.length >= appState.entries.length) {
        setAppState(serverState);
        saveState(serverState, currentUser);
      }
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentUser]);

  useEffect(() => {
    let active = true;
    fetchCurrentUser().then((user) => {
      if (!active) return;
      const nextUser = user?.username ?? null;
      const nextDisplay = user?.displayName ?? null;
      setDisplayName(nextDisplay);
      if (nextUser !== currentUser) {
        setCurrentUser(nextUser);
        setAppState(nextUser ? loadState(nextUser) : getFreshState());
      }
    });
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem(DARK_MODE_KEY, String(darkMode));
    } catch {
      // ignore
    }
  }, [darkMode]);

  const handleNavigate = (section: NavSection) => {
    window.scrollTo({ top: 0, behavior: 'instant' });
    setActiveSection(section);
    try {
      localStorage.setItem('social-buddy-active-tab', section);
    } catch {
      // ignore
    }
  };

  const handleSetState = (newState: AppState) => {
    setAppState(newState);
    saveState(newState, currentUser);
  };

  const handleAuthSuccess = (username: string, nextDisplayName?: string) => {
    setCurrentUser(username);
    setDisplayName(nextDisplayName ?? null);
    setAppState(loadState(username));
    setShowAuthModal(false);
  };

  const handleLogout = () => {
    void serverLogout();
    setCurrentUser(null);
    setDisplayName(null);
    setAppState(getFreshState());
  };

  const renderSection = () => {
    switch (activeSection) {
      case 'overview':
        return <Overview state={appState} setState={handleSetState} onNavigate={handleNavigate} />;
      case 'progress':
        return <Progress state={appState} setState={handleSetState} />;
      case 'assistant':
        return <Assistant state={appState} />;
      case 'selfcheck':
        return <SelfCheck state={appState} setState={handleSetState} />;
      case 'learn':
        return <Learn state={appState} setState={handleSetState} />;
      case 'help':
        return <Help state={appState} setState={handleSetState} />;
      case 'eyecare':
        return <EyeCare state={appState} setState={handleSetState} />;
      case 'about':
        return <About onOpenPrivacy={() => setShowPrivacyModal(true)} />;
      default:
        return <Overview state={appState} setState={handleSetState} onNavigate={handleNavigate} />;
    }
  };

  return (
    <I18nProvider>
      <div className="min-h-screen relative">
        <Suspense fallback={null}>
          <Background3D activeSection={activeSection} darkMode={darkMode} />
        </Suspense>

        <Nav
          active={activeSection}
          onNavigate={handleNavigate}
          darkMode={darkMode}
          onToggleDarkMode={() => setDarkMode((d) => !d)}
          currentUser={
            currentUser
              ? displayName || currentUser.replace(/^(google|facebook|email|apple)_/, '')
              : null
          }
          onOpenAuth={() => setShowAuthModal(true)}
          onOpenAccount={() => setShowAccountModal(true)}
          onOpenPrivacy={() => setShowPrivacyModal(true)}
          onLogout={handleLogout}
        />

        {showAuthModal && (
          <AuthModal
            onClose={() => setShowAuthModal(false)}
            onSuccess={handleAuthSuccess}
            onOpenPrivacy={() => {
              setShowAuthModal(false);
              setShowPrivacyModal(true);
            }}
          />
        )}

        {showAccountModal && currentUser && (
          <AccountModal
            displayName={displayName || currentUser.replace(/^(google|facebook|email|apple)_/, '')}
            onClose={() => setShowAccountModal(false)}
            onLogout={handleLogout}
          />
        )}

        {showPrivacyModal && (
          <PrivacyModal onClose={() => setShowPrivacyModal(false)} />
        )}

        {/* Top-right desktop controls: audio & language switcher (flips automatically in RTL) */}
        <div className="hidden lg:flex items-center gap-2 fixed top-5 end-6 z-40">
          <AudioControl />
          <LanguageSelector />
        </div>

        {/* Main Content Area */}
        <main className="lg:ms-60 pt-14 lg:pt-0 pb-20 lg:pb-10 min-h-screen relative z-10">
          <div className="w-full max-w-6xl px-4 sm:px-8 py-6 lg:py-8">
            <Suspense fallback={<PageFallback />}>
              <div ref={pageContainerRef} key={activeSection}>
                {renderSection()}
              </div>
            </Suspense>
          </div>
        </main>
      </div>
    </I18nProvider>
  );
}
