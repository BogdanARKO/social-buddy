import { useState, useEffect, lazy, Suspense } from 'react';
import Nav from './components/Nav';
import LanguageSelector from './components/LanguageSelector';
import SeasonalMusicPlayer from './components/SeasonalMusicPlayer';
import AuthModal from './components/AuthModal';
import AccountModal from './components/AccountModal';
import Overview from './pages/Overview';
import { NavSection, AppState } from './types';
import { loadState, saveState, fetchServerState, getFreshState } from './storage';
import { getAuthUser, getAuthDisplayName, fetchCurrentUser, serverLogout } from './auth';
import { I18nProvider } from './components/I18nProvider';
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
  return (
    <div className="card py-16 text-center text-sm font-semibold" style={{ color: 'var(--ink-secondary)' }}>
      ...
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
  const [appState, setAppState] = useState<AppState>(() => loadState(getAuthUser()));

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
        return <About />;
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
          onLogout={handleLogout}
        />

        {showAuthModal && (
          <AuthModal
            onClose={() => setShowAuthModal(false)}
            onSuccess={handleAuthSuccess}
          />
        )}

        {showAccountModal && currentUser && (
          <AccountModal
            displayName={displayName || currentUser.replace(/^(google|facebook|email|apple)_/, '')}
            onClose={() => setShowAccountModal(false)}
            onLogout={handleLogout}
          />
        )}

        {/* Top-right desktop controls: seasonal music + language switcher */}
        <div className="hidden lg:flex items-center gap-2 fixed top-5 right-6 z-40">
          <SeasonalMusicPlayer />
          <LanguageSelector />
        </div>

        {/* Main Content Area */}
        <main className="lg:ml-60 pt-14 lg:pt-0 pb-20 lg:pb-10 min-h-screen relative z-10">
          <div className="w-full max-w-6xl px-4 sm:px-8 py-6 lg:py-8">
            <Suspense fallback={<PageFallback />}>
              <div key={activeSection} className="page-enter">
                {renderSection()}
              </div>
            </Suspense>
          </div>
        </main>
      </div>
    </I18nProvider>
  );
}
