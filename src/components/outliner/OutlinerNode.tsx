'use client';

import React, { useRef, useEffect, KeyboardEvent } from 'react';
import { OutlineNode } from '@/types/outline';
import { useOutlineStore } from '@/store/useOutlineStore';

interface Props {
  node: OutlineNode;
  depth: number;
  isRoot?: boolean;
}

export default function OutlinerNode({ node, depth, isRoot = false }: Props) {
  const {
    selectedNodeId,
    setSelectedNode,
    updateNodeText,
    addChild,
    addSibling,
    deleteNode,
    toggleCollapse,
    indentNode,
    outdentNode,
  } = useOutlineStore();

  const inputRef = useRef<HTMLDivElement>(null);
  const isSelected = selectedNodeId === node.id;
  const hasChildren = node.children.length > 0;

  useEffect(() => {
    if (isSelected && inputRef.current) {
      inputRef.current.focus();
      const selection = window.getSelection();
      const range = document.createRange();
      range.selectNodeContents(inputRef.current);
      range.collapse(false);
      selection?.removeAllRanges();
      selection?.addRange(range);
    }
  }, [isSelected]);

  const handleKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      if (isRoot) {
        addChild(node.id);
      } else {
        addSibling(node.id);
      }
    } else if (e.key === 'Tab' && !e.shiftKey) {
      e.preventDefault();
      if (!isRoot) indentNode(node.id);
    } else if (e.key === 'Tab' && e.shiftKey) {
      e.preventDefault();
      if (!isRoot) outdentNode(node.id);
    } else if (e.key === 'Backspace' && inputRef.current?.textContent === '' && !isRoot) {
      e.preventDefault();
      deleteNode(node.id);
    }
  };

  const handleInput = () => {
    if (inputRef.current) {
      updateNodeText(node.id, inputRef.current.textContent || '');
    }
  };

  return (
    <div className="outliner-node">
      <div
        className={`group flex items-start gap-1 py-0.5 rounded-md transition-colors ${
          isSelected ? 'bg-blue-50' : 'hover:bg-gray-50'
        }`}
        style={{ paddingLeft: `${depth * 24}px` }}
      >
        {/* Collapse toggle */}
        {hasChildren ? (
          <button
            onClick={() => toggleCollapse(node.id)}
            className="mt-1 w-5 h-5 flex items-center justify-center text-gray-400 hover:text-gray-700 flex-shrink-0 rounded hover:bg-gray-200 transition-colors"
          >
            <svg
              className={`w-3 h-3 transition-transform ${node.collapsed ? '' : 'rotate-90'}`}
              fill="currentColor"
              viewBox="0 0 20 20"
            >
              <path d="M6.293 4.293a1 1 0 011.414 0L14 10.586l-6.293 6.293a1 1 0 01-1.414-1.414L11.172 10.5 6.293 5.707a1 1 0 010-1.414z" />
            </svg>
          </button>
        ) : (
          <span className="mt-1 w-5 h-5 flex items-center justify-center flex-shrink-0">
            <span className="w-1.5 h-1.5 bg-gray-300 rounded-full" />
          </span>
        )}

        {/* Text content */}
        <div
          ref={inputRef}
          contentEditable
          suppressContentEditableWarning
          className={`flex-1 outline-none py-0.5 px-1 rounded min-h-[24px] ${
            isRoot ? 'text-lg font-semibold text-gray-900' : 'text-gray-700'
          } ${isSelected ? 'ring-1 ring-blue-200' : ''}`}
          onClick={() => setSelectedNode(node.id)}
          onFocus={() => setSelectedNode(node.id)}
          onKeyDown={handleKeyDown}
          onInput={handleInput}
          data-node-id={node.id}
        >
          {node.text}
        </div>

        {/* Action buttons */}
        <div className="hidden group-hover:flex items-center gap-0.5 flex-shrink-0 mr-1">
          <button
            onClick={() => addChild(node.id)}
            className="p-1 text-gray-400 hover:text-blue-600 rounded hover:bg-blue-50"
            title="하위 항목 추가"
          >
            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
          </button>
          {!isRoot && (
            <button
              onClick={() => deleteNode(node.id)}
              className="p-1 text-gray-400 hover:text-red-600 rounded hover:bg-red-50"
              title="삭제"
            >
              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          )}
        </div>
      </div>

      {/* Children */}
      {!node.collapsed && hasChildren && (
        <div>
          {node.children.map((child) => (
            <OutlinerNode key={child.id} node={child} depth={depth + 1} />
          ))}
        </div>
      )}
    </div>
  );
}
