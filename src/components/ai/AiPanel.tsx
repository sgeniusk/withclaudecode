'use client';

import React, { useState } from 'react';
import { useOutlineStore } from '@/store/useOutlineStore';
import { OutlineNode } from '@/types/outline';

type AiMode = 'syllabus' | 'book' | 'writing' | 'brainstorm';

const MODE_CONFIG: Record<AiMode, { label: string; icon: string; placeholder: string; description: string }> = {
  syllabus: {
    label: '강의계획서',
    icon: '🎓',
    placeholder: '예: 데이터 사이언스 입문, 16주 과정',
    description: '강의 주제를 입력하면 수업 아웃라인을 생성합니다',
  },
  book: {
    label: '책 목차',
    icon: '📖',
    placeholder: '예: 습관의 힘 - 일상을 바꾸는 작은 변화',
    description: '책 제목을 입력하면 예상 목차를 생성합니다',
  },
  writing: {
    label: '글쓰기',
    icon: '✍️',
    placeholder: '예: 인공지능이 교육에 미치는 영향',
    description: '글의 주제를 입력하면 체계적인 목차를 생성합니다',
  },
  brainstorm: {
    label: '브레인스토밍',
    icon: '💡',
    placeholder: '예: 친환경 스타트업 사업 아이디어',
    description: '주제를 입력하면 아이디어를 구조화합니다',
  },
};

export default function AiPanel() {
  const { isAiPanelOpen, toggleAiPanel, replaceTree, isGenerating, setIsGenerating } =
    useOutlineStore();
  const [mode, setMode] = useState<AiMode>('writing');
  const [input, setInput] = useState('');
  const [error, setError] = useState('');

  const handleGenerate = async () => {
    if (!input.trim()) {
      setError('내용을 입력해주세요.');
      return;
    }

    setError('');
    setIsGenerating(true);

    try {
      const res = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: input.trim(), mode }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || '생성에 실패했습니다.');
        return;
      }

      replaceTree(data.outline as OutlineNode);
      setInput('');
      toggleAiPanel();
    } catch {
      setError('네트워크 오류가 발생했습니다.');
    } finally {
      setIsGenerating(false);
    }
  };

  if (!isAiPanelOpen) return null;

  const config = MODE_CONFIG[mode];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
      <div className="w-full max-w-lg mx-4 bg-white rounded-2xl shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 bg-gradient-to-r from-blue-600 to-indigo-600">
          <h2 className="text-lg font-bold text-white">AI 아웃라인 생성</h2>
          <button
            onClick={toggleAiPanel}
            className="text-white/80 hover:text-white transition-colors"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        </div>

        <div className="p-6 space-y-5">
          {/* Mode Selection */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">생성 유형</label>
            <div className="grid grid-cols-4 gap-2">
              {(Object.entries(MODE_CONFIG) as [AiMode, typeof config][]).map(([key, cfg]) => (
                <button
                  key={key}
                  onClick={() => setMode(key)}
                  className={`flex flex-col items-center gap-1 p-3 rounded-xl border-2 transition-all ${
                    mode === key
                      ? 'border-blue-500 bg-blue-50 text-blue-700'
                      : 'border-gray-200 hover:border-gray-300 text-gray-600'
                  }`}
                >
                  <span className="text-xl">{cfg.icon}</span>
                  <span className="text-xs font-medium">{cfg.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Description */}
          <p className="text-sm text-gray-500">{config.description}</p>

          {/* Input */}
          <div>
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={config.placeholder}
              rows={4}
              className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none text-gray-900 placeholder:text-gray-400"
              onKeyDown={(e) => {
                if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
                  handleGenerate();
                }
              }}
            />
          </div>

          {/* Error */}
          {error && (
            <div className="text-sm text-red-600 bg-red-50 px-4 py-2 rounded-lg">{error}</div>
          )}

          {/* Actions */}
          <div className="flex gap-3">
            <button
              onClick={toggleAiPanel}
              className="flex-1 px-4 py-2.5 border border-gray-300 text-gray-700 rounded-xl hover:bg-gray-50 transition-colors font-medium"
            >
              취소
            </button>
            <button
              onClick={handleGenerate}
              disabled={isGenerating || !input.trim()}
              className="flex-1 px-4 py-2.5 bg-blue-600 text-white rounded-xl hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors font-medium flex items-center justify-center gap-2"
            >
              {isGenerating ? (
                <>
                  <svg
                    className="animate-spin w-4 h-4"
                    fill="none"
                    viewBox="0 0 24 24"
                  >
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                    />
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                    />
                  </svg>
                  생성 중...
                </>
              ) : (
                <>생성하기 ⌘↵</>
              )}
            </button>
          </div>

          <p className="text-xs text-gray-400 text-center">
            OpenAI API 키가 없으면 데모 데이터로 생성됩니다
          </p>
        </div>
      </div>
    </div>
  );
}
