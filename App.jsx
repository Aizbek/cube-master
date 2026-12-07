import React, { Suspense, lazy } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Navbar from './components/Navbar';
import { useCubeStore } from './store/cubeStore';

const PracticePage = lazy(() => import('./pages/PracticePage'));
const PatternsPage = lazy(() => import('./pages/PatternsPage'));
const AlgorithmsPage = lazy(() => import('./pages/AlgorithmsPage'));
const AcademyPage = lazy(() => import('./pages/AcademyPage'));
const TimerPage = lazy(() => import('./pages/TimerPage'));
const PatternLabPage = lazy(() => import('./pages/PatternLabPage'));
const ProfilePage = lazy(() => import('./pages/ProfilePage'));

class AppErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, errorMsg: '' };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, errorMsg: error?.message || 'Nomaʼlum xatolik' };
  }

  handleResetAndReload = () => {
    try {
      localStorage.removeItem('cube-master-storage');
    } catch {}
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-gray-950 text-white flex items-center justify-center p-6">
          <div className="max-w-md w-full p-6 rounded-3xl bg-gray-900 border border-gray-800 text-center space-y-4 shadow-2xl">
            <h2 className="text-xl font-bold text-rose-400">Sahifani yuklashda xatolik yuz berdi</h2>
            <p className="text-xs text-gray-400">
              Brauzer keshida eski maʼlumot qolib ketgan boʻlishi mumkin ({this.state.errorMsg}).
            </p>
            <button
              onClick={this.handleResetAndReload}
              className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-sm font-bold transition-colors"
            >
              Xotirani tozalab qayta yuklash
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

export default function App() {
  const { darkMode } = useCubeStore();

  return (
    <AppErrorBoundary>
      <div className={darkMode ? 'dark' : ''}>
        <BrowserRouter basename={import.meta.env.BASE_URL}>
          <div className={`min-h-screen flex flex-col font-sans transition-colors ${
            darkMode ? 'bg-gray-950 text-white' : 'bg-slate-50 text-gray-900'
          }`}>
            <Navbar />
            <main className="flex-1">
              <Suspense
                fallback={
                  <div className="flex items-center justify-center min-h-[60vh] text-sm text-gray-400">
                    Sahifa yuklanmoqda...
                  </div>
                }
              >
                <Routes>
                  <Route path="/" element={<PracticePage />} />
                  <Route path="/patterns" element={<PatternsPage />} />
                  <Route path="/algorithms" element={<AlgorithmsPage />} />
                  <Route path="/academy" element={<AcademyPage />} />
                  <Route path="/timer" element={<TimerPage />} />
                  <Route path="/pattern-lab" element={<PatternLabPage />} />
                  <Route path="/mosaics" element={<Navigate to="/patterns" replace />} />
                  <Route path="/profile" element={<ProfilePage />} />
                </Routes>
              </Suspense>
            </main>
          </div>
        </BrowserRouter>
      </div>
    </AppErrorBoundary>
  );
}
