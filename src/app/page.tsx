'use client';

import React from 'react';
import dynamic from 'next/dynamic';
import { useOutlineStore } from '@/store/useOutlineStore';
import OutlinerView from '@/components/outliner/OutlinerView';
import AiPanel from '@/components/ai/AiPanel';

const MindmapView = dynamic(() => import('@/components/mindmap/MindmapView'), {
  ssr: false,
  loading: () => (
    <div className="h-full flex items-center justify-center text-gray-400">
      마인드맵 로딩 중...
    </div>
  ),
});

function Toolbar() {
  const { viewMode, setViewMode, toggleAiPanel, newDocument, isGenerating } = useOutlineStore();

  return (
    <header className="flex items-center justify-between px-4 py-2 border-b border-gray-200 bg-white">
      {/* Left: Logo & title */}
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-lg flex items-center justify-center">
            <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
          </div>
          <span className="font-bold text-gray-900 text-lg">AI Outliner</span>
        </div>
      </div>

      {/* Center: View toggle */}
      <div className="flex items-center bg-gray-100 rounded-lg p-0.5">
        <button
          onClick={() => setViewMode('outliner')}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm font-medium transition-all ${
            viewMode === 'outliner'
              ? 'bg-white text-gray-900 shadow-sm'
              : 'text-gray-500 hover:text-gray-700'
          }`}
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 10h16M4 14h16M4 18h16" />
          </svg>
          아웃라이너
        </button>
        <button
          onClick={() => setViewMode('mindmap')}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm font-medium transition-all ${
            viewMode === 'mindmap'
              ? 'bg-white text-gray-900 shadow-sm'
              : 'text-gray-500 hover:text-gray-700'
          }`}
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
          </svg>
          마인드맵
        </button>
      </div>

      {/* Right: Actions */}
      <div className="flex items-center gap-2">
        <button
          onClick={toggleAiPanel}
          disabled={isGenerating}
          className="flex items-center gap-1.5 px-4 py-2 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-lg hover:from-blue-700 hover:to-indigo-700 transition-all text-sm font-medium shadow-sm disabled:opacity-50"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
          </svg>
          AI 생성
        </button>
        <button
          onClick={newDocument}
          className="flex items-center gap-1.5 px-3 py-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors text-sm"
          title="새 문서"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          새 문서
        </button>
      </div>
    </header>
  );
}

function KeyboardShortcutsHint() {
  const { viewMode } = useOutlineStore();

  if (viewMode !== 'outliner') return null;

  return (
    <div className="fixed bottom-4 left-1/2 -translate-x-1/2 flex items-center gap-4 px-4 py-2 bg-gray-900/80 backdrop-blur text-white text-xs rounded-full shadow-lg">
      <span><kbd className="px-1.5 py-0.5 bg-white/20 rounded">Enter</kbd> 새 항목</span>
      <span><kbd className="px-1.5 py-0.5 bg-white/20 rounded">Tab</kbd> 들여쓰기</span>
      <span><kbd className="px-1.5 py-0.5 bg-white/20 rounded">Shift+Tab</kbd> 내어쓰기</span>
      <span><kbd className="px-1.5 py-0.5 bg-white/20 rounded">Backspace</kbd> 빈 항목 삭제</span>
    </div>
  );
}

export default function Home() {
  const { viewMode } = useOutlineStore();

  return (
    <div className="h-screen flex flex-col bg-white">
      <Toolbar />
      <main className="flex-1 overflow-hidden">
        {viewMode === 'outliner' ? <OutlinerView /> : <MindmapView />}
      </main>
      <KeyboardShortcutsHint />
      <AiPanel />
    </div>
  );
}
