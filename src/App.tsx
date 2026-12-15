import React, { useEffect, useReducer, useState } from 'react';
import { Download } from 'lucide-react';
import { INITIAL_CALCULATOR_STATE, reduceCalculatorState } from './calculator/state';
import { ANDROID_PROJECT_FILES } from './data/androidProject';
import { createZipBlob } from './utils/zipExport';
import {
  PhoneCalculatorPreview,
  PreviewThemeMode,
} from './components/PhoneCalculatorPreview';
import { ProjectExplorerPanel } from './components/ProjectExplorerPanel';
import { UnitTestRunnerPanel } from './components/UnitTestRunnerPanel';
import { BuildGuidePanel } from './components/BuildGuidePanel';

type WorkspaceTab = 'files' | 'tests' | 'guide';

export default function App() {
  const [calcState, dispatch] = useReducer(
    reduceCalculatorState,
    INITIAL_CALCULATOR_STATE
  );
  const [activeTab, setActiveTab] = useState<WorkspaceTab>('files');
  const [themeMode, setThemeMode] = useState<PreviewThemeMode>('system');
  const [systemPrefersDark, setSystemPrefersDark] = useState<boolean>(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false;
    return window.matchMedia('(prefers-color-scheme: dark)').matches;
  });
  const [isRotated, setIsRotated] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const listener = (e: MediaQueryListEvent) => setSystemPrefersDark(e.matches);
    mq.addEventListener('change', listener);
    return () => mq.removeEventListener('change', listener);
  }, []);

  const resolvedDark =
    themeMode === 'system' ? systemPrefersDark : themeMode === 'dark';

  useEffect(() => {
    document.documentElement.classList.toggle('dark', resolvedDark);
  }, [resolvedDark]);

  const handleDownloadProject = () => {
    const blob = createZipBlob(
      ANDROID_PROJECT_FILES.map((file) => ({
        path: `ComposeCalculator/${file.path}`,
        content: file.content,
      }))
    );
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'ComposeCalculator-Android.zip';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const scrollToPreview = () => {
    document.getElementById('live-preview')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#0B0F17] text-slate-900 dark:text-slate-100 transition-colors">
      {/* Top Bar (Strict 3-Zone Contract) */}
      <header className="border-b border-slate-200 dark:border-slate-800 bg-white/90 dark:bg-slate-950/80 backdrop-blur-md sticky top-0 z-30">
        <div className="max-w-[1440px] mx-auto px-6 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single-element Brand Wordmark */}
          <a
            href="#top"
            className="text-lg font-bold tracking-tight text-slate-900 dark:text-slate-100 whitespace-nowrap shrink-0"
          >
            ComposeCalc
          </a>

          {/* Zone 2: Concise single-line nav links */}
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600 dark:text-slate-400"
          >
            <button
              type="button"
              onClick={scrollToPreview}
              className="hover:text-slate-900 dark:hover:text-slate-100 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Live Preview
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('files')}
              className={`hover:text-slate-900 dark:hover:text-slate-100 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === 'files'
                  ? 'text-slate-900 dark:text-slate-100 underline'
                  : ''
              }`}
            >
              Project Files
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('tests')}
              className={`hover:text-slate-900 dark:hover:text-slate-100 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === 'tests'
                  ? 'text-slate-900 dark:text-slate-100 underline'
                  : ''
              }`}
            >
              Unit Tests
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('guide')}
              className={`hover:text-slate-900 dark:hover:text-slate-100 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === 'guide'
                  ? 'text-slate-900 dark:text-slate-100 underline'
                  : ''
              }`}
            >
              Build Guide
            </button>
          </nav>

          {/* Zone 3: Single Primary Action */}
          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={handleDownloadProject}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Download Project</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main id="top" className="max-w-[1440px] mx-auto px-4 sm:px-6 py-8">
        {/* Clean Editorial Intro */}
        <div className="mb-8 flex flex-col gap-2">
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-100 text-balance">
            Android Kotlin & Jetpack Compose Calculator
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Material 3 · minSdk 24 · MVVM with ViewModel & StateFlow · BigDecimal ExpressionEvaluator · JUnit 4 Tests
          </p>
        </div>

        {/* Two-Column Studio Workspace */}
        <div className="grid grid-cols-1 lg:grid-cols-[400px_minmax(0,1fr)] gap-8 items-start">
          {/* Left Column: Live Material 3 Device Simulator */}
          <div id="live-preview">
            <PhoneCalculatorPreview
              uiState={calcState}
              dispatch={dispatch}
              themeMode={themeMode}
              resolvedDark={resolvedDark}
              onThemeModeChange={setThemeMode}
              isRotated={isRotated}
              onToggleRotate={() => setIsRotated((prev) => !prev)}
            />
          </div>

          {/* Right Column: Android Studio Project Explorer, Tests & Build Guide */}
          <section aria-label="Android Project Workspace" className="min-w-0 flex flex-col gap-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div
                role="tablist"
                aria-label="Workspace views"
                className="inline-flex items-center rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-100/80 dark:bg-slate-900 p-1"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === 'files'}
                  onClick={() => setActiveTab('files')}
                  className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    activeTab === 'files'
                      ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                  }`}
                >
                  Project Files ({ANDROID_PROJECT_FILES.length})
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === 'tests'}
                  onClick={() => setActiveTab('tests')}
                  className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    activeTab === 'tests'
                      ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                  }`}
                >
                  Unit Tests (9)
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === 'guide'}
                  onClick={() => setActiveTab('guide')}
                  className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    activeTab === 'guide'
                      ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                  }`}
                >
                  Android Studio Guide
                </button>
              </div>
            </div>

            {activeTab === 'files' && <ProjectExplorerPanel />}
            {activeTab === 'tests' && <UnitTestRunnerPanel />}
            {activeTab === 'guide' && (
              <BuildGuidePanel onDownloadProject={handleDownloadProject} />
            )}
          </section>
        </div>
      </main>
    </div>
  );
}
