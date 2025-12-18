
import React, { useState, useMemo } from 'react';
import { Page, NotebookState } from '../types';
import { Plus, Trash2, Lock, Unlock, Bookmark, Book, FileText, LayoutDashboard, Star, ChevronRight, ChevronDown, Folder, FolderOpen, MoreVertical, Edit2, Search, X } from 'lucide-react';

interface SidebarProps {
  notebook: NotebookState;
  onPageSelect: (id: string) => void;
  onAddPage: (subject: string, chapter: string) => void;
  onDeletePage: (id: string) => void;
  onToggleLock: (id: string) => void;
  onToggleBookmark: (id: string) => void;
  onUpdatePageTitle: (id: string, newTitle: string) => void;
  isOpen: boolean;
}

const Sidebar: React.FC<SidebarProps> = ({ 
  notebook, 
  onPageSelect, 
  onAddPage, 
  onDeletePage, 
  onToggleLock,
  onToggleBookmark,
  onUpdatePageTitle,
  isOpen 
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedSubjects, setExpandedSubjects] = useState<Record<string, boolean>>({});
  const [expandedChapters, setExpandedChapters] = useState<Record<string, boolean>>({});

  // Group and Filter pages by Subject -> Chapter
  const filteredHierarchy = useMemo(() => {
    const tree: Record<string, Record<string, Page[]>> = {};
    const query = searchQuery.toLowerCase();
    
    notebook.pages.forEach(page => {
      const sub = page.subject || 'Uncategorized';
      const chap = page.chapter || 'General';
      const title = page.title || '';

      const matchesQuery = 
        sub.toLowerCase().includes(query) || 
        chap.toLowerCase().includes(query) || 
        title.toLowerCase().includes(query);

      if (matchesQuery || !query) {
        if (!tree[sub]) tree[sub] = {};
        if (!tree[sub][chap]) tree[sub][chap] = [];
        tree[sub][chap].push(page);
      }
    });
    return tree;
  }, [notebook.pages, searchQuery]);

  // Auto-expand everything if searching
  const isSearching = searchQuery.length > 0;

  const toggleSubject = (sub: string) => setExpandedSubjects(p => ({ ...p, [sub]: !p[sub] }));
  const toggleChapter = (key: string) => setExpandedChapters(p => ({ ...p, [key]: !p[key] }));

  if (!isOpen) return null;

  const totalPages = notebook.pages.length;
  const totalTime = Math.round((notebook.totalStudyTime || 0) / 60);

  return (
    <div className="w-72 bg-slate-950 text-slate-300 h-full flex flex-col border-r border-slate-800 shadow-2xl z-30 transition-all duration-300 flex-shrink-0 font-sans">
      
      {/* Identity Header */}
      <div className="p-5 border-b border-slate-800 bg-slate-900/50">
        <h2 className="font-bold text-white flex items-center gap-2 text-lg tracking-tight">
          <div className="w-8 h-8 rounded bg-gradient-to-tr from-blue-600 to-purple-500 flex items-center justify-center text-xs font-serif shadow-lg shadow-blue-900/20">SP</div>
          <span>My Binder</span>
        </h2>
        
        {/* Search Bar */}
        <div className="mt-4 relative">
            <Search className="absolute left-3 top-2.5 text-slate-500" size={14} />
            <input 
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search notes..."
                className="w-full bg-slate-900 border border-slate-800 rounded-lg pl-9 pr-8 py-2 text-xs text-slate-200 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 transition-all"
            />
            {searchQuery && (
                <button onClick={() => setSearchQuery('')} className="absolute right-2 top-2.5 text-slate-500 hover:text-white">
                    <X size={14} />
                </button>
            )}
        </div>

        <div className="flex justify-between mt-4 text-[10px] uppercase tracking-widest text-slate-500 font-bold">
            <div>{totalPages} Pages</div>
            <div>{totalTime} Mins Studied</div>
        </div>
      </div>

      {/* Tree View */}
      <div className="flex-1 overflow-y-auto p-2 space-y-1 scrollbar-thin scrollbar-thumb-slate-800">
        {Object.entries(filteredHierarchy).map(([subject, chapters]) => (
          <div key={subject} className="mb-2">
            {/* Subject Header */}
            <div 
              onClick={() => toggleSubject(subject)}
              className="flex items-center gap-2 p-2 hover:bg-slate-900 rounded cursor-pointer group text-slate-200 font-semibold select-none"
            >
              {(expandedSubjects[subject] || isSearching) ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
              <Book size={14} className="text-blue-500" />
              <span className="flex-1 truncate">{subject}</span>
              <button 
                 onClick={(e) => {
                     e.stopPropagation();
                     const chap = prompt(`New Chapter for ${subject}?`);
                     if(chap) onAddPage(subject, chap);
                 }}
                 className="opacity-0 group-hover:opacity-100 hover:bg-slate-800 p-1 rounded" title="Add Chapter"
              >
                  <Plus size={12} />
              </button>
            </div>

            {/* Chapters */}
            {(expandedSubjects[subject] || isSearching) && (
              <div className="ml-2 pl-2 border-l border-slate-800 space-y-1">
                {Object.entries(chapters).map(([chapter, pages]) => {
                  const chapKey = `${subject}-${chapter}`;
                  return (
                    <div key={chapter}>
                      <div 
                        onClick={() => toggleChapter(chapKey)}
                        className="flex items-center gap-2 p-1.5 hover:bg-slate-900/50 rounded cursor-pointer text-slate-400 text-sm group select-none"
                      >
                         {(expandedChapters[chapKey] || isSearching) ? <FolderOpen size={14} className="text-yellow-600" /> : <Folder size={14} className="text-yellow-600" />}
                         <span className="flex-1 truncate">{chapter}</span>
                         <button 
                             onClick={(e) => {
                                 e.stopPropagation();
                                 onAddPage(subject, chapter);
                             }}
                             className="opacity-0 group-hover:opacity-100 hover:bg-slate-800 p-1 rounded text-slate-300" title="Add Page"
                          >
                              <Plus size={12} />
                          </button>
                      </div>

                      {/* Pages */}
                      {(expandedChapters[chapKey] || isSearching) && (
                        <div className="ml-5 space-y-0.5 mt-1">
                          {pages.map(page => (
                            <div 
                              key={page.id}
                              onClick={() => onPageSelect(page.id)}
                              className={`group flex items-center gap-2 p-1.5 rounded-md cursor-pointer transition-all border-l-2 relative overflow-hidden ${
                                notebook.activePageId === page.id 
                                  ? 'bg-blue-900/30 border-blue-500 text-blue-100' 
                                  : 'border-transparent text-slate-500 hover:text-slate-300 hover:bg-slate-900'
                              }`}
                            >
                              <FileText size={12} className="flex-shrink-0" />
                              <input 
                                value={page.title}
                                onChange={(e) => onUpdatePageTitle(page.id, e.target.value)}
                                onClick={(e) => e.stopPropagation()}
                                className="bg-transparent border-none focus:outline-none text-xs w-full truncate cursor-pointer focus:cursor-text"
                              />
                              {page.isBookmarked && <Star size={10} className="text-yellow-500 fill-current flex-shrink-0" />}
                              
                              {/* Page Actions */}
                              <div className="hidden group-hover:flex items-center absolute right-0 top-0 bottom-0 px-2 bg-slate-900/95 backdrop-blur shadow-xl border-l border-slate-700">
                                  <button onClick={(e) => { e.stopPropagation(); onToggleBookmark(page.id); }} className="p-1 hover:text-yellow-400" title="Bookmark"><Bookmark size={12} /></button>
                                  <button onClick={(e) => { e.stopPropagation(); onToggleLock(page.id); }} className="p-1 hover:text-white" title="Lock">{page.isLocked ? <Lock size={12} /> : <Unlock size={12} />}</button>
                                  <button onClick={(e) => { e.stopPropagation(); onDeletePage(page.id); }} className="p-1 hover:text-red-400" title="Delete"><Trash2 size={12} /></button>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        ))}
        
        {/* Empty State / No Results */}
        {Object.keys(filteredHierarchy).length === 0 && (
            <div className="text-center p-8 text-slate-600">
                <Book size={32} className="mx-auto mb-2 opacity-50" />
                <p className="text-xs">{searchQuery ? 'No matching pages.' : 'No notes yet.'}</p>
                {!searchQuery && (
                  <button onClick={() => onAddPage("General", "Notes")} className="mt-4 text-xs bg-slate-800 px-3 py-1 rounded hover:bg-slate-700 text-white">Create First Note</button>
                )}
            </div>
        )}
      </div>

      {/* Global Add */}
      <div className="p-4 border-t border-slate-800 bg-slate-900">
        <button 
            onClick={() => {
                const sub = prompt("Subject Name?");
                if(sub) {
                    const chap = prompt("Chapter Name?");
                    if(chap) onAddPage(sub, chap);
                }
            }}
            className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-blue-700 to-blue-600 hover:from-blue-600 hover:to-blue-500 text-white py-2.5 rounded shadow-lg font-bold text-sm transition-all"
        >
            <Plus size={16} /> New Subject
        </button>
      </div>
    </div>
  );
};

export default Sidebar;
