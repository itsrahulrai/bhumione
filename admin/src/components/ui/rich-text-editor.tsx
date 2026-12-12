'use client';

import React, { useMemo } from 'react';
import dynamic from 'next/dynamic';
import { cn } from '@/lib/utils';

const JoditEditor = dynamic(() => import('jodit-react'), {
  ssr: false,
  loading: () => (
    <div className="h-32 w-full rounded-lg border border-input bg-slate-50 animate-pulse flex items-center justify-center text-xs font-semibold text-slate-500">
      Loading Jodit Editor...
    </div>
  ),
});

interface RichTextEditorProps {
  value: string;
  onChange: (html: string) => void;
  placeholder?: string;
  minHeight?: string;
  className?: string;
}

export function RichTextEditor({
  value,
  onChange,
  placeholder = 'Write formatted content...',
  minHeight = '140px',
  className,
}: RichTextEditorProps) {
  const numericHeight = parseInt(minHeight, 10) || 140;

  const config = useMemo(
    () => ({
      readonly: false,
      placeholder,
      minHeight: numericHeight,
      toolbarAdaptive: false,
      showCharsCounter: false,
      showWordsCounter: false,
      showXPathInStatusbar: false,
      statusbar: false,
      askBeforePasteHTML: false,
      buttons: [
        'bold',
        'italic',
        'underline',
        '|',
        'ul',
        'ol',
        '|',
        'fontsize',
        'brush',
        'align',
        '|',
        'undo',
        'redo',
        'eraser',
        'fullsize',
      ],
      style: {
        font: '13px Inter, system-ui, sans-serif',
        color: '#000000',
      },
    }),
    [placeholder, numericHeight]
  );

  return (
    <div className={cn('rounded-lg overflow-hidden border border-input bg-white', className)}>
      <JoditEditor
        value={value}
        config={config}
        onBlur={(newContent) => onChange(newContent)}
        onChange={(newContent) => onChange(newContent)}
      />
    </div>
  );
}
