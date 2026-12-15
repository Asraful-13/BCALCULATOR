import React from 'react';
import { Download } from 'lucide-react';

interface BuildGuidePanelProps {
  onDownloadProject: () => void;
}

export const BuildGuidePanel: React.FC<BuildGuidePanelProps> = ({
  onDownloadProject,
}) => {
  return (
    <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-8">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
            Build & Run in Android Studio
          </h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Standard Gradle KTS project configured for minSdk 24, targetSdk 35, Kotlin 2.1, and Jetpack Compose Material 3.
          </p>
        </div>

        <button
          type="button"
          onClick={onDownloadProject}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-slate-900 dark:bg-indigo-600 text-white text-xs font-medium hover:bg-slate-800 dark:hover:bg-indigo-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Download className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Download ZIP</span>
        </button>
      </div>

      <ol className="space-y-5 text-sm text-slate-700 dark:text-slate-300">
        <li>
          <h3 className="font-semibold text-slate-900 dark:text-slate-100">
            01. Open the Android Project
          </h3>
          <p className="mt-1 text-slate-600 dark:text-slate-400">
            Unzip the downloaded bundle (or open the <code className="font-mono text-xs px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800">android/</code> directory directly) via{' '}
            <strong className="text-slate-900 dark:text-slate-200">File → Open</strong> in Android Studio Ladybug or newer.
          </p>
        </li>

        <li>
          <h3 className="font-semibold text-slate-900 dark:text-slate-100">
            02. Sync Gradle & JDK 17
          </h3>
          <p className="mt-1 text-slate-600 dark:text-slate-400">
            Allow Android Studio to download the Compose BOM, Material 3, and Lifecycle ViewModel dependencies defined in{' '}
            <code className="font-mono text-xs px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800">gradle/libs.versions.toml</code>. Ensure Gradle JDK is set to Java 17 or newer.
          </p>
        </li>

        <li>
          <h3 className="font-semibold text-slate-900 dark:text-slate-100">
            03. Run JVM Unit Tests
          </h3>
          <p className="mt-1 text-slate-600 dark:text-slate-400">
            Right-click <code className="font-mono text-xs px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800">app/src/test/java</code> and select <strong className="text-slate-900 dark:text-slate-200">Run Tests</strong>, or execute in the terminal:
          </p>
          <pre className="mt-2 rounded-xl bg-slate-950 text-slate-100 px-4 py-3 font-mono text-xs overflow-x-auto">
            ./gradlew test
          </pre>
        </li>

        <li>
          <h3 className="font-semibold text-slate-900 dark:text-slate-100">
            04. Launch on Emulator or Device
          </h3>
          <p className="mt-1 text-slate-600 dark:text-slate-400">
            Choose any Android emulator or physical device running Android 7.0 (API 24) or higher and press <strong className="text-slate-900 dark:text-slate-200">Run</strong> (<code className="font-mono text-xs px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800">Shift + F10</code>). Rotate the device to verify <code className="font-mono text-xs px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800">CalculatorViewModel</code> preserves the active expression and result.
          </p>
        </li>
      </ol>

      <div className="pt-6 border-t border-slate-200 dark:border-slate-800 grid grid-cols-1 md:grid-cols-3 gap-6 text-xs">
        <div>
          <h4 className="font-semibold text-slate-900 dark:text-slate-100">
            Pure-Kotlin Evaluator
          </h4>
          <p className="mt-1 text-slate-600 dark:text-slate-400 leading-relaxed">
            Uses <code className="font-mono">BigDecimal</code> with <code className="font-mono">MathContext(16, HALF_UP)</code> and a two-stack shunting-yard parser with zero Android framework imports.
          </p>
        </div>
        <div>
          <h4 className="font-semibold text-slate-900 dark:text-slate-100">
            MVVM State Persistence
          </h4>
          <p className="mt-1 text-slate-600 dark:text-slate-400 leading-relaxed">
            <code className="font-mono">CalculatorViewModel</code> exposes an immutable <code className="font-mono">StateFlow&lt;CalculatorUiState&gt;</code> that survives configuration changes and screen rotation.
          </p>
        </div>
        <div>
          <h4 className="font-semibold text-slate-900 dark:text-slate-100">
            Material 3 Adaptive Theme
          </h4>
          <p className="mt-1 text-slate-600 dark:text-slate-400 leading-relaxed">
            Follows <code className="font-mono">isSystemInDarkTheme()</code> automatically, enabling Dynamic Color on Android 12+ and tonal palettes on API 24–30.
          </p>
        </div>
      </div>
    </div>
  );
};
