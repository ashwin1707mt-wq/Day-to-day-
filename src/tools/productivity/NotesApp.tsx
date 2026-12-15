import { useEffect, useMemo, useState } from 'react';
import { Copy, Download, Pin, Plus, Search, Trash2 } from 'lucide-react';
import { useApp } from '@/src/context/AppContext';
import { t, UI_TEXT } from '@/src/data/translations';
import { downloadText } from '@/src/lib/utils';
import { Button } from '@/src/components/ui/button';
import { Card, CardContent } from '@/src/components/ui/card';
import { Input } from '@/src/components/ui/input';
import { Textarea } from '@/src/components/ui/textarea';

interface NoteItem {
  id: string;
  title: string;
  content: string;
  pinned: boolean;
  updatedAt: string;
}

const STORAGE_KEY = 'eh_notes';

export default function NotesApp() {
  const { lang, copyToClipboard } = useApp();
  const [notes, setNotes] = useState<NoteItem[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) return JSON.parse(saved);
    } catch {
      // ignore
    }
    return [
      {
        id: '1',
        title: lang === 'ta' ? 'முதல் குறிப்பு' : 'Quick Note',
        content:
          lang === 'ta'
            ? 'உங்கள் முக்கிய குறிப்புகள் மற்றும் யோசனைகளை இங்கே சேமிக்கலாம்.'
            : 'Write and organize your study notes, meeting points, or daily reminders here.',
        pinned: true,
        updatedAt: new Date().toLocaleDateString(),
      },
    ];
  });

  const [activeId, setActiveId] = useState<string>(notes[0]?.id || '');
  const [search, setSearch] = useState('');

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(notes));
  }, [notes]);

  const filteredNotes = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = q
      ? notes.filter(
          (n) =>
            n.title.toLowerCase().includes(q) || n.content.toLowerCase().includes(q)
        )
      : notes;
    return [...list].sort((a, b) => Number(b.pinned) - Number(a.pinned));
  }, [notes, search]);

  const activeNote = notes.find((n) => n.id === activeId) || filteredNotes[0] || null;

  const createNote = () => {
    const id = String(Date.now());
    const newNote: NoteItem = {
      id,
      title: lang === 'ta' ? 'புதிய குறிப்பு' : 'Untitled Note',
      content: '',
      pinned: false,
      updatedAt: new Date().toLocaleDateString(),
    };
    setNotes((prev) => [newNote, ...prev]);
    setActiveId(id);
  };

  const updateActive = (field: 'title' | 'content', value: string) => {
    if (!activeNote) return;
    setNotes((prev) =>
      prev.map((n) =>
        n.id === activeNote.id
          ? { ...n, [field]: value, updatedAt: new Date().toLocaleDateString() }
          : n
      )
    );
  };

  const togglePin = (id: string) => {
    setNotes((prev) => prev.map((n) => (n.id === id ? { ...n, pinned: !n.pinned } : n)));
  };

  const deleteNote = (id: string) => {
    setNotes((prev) => {
      const next = prev.filter((n) => n.id !== id);
      if (activeId === id) {
        setActiveId(next[0]?.id || '');
      }
      return next;
    });
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <Card>
        <CardContent className="p-4 space-y-3">
          <div className="flex gap-2">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={lang === 'ta' ? 'குறிப்பு தேடு...' : 'Search notes...'}
                className="pl-9"
              />
            </div>
            <Button type="button" size="icon" onClick={createNote} aria-label="New note">
              <Plus className="h-4 w-4" />
            </Button>
          </div>

          <div className="space-y-1.5 max-h-[420px] overflow-y-auto">
            {filteredNotes.length === 0 ? (
              <p className="py-6 text-center text-xs text-slate-500">
                {lang === 'ta' ? 'குறிப்புகள் இல்லை' : 'No notes found'}
              </p>
            ) : (
              filteredNotes.map((n) => (
                <button
                  key={n.id}
                  type="button"
                  onClick={() => setActiveId(n.id)}
                  className={`w-full rounded-lg border p-3 text-left transition-colors cursor-pointer ${
                    activeNote?.id === n.id
                      ? 'border-blue-500 bg-blue-50/60 dark:border-blue-600 dark:bg-blue-950/30'
                      : 'border-slate-200 hover:bg-slate-50 dark:border-slate-800 dark:hover:bg-slate-900'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-semibold text-slate-900 dark:text-slate-100 truncate">
                      {n.title || (lang === 'ta' ? 'தலைப்பில்லா குறிப்பு' : 'Untitled')}
                    </span>
                    {n.pinned && <Pin className="h-3.5 w-3.5 text-blue-600 shrink-0" />}
                  </div>
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 line-clamp-1">
                    {n.content || (lang === 'ta' ? 'காலியான குறிப்பு' : 'Empty note')}
                  </p>
                </button>
              ))
            )}
          </div>
        </CardContent>
      </Card>

      <Card className="lg:col-span-2">
        <CardContent className="p-5 sm:p-6 space-y-4">
          {activeNote ? (
            <>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <Input
                  value={activeNote.title}
                  onChange={(e) => updateActive('title', e.target.value)}
                  className="text-lg font-semibold flex-1"
                  placeholder={lang === 'ta' ? 'குறிப்பு தலைப்பு' : 'Note title'}
                />
                <div className="flex items-center gap-1.5">
                  <Button
                    type="button"
                    variant="outline"
                    size="icon"
                    onClick={() => togglePin(activeNote.id)}
                    aria-label="Pin note"
                  >
                    <Pin className={`h-4 w-4 ${activeNote.pinned ? 'text-blue-600 fill-blue-600' : ''}`} />
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="icon"
                    onClick={() => deleteNote(activeNote.id)}
                    aria-label="Delete note"
                  >
                    <Trash2 className="h-4 w-4 text-red-500" />
                  </Button>
                </div>
              </div>

              <Textarea
                rows={12}
                value={activeNote.content}
                onChange={(e) => updateActive('content', e.target.value)}
                placeholder={lang === 'ta' ? 'உங்கள் குறிப்பை இங்கே எழுதுங்கள்...' : 'Start writing your note...'}
              />

              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex gap-2">
                  <Button
                    type="button"
                    onClick={() => copyToClipboard(`${activeNote.title}\n\n${activeNote.content}`)}
                  >
                    <Copy className="h-4 w-4" />
                    <span>{t(UI_TEXT.actions.copy, lang)}</span>
                  </Button>
                  <Button
                    type="button"
                    variant="secondary"
                    onClick={() =>
                      downloadText(
                        `${activeNote.title}\n\n${activeNote.content}`,
                        `${activeNote.title.toLowerCase().replace(/\s+/g, '-') || 'note'}.txt`
                      )
                    }
                  >
                    <Download className="h-4 w-4" />
                    <span>{t(UI_TEXT.actions.download, lang)}</span>
                  </Button>
                </div>
                <span className="text-xs text-slate-500 dark:text-slate-400">
                  {lang === 'ta' ? 'புதுப்பிக்கப்பட்டது' : 'Updated'}: {activeNote.updatedAt}
                </span>
              </div>
            </>
          ) : (
            <div className="py-12 text-center space-y-3">
              <p className="text-sm text-slate-500">
                {lang === 'ta' ? 'புதிய குறிப்பை உருவாக்கவும்.' : 'Create a new note to begin writing.'}
              </p>
              <Button type="button" onClick={createNote}>
                <Plus className="h-4 w-4" />
                <span>{lang === 'ta' ? 'புதிய குறிப்பு' : 'New Note'}</span>
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
