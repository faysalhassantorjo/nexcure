import React, { useRef, useState } from 'react';
import {
  Bold,
  Italic,
  Heading2,
  Heading3,
  List,
  ListOrdered,
  Quote,
  Code,
  Link2,
} from 'lucide-react';
import { MarkdownContent } from './MarkdownContent';

interface MarkdownEditorProps {
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
  minRows?: number;
}

type EditorMode = 'write' | 'split' | 'preview';

export function MarkdownEditor({
  value,
  onChange,
  disabled = false,
  minRows = 14,
}: MarkdownEditorProps) {
  const [mode, setMode] = useState<EditorMode>('split');
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  const applyFormat = (before: string, after = '', placeholder = 'text') => {
    const el = textareaRef.current;
    if (!el || disabled) return;

    const start = el.selectionStart;
    const end = el.selectionEnd;
    const selected = value.slice(start, end) || placeholder;
    const next = value.slice(0, start) + before + selected + after + value.slice(end);
    onChange(next);

    window.requestAnimationFrame(() => {
      el.focus();
      const cursorStart = start + before.length;
      const cursorEnd = cursorStart + selected.length;
      el.setSelectionRange(cursorStart, cursorEnd);
    });
  };

  const applyLinePrefix = (prefix: string, placeholder: string) => {
    const el = textareaRef.current;
    if (!el || disabled) return;

    const start = el.selectionStart;
    const lineStart = value.lastIndexOf('\n', start - 1) + 1;
    const needsNewline = start > 0 && value[start - 1] !== '\n' && start !== lineStart;
    const insert = (needsNewline ? '\n' : '') + prefix + (value.slice(start, el.selectionEnd) || placeholder);
    const next = value.slice(0, start) + insert + value.slice(el.selectionEnd);
    onChange(next);

    window.requestAnimationFrame(() => {
      el.focus();
      const pos = start + insert.length;
      el.setSelectionRange(pos, pos);
    });
  };

  const toolbarActions = [
    {
      label: 'Heading 2',
      icon: Heading2,
      onClick: () => applyLinePrefix('## ', 'Section Heading'),
    },
    {
      label: 'Heading 3',
      icon: Heading3,
      onClick: () => applyLinePrefix('### ', 'Subsection'),
    },
    {
      label: 'Bold',
      icon: Bold,
      onClick: () => applyFormat('**', '**', 'bold text'),
    },
    {
      label: 'Italic',
      icon: Italic,
      onClick: () => applyFormat('*', '*', 'italic text'),
    },
    {
      label: 'Bullet List',
      icon: List,
      onClick: () => applyLinePrefix('- ', 'List item'),
    },
    {
      label: 'Numbered List',
      icon: ListOrdered,
      onClick: () => applyLinePrefix('1. ', 'Ordered item'),
    },
    {
      label: 'Quote',
      icon: Quote,
      onClick: () => applyLinePrefix('> ', 'Key scientific note'),
    },
    {
      label: 'Inline Code',
      icon: Code,
      onClick: () => applyFormat('`', '`', 'metric_id'),
    },
    {
      label: 'Insert Link',
      icon: Link2,
      onClick: () => applyFormat('[', '](https://nexcure-lab.org)', 'link title'),
    },
  ];

  return (
    <div className="border border-[#E3E7E3] rounded-[10px] overflow-hidden bg-white">
      {/* Toolbar */}
      <div className="px-3 py-2 bg-[#F6F7F5] border-b border-[#E3E7E3] flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1">
          {toolbarActions.map((action) => {
            const Icon = action.icon;
            return (
              <button
                key={action.label}
                type="button"
                disabled={disabled || mode === 'preview'}
                onClick={action.onClick}
                title={action.label}
                aria-label={action.label}
                className="p-1.5 rounded-[6px] text-[#28312D] hover:bg-white hover:border-[#E3E7E3] border border-transparent disabled:opacity-40 disabled:pointer-events-none transition-colors"
              >
                <Icon className="w-4 h-4" />
              </button>
            );
          })}
        </div>

        <div className="inline-flex items-center p-0.5 bg-[#E9EEEA] border border-[#D4DDD6] rounded-[7px]">
          {(['write', 'split', 'preview'] as EditorMode[]).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setMode(m)}
              className={`px-2.5 py-1 text-[11px] font-medium rounded-[5px] capitalize transition-colors ${
                mode === m
                  ? 'bg-white text-[#24352F] shadow-xs'
                  : 'text-[#69736D] hover:text-[#28312D]'
              }`}
            >
              {m}
            </button>
          ))}
        </div>
      </div>

      {/* Editor / Preview Area */}
      <div
        className={`grid ${
          mode === 'split' ? 'grid-cols-1 lg:grid-cols-2 divide-y lg:divide-y-0 lg:divide-x divide-[#E3E7E3]' : 'grid-cols-1'
        }`}
      >
        {mode !== 'preview' && (
          <div className="bg-white">
            <textarea
              ref={textareaRef}
              value={value}
              disabled={disabled}
              rows={minRows}
              onChange={(e) => onChange(e.target.value)}
              aria-label="Project details markdown editor"
              placeholder="Write project details using Markdown (## Headings, - Lists, **bold**, [links](https://...))..."
              className="w-full h-full min-h-[320px] p-4 font-mono text-[13px] leading-relaxed text-[#28312D] bg-white focus:outline-none resize-y disabled:bg-[#F6F7F5]"
            />
          </div>
        )}

        {mode !== 'write' && (
          <div className="p-5 bg-[#FAFBF9] min-h-[320px] max-h-[540px] overflow-y-auto">
            {value.trim() ? (
              <MarkdownContent content={value} />
            ) : (
              <p className="text-xs text-[#8A928D] italic">
                Formatted project details preview will appear here.
              </p>
            )}
          </div>
        )}
      </div>

      <div className="px-3.5 py-2 bg-[#F6F7F5] border-t border-[#E3E7E3] flex items-center justify-between text-[11px] text-[#69736D]">
        <span>Markdown supported: ## Headings, **bold**, *italic*, - lists, &gt; quote, [link](url)</span>
        <span className="font-mono tabular-nums">{value.length} chars</span>
      </div>
    </div>
  );
}
