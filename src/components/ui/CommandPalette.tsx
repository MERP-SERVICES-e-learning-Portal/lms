import React, { useEffect, useMemo, useState } from 'react';
import { Search, BookOpen, MessageSquare, Award, Terminal, ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export interface CommandItem {
  id: string;
  label: string;
  category: 'Course' | 'Navigation' | 'Action';
  path?: string;
  onSelect?: () => void;
}

export interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
  courses?: Array<{ id: string; title: string }>;
  onOpenComms?: () => void;
}

export const CommandPalette: React.FC<CommandPaletteProps> = ({
  open,
  onClose,
  courses = [],
  onOpenComms,
}) => {
  const [query, setQuery] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    if (!open) {
      setQuery('');
      return;
    }
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  const items = useMemo<CommandItem[]>(() => {
    const base: CommandItem[] = [
      { id: 'nav-dashboard', label: 'Go to Student Dashboard', category: 'Navigation', path: '/' },
      { id: 'nav-assessments', label: 'Go to Assessments & Quizzes', category: 'Navigation', path: '/assessments' },
      { id: 'nav-sandbox', label: 'Open Assignment Sandbox', category: 'Navigation', path: '/sandbox' },
      { id: 'nav-certificates', label: 'View Earned Certificates', category: 'Navigation', path: '/certificates' },
    ];
    if (onOpenComms) {
      base.push({
        id: 'act-comms',
        label: 'Open Communications Hub (Q&A / Messages)',
        category: 'Action',
        onSelect: onOpenComms,
      });
    }
    for (const c of courses) {
      base.push({
        id: `course-${c.id}`,
        label: c.title,
        category: 'Course',
        path: `/courses/${c.id}`,
      });
    }
    const q = query.trim().toLowerCase();
    if (!q) return base;
    return base.filter((i) => i.label.toLowerCase().includes(q) || i.category.toLowerCase().includes(q));
  }, [courses, onOpenComms, query]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pt-[14vh] px-4 bg-scrim backdrop-blur-sm animate-fade-in"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-xl bg-surface border border-line rounded-xl shadow-overlay overflow-hidden animate-fade-up">
        <div className="flex items-center gap-3 px-4 py-3 border-b border-line">
          <Search className="w-4 h-4 text-fg-tertiary shrink-0" />
          <input
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search courses, sandboxes, assessments, or actions..."
            className="w-full bg-transparent text-body-lg text-fg placeholder:text-fg-tertiary focus:outline-none"
          />
          <kbd className="px-1.5 py-0.5 text-[11px] font-mono bg-subtle text-fg-tertiary rounded border border-line">
            ESC
          </kbd>
        </div>
        <div className="max-h-80 overflow-y-auto custom-scrollbar p-2">
          {items.length === 0 ? (
            <p className="text-body-md text-fg-tertiary text-center py-8">No matching commands or courses.</p>
          ) : (
            items.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  if (item.onSelect) item.onSelect();
                  else if (item.path) navigate(item.path);
                  onClose();
                }}
                className="w-full flex items-center justify-between gap-3 px-3 py-2.5 rounded-md text-left hover:bg-surface-hover transition-colors group"
              >
                <div className="flex items-center gap-3 min-w-0">
                  {item.category === 'Course' && <BookOpen className="w-4 h-4 text-fg-brand shrink-0" />}
                  {item.category === 'Action' && <MessageSquare className="w-4 h-4 text-fg-info shrink-0" />}
                  {item.category === 'Navigation' && item.id.includes('sandbox') && (
                    <Terminal className="w-4 h-4 text-fg-success shrink-0" />
                  )}
                  {item.category === 'Navigation' && !item.id.includes('sandbox') && (
                    <Award className="w-4 h-4 text-fg-secondary shrink-0" />
                  )}
                  <span className="text-body-md text-fg truncate">{item.label}</span>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <span className="text-caption text-fg-tertiary">{item.category}</span>
                  <ArrowRight className="w-3.5 h-3.5 text-fg-tertiary opacity-0 group-hover:opacity-100 transition-opacity" />
                </div>
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
