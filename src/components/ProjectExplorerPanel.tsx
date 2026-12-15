import React, { useState } from 'react';
import { Check, Copy, FileCode2, FolderOpen } from 'lucide-react';
import {
  ANDROID_PROJECT_FILES,
  AndroidProjectFile,
  ProjectCategory,
} from '../data/androidProject';

const CATEGORIES: ProjectCategory[] = [
  'Domain & ViewModel',
  'Compose UI & Theme',
  'Unit Tests',
  'Gradle & Manifest',
  'Resources',
];

export const ProjectExplorerPanel: React.FC = () => {
  const [selectedId, setSelectedId] = useState<string>(ANDROID_PROJECT_FILES[0].id);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const selectedFile: AndroidProjectFile =
    ANDROID_PROJECT_FILES.find((f) => f.id === selectedId) ?? ANDROID_PROJECT_FILES[0];

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(selectedFile.content);
      setCopiedId(selectedFile.id);
      window.setTimeout(() => setCopiedId(null), 1800);
    } catch {
      // Clipboard may be unavailable in restricted frames
    }
  };

  const lines = selectedFile.content.replace(/\n$/, '').split('\n');

  return (
    <div className="grid grid-cols-1 xl:grid-cols-[260px_minmax(0,1fr)] rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
      {/* File Tree Sidebar */}
      <aside
        aria-label="Android project file tree"
        className="border-b xl:border-b-0 xl:border-r border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/40 p-3 max-h-[300px] xl:max-h-[680px] overflow-y-auto"
      >
        <div className="flex items-center gap-2 px-2 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300">
          <FolderOpen className="w-4 h-4 text-indigo-600 dark:text-indigo-400" aria-hidden="true" />
          <span>android/</span>
        </div>

        <div className="mt-2 space-y-4">
          {CATEGORIES.map((category) => {
            const files = ANDROID_PROJECT_FILES.filter((f) => f.category === category);
            return (
              <div key={category}>
                <div className="px-2 pb-1 text-[11px] font-medium text-slate-500 dark:text-slate-400">
                  {category}
                </div>
                <div className="space-y-0.5">
                  {files.map((file) => {
                    const isActive = file.id === selectedFile.id;
                    return (
                      <button
                        key={file.id}
                        type="button"
                        onClick={() => setSelectedId(file.id)}
                        className={`w-full flex items-center gap-2 px-2.5 py-2 rounded-lg text-left text-xs transition-colors cursor-pointer ${
                          isActive
                            ? 'bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 font-semibold'
                            : 'text-slate-700 dark:text-slate-300 hover:bg-slate-200/60 dark:hover:bg-slate-800/60'
                        }`}
                      >
                        <FileCode2
                          className={`w-3.5 h-3.5 shrink-0 ${
                            isActive
                              ? 'text-indigo-600 dark:text-indigo-400'
                              : 'text-slate-400 dark:text-slate-500'
                          }`}
                          aria-hidden="true"
                        />
                        <span className="truncate">{file.name}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </aside>

      {/* Source Code Viewer */}
      <div className="flex flex-col min-w-0">
        <div className="flex flex-wrap md:flex-nowrap items-center justify-between gap-4 px-4 py-3 border-b border-slate-200 dark:border-slate-800">
          <div className="min-w-0">
            <div className="font-mono text-xs font-medium text-slate-900 dark:text-slate-100 truncate">
              {selectedFile.path}
            </div>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              {selectedFile.summary}
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums whitespace-nowrap">
              {lines.length} lines
            </span>
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {copiedId === selectedFile.id ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                  <span>Copied</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Copy File</span>
                </>
              )}
            </button>
          </div>
        </div>

        <div className="overflow-auto max-h-[600px] bg-slate-950 text-slate-100 p-4 pr-6 font-mono text-[12.5px] leading-relaxed">
          <table className="w-full border-collapse">
            <tbody>
              {lines.map((line, idx) => (
                <tr key={idx} className="hover:bg-white/5">
                  <td className="select-none pr-4 text-right text-slate-600 w-10 align-top tabular-nums">
                    {idx + 1}
                  </td>
                  <td className="whitespace-pre pr-6 text-slate-200">{line || ' '}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
