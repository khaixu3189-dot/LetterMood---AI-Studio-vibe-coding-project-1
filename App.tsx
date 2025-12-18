
import React, { useState, useEffect, useRef, useMemo } from 'react';
import { ViewState, Project, HandwritingProfile, TemplateType } from './types';
import { db } from './db';
import { aiService } from './geminiService';
import CanvasCompositor from './components/CanvasCompositor';
import { OnboardingFlow } from './components/OnboardingFlow';
import { PaperStudio } from './components/PaperStudio';
import { ExportView } from './components/ExportView';

const Icons = {
  Plus: () => <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14"/><path d="M12 5v14"/></svg>,
  Book: () => <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1-2.5-2.5Z"/><path d="M8 7h6"/><path d="M8 11h8"/></svg>,
  User: () => <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>,
  Sparkles: () => <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z"/><path d="M5 3v4"/><path d="M19 17v4"/><path d="M3 5h4"/><path d="M17 19h4"/></svg>,
  Trash: () => <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/><line x1="10" x2="10" y1="11" y2="17"/><line x1="14" x2="14" y1="11" y2="17"/></svg>,
  Mic: () => <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" x2="12" y1="19" y2="22"/></svg>,
  ChevronLeft: () => <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m15 18-6-6 6-6"/></svg>,
  Settings: () => <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.1a2 2 0 0 1-1-1.72v-.51a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/><circle cx="12" cy="12" r="3"/></svg>,
  Search: () => <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>,
  Export: () => <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m5 12 7-7 7 7"/><path d="M12 19V5"/></svg>,
};

const App: React.FC = () => {
  const [view, setView] = useState<ViewState>('gallery');
  const [profiles, setProfiles] = useState<HandwritingProfile[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [currentProject, setCurrentProject] = useState<Project | null>(null);
  const [activeProfile, setActiveProfile] = useState<HandwritingProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [isRecording, setIsRecording] = useState(false);
  const [isStudioOpen, setIsStudioOpen] = useState(false);
  const [isExportOpen, setIsExportOpen] = useState(false);
  const recognitionRef = useRef<any>(null);

  // Gallery Filter State
  const [searchQuery, setSearchQuery] = useState('');
  const [filterTemplate, setFilterTemplate] = useState<string>('all');

  useEffect(() => {
    const initApp = async () => {
      await db.init();
      const loadedProfiles = await db.getAllProfiles();
      const loadedProjects = await db.getAllProjects();
      setProfiles(loadedProfiles);
      setProjects(loadedProjects);
      
      if (loadedProfiles.length === 0) {
        setView('onboarding');
      }
      setLoading(false);
    };
    initApp();
  }, []);

  const handleProfileCreated = async (profile: HandwritingProfile) => {
    await db.saveProfile(profile);
    const updated = await db.getAllProfiles();
    setProfiles(updated);
    setView('profiles');
  };

  const startNewProject = () => {
    const defaultProfile = profiles.find(p => p.isDefault) || profiles[0];
    const newProject: Project = {
      id: crypto.randomUUID(),
      version: 1,
      title: 'Untilted Masterpiece',
      content: '',
      profileId: defaultProfile?.id || '',
      templateType: TemplateType.LETTER,
      backgroundUrl: 'https://picsum.photos/seed/letter/600/800',
      stickers: [],
      createdAt: Date.now(),
      updatedAt: Date.now()
    };
    setCurrentProject(newProject);
    setView('create');
  };

  const handleSaveProject = async (asNewVersion: boolean = false) => {
    if (!currentProject) return;
    
    let projectToSave = { ...currentProject, updatedAt: Date.now() };
    
    if (asNewVersion) {
      projectToSave = {
        ...projectToSave,
        parentId: currentProject.parentId || currentProject.id,
        id: crypto.randomUUID(),
        version: currentProject.version + 1,
        createdAt: Date.now()
      };
    }

    await db.saveProject(projectToSave);
    const updated = await db.getAllProjects();
    setProjects(updated);
    setCurrentProject(projectToSave);
    setView('gallery');
  };

  const filteredProjects = useMemo(() => {
    return projects.filter(p => {
      const matchesSearch = p.title.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesTemplate = filterTemplate === 'all' || p.templateType === filterTemplate;
      // Show only the latest versions in main gallery unless user drills down (impl for MVP)
      return matchesSearch && matchesTemplate;
    }).sort((a, b) => b.updatedAt - a.updatedAt);
  }, [projects, searchQuery, filterTemplate]);

  const startSpeechToText = () => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert("Browser doesn't support speech recognition.");
      return;
    }

    if (isRecording) {
      recognitionRef.current?.stop();
      setIsRecording(false);
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = 'zh-CN';

    recognition.onresult = (event: any) => {
      let finalTranscript = '';
      for (let i = event.resultIndex; i < event.results.length; ++i) {
        if (event.results[i].isFinal) finalTranscript += event.results[i][0].transcript;
      }
      if (currentProject && finalTranscript) {
        setCurrentProject({ ...currentProject, content: currentProject.content + finalTranscript });
      }
    };

    recognition.onerror = () => setIsRecording(false);
    recognition.onend = () => setIsRecording(false);
    recognition.start();
    recognitionRef.current = recognition;
    setIsRecording(true);
  };

  // Added generateAIPaper function to handle quick AI paper style generation
  const generateAIPaper = async (style: string) => {
    if (!currentProject) return;
    try {
      const url = await aiService.generatePaperBackground(style);
      setCurrentProject(prev => prev ? { ...prev, backgroundUrl: url } : null);
    } catch (error) {
      console.error("Failed to generate AI paper", error);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-white">
        <div className="w-16 h-16 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin mb-4" />
        <p className="text-slate-500 font-bold uppercase tracking-widest text-xs">VibeLetter Loading...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col max-w-5xl mx-auto bg-white border-x border-slate-100 shadow-2xl">
      
      {isStudioOpen && currentProject && (
        <PaperStudio 
          onClose={() => setIsStudioOpen(false)} 
          onSelect={(url) => {
            setCurrentProject({...currentProject, backgroundUrl: url});
            setIsStudioOpen(false);
          }}
        />
      )}

      {isExportOpen && currentProject && (
        <ExportView 
          project={currentProject} 
          profile={profiles.find(p => p.id === currentProject.profileId) || null} 
          onClose={() => setIsExportOpen(false)} 
        />
      )}

      {/* Navigation Header */}
      {view !== 'onboarding' && (
        <header className="flex items-center justify-between px-8 py-6 sticky top-0 bg-white/90 backdrop-blur-xl z-50">
          <div className="flex items-center gap-3 group cursor-pointer" onClick={() => setView('gallery')}>
            <div className="w-10 h-10 bg-indigo-600 rounded-2xl rotate-3 group-hover:rotate-12 transition-transform flex items-center justify-center text-white shadow-xl shadow-indigo-100">
               <Icons.Book />
            </div>
            <div>
              <h1 className="text-2xl font-black text-slate-900 leading-none">VibeLetter</h1>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">AI Personal Handwriting</p>
            </div>
          </div>
          <nav className="flex items-center gap-2">
            <button onClick={() => setView('gallery')} className={`px-4 py-2 rounded-xl transition font-bold text-sm ${view === 'gallery' ? 'bg-indigo-50 text-indigo-600' : 'text-slate-400 hover:bg-slate-50'}`}>Library</button>
            <button onClick={() => setView('profiles')} className={`px-4 py-2 rounded-xl transition font-bold text-sm ${view === 'profiles' || view === 'profile-detail' ? 'bg-indigo-50 text-indigo-600' : 'text-slate-400 hover:bg-slate-50'}`}>Profiles</button>
            <button onClick={startNewProject} className="ml-4 px-6 py-2.5 bg-indigo-600 text-white rounded-xl font-bold shadow-xl shadow-indigo-100 hover:bg-indigo-700 transition flex items-center gap-2 text-sm">
              <Icons.Plus /> New Project
            </button>
          </nav>
        </header>
      )}

      {/* Main Content Area */}
      <main className="flex-1 px-8 pb-12">
        
        {view === 'onboarding' && (
          <div className="py-12">
            <OnboardingFlow onComplete={handleProfileCreated} />
          </div>
        )}

        {view === 'gallery' && (
          <div className="space-y-10 animate-in fade-in duration-700">
            <div className="flex items-end justify-between">
               <div>
                 <h2 className="text-4xl font-black text-slate-900">Archive</h2>
                 <p className="text-slate-500 font-medium mt-1">Curated thoughts and letters.</p>
               </div>
               <div className="flex items-center gap-3">
                  <div className="relative">
                     <div className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"><Icons.Search /></div>
                     <input 
                      type="text" 
                      placeholder="Search title..." 
                      value={searchQuery}
                      onChange={e => setSearchQuery(e.target.value)}
                      className="pl-10 pr-4 py-2 bg-slate-50 border-none rounded-xl text-xs font-bold focus:ring-2 focus:ring-indigo-500 w-48"
                     />
                  </div>
                  <select 
                    value={filterTemplate} 
                    onChange={e => setFilterTemplate(e.target.value)}
                    className="bg-slate-50 border-none rounded-xl text-xs font-bold px-4 py-2 focus:ring-2 focus:ring-indigo-500"
                  >
                    <option value="all">All Templates</option>
                    <option value={TemplateType.LETTER}>Letters</option>
                    <option value={TemplateType.DIARY}>Diaries</option>
                    <option value={TemplateType.GREETING}>Greetings</option>
                  </select>
               </div>
            </div>

            {filteredProjects.length === 0 ? (
               <div className="py-32 bg-slate-50 rounded-[3rem] border-4 border-dashed border-slate-100 flex flex-col items-center justify-center text-center">
                  <div className="w-20 h-20 bg-white rounded-3xl shadow-sm border border-slate-200 flex items-center justify-center text-slate-200 mb-6">
                    <Icons.Plus />
                  </div>
                  <h3 className="text-2xl font-bold text-slate-900 mb-2">No matches found</h3>
                  <p className="text-slate-500 max-w-xs mx-auto mb-8">Try adjusting your filters or create a new piece.</p>
               </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {filteredProjects.map(p => (
                  <div key={p.id} className="group cursor-pointer" onClick={() => { setCurrentProject(p); setView('create'); }}>
                    <div className="aspect-[3/4] rounded-[2rem] overflow-hidden border-2 border-slate-50 bg-slate-50 relative group-hover:scale-[1.02] group-hover:shadow-3xl transition-all duration-500">
                       <img src={p.backgroundUrl} className="w-full h-full object-cover opacity-50 grayscale group-hover:grayscale-0 group-hover:opacity-100 transition-all duration-700" />
                       <div className="absolute inset-0 p-8 flex flex-col">
                          <div className="flex-1 overflow-hidden">
                             <p className="text-xs font-serif leading-relaxed text-slate-700 line-clamp-[12]">{p.content || '...'}</p>
                          </div>
                          <div className="bg-white/90 backdrop-blur px-6 py-4 rounded-2xl border border-white/20">
                             <div className="flex justify-between items-start">
                               <h4 className="font-bold text-slate-900 truncate flex-1">{p.title}</h4>
                               <span className="text-[8px] bg-slate-200 text-slate-600 px-1.5 py-0.5 rounded font-black">V{p.version}</span>
                             </div>
                             <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">{new Date(p.createdAt).toLocaleDateString()}</p>
                          </div>
                       </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {view === 'create' && currentProject && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-start animate-in zoom-in-95 duration-700">
            <div className="space-y-8">
              <div className="flex items-center justify-between">
                <input 
                  type="text" 
                  value={currentProject.title} 
                  onChange={e => setCurrentProject({...currentProject, title: e.target.value})}
                  className="w-full px-0 py-2 bg-transparent border-none focus:ring-0 text-5xl font-black text-slate-900 placeholder-slate-200"
                  placeholder="Project Title"
                />
                <button onClick={() => setIsExportOpen(true)} className="p-4 bg-indigo-50 text-indigo-600 rounded-2xl hover:bg-indigo-600 hover:text-white transition shadow-sm">
                   <Icons.Export />
                </button>
              </div>

              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex gap-2">
                    <span className="px-3 py-1 bg-indigo-50 text-indigo-600 rounded-full text-[10px] font-black uppercase tracking-widest">Editor v{currentProject.version}</span>
                    {isRecording && <span className="px-3 py-1 bg-red-500 text-white rounded-full text-[10px] font-black uppercase tracking-widest animate-pulse">Live Transcribing</span>}
                  </div>
                  <button 
                    onClick={startSpeechToText} 
                    className={`flex items-center gap-2 px-6 py-2 rounded-2xl text-xs font-bold transition-all ${isRecording ? 'bg-red-600 text-white' : 'bg-slate-900 text-white hover:bg-indigo-600'}`}
                  >
                    <Icons.Mic /> {isRecording ? 'Stop Recording' : 'Voice Mode'}
                  </button>
                </div>
                <textarea 
                  value={currentProject.content} 
                  onChange={e => setCurrentProject({...currentProject, content: e.target.value})}
                  rows={12}
                  className="w-full px-8 py-8 bg-slate-50 border-none rounded-[2.5rem] focus:ring-2 focus:ring-indigo-500 transition resize-none text-xl font-serif leading-relaxed text-slate-700 shadow-inner"
                  placeholder="Your thoughts, in your hand..."
                />
              </div>

              <div className="p-10 bg-slate-900 rounded-[3rem] text-white space-y-6">
                <div className="flex items-center justify-between">
                   <h4 className="text-xs font-bold opacity-40 uppercase tracking-widest">Aesthetic Canvas</h4>
                   <button onClick={() => setIsStudioOpen(true)} className="text-xs text-indigo-400 font-black flex items-center gap-2 hover:text-indigo-300 transition">
                      <Icons.Sparkles /> ENTER PAPER STUDIO
                   </button>
                </div>
                <div className="grid grid-cols-4 gap-3">
                   {['letter', 'diary', 'vintage', 'floral'].map(s => (
                     <button key={s} onClick={() => generateAIPaper(s)} className="aspect-[2/3] rounded-2xl bg-white/10 overflow-hidden hover:scale-105 transition-all duration-300 border border-white/5">
                        <img src={`https://picsum.photos/seed/${s}/100/150`} className="w-full h-full object-cover opacity-60 hover:opacity-100 transition-opacity" />
                     </button>
                   ))}
                </div>
              </div>

              <div className="flex flex-col gap-3">
                 <div className="flex gap-4">
                    <button onClick={() => handleSaveProject(false)} className="flex-1 py-5 bg-indigo-600 text-white rounded-[2rem] font-black uppercase tracking-widest text-xs shadow-2xl shadow-indigo-100 hover:bg-indigo-700 transition">Overwrite v{currentProject.version}</button>
                    <button onClick={() => handleSaveProject(true)} className="flex-1 py-5 bg-white border-2 border-indigo-600 text-indigo-600 rounded-[2rem] font-black uppercase tracking-widest text-xs hover:bg-indigo-50 transition">Save as v{currentProject.version + 1}</button>
                 </div>
                 <button onClick={() => setView('gallery')} className="w-full py-4 bg-slate-100 text-slate-500 rounded-[2rem] font-black uppercase tracking-widest text-xs hover:bg-slate-200 transition">Back to Gallery</button>
              </div>
            </div>

            <div className="sticky top-32">
               <div className="mb-6 flex items-center justify-between">
                  <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Style: {profiles.find(p => p.id === currentProject.profileId)?.name || 'Default'}</span>
                  <div className="flex items-center gap-1">
                     <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
                     <span className="text-[10px] font-black text-emerald-500 uppercase tracking-widest">Live Rendering</span>
                  </div>
               </div>
               <div className="rotate-1 hover:rotate-0 transition-transform duration-700 shadow-3xl">
                 <CanvasCompositor 
                   project={currentProject} 
                   profile={profiles.find(p => p.id === currentProject.profileId) || null} 
                 />
               </div>
            </div>
          </div>
        )}

        {/* Existing Profile views remain... */}
        {view === 'profiles' && (
          <div className="space-y-10 animate-in fade-in duration-700">
             <div className="flex items-end justify-between">
               <div>
                 <h2 className="text-4xl font-black text-slate-900">Handwriting Profiles</h2>
                 <p className="text-slate-500 font-medium mt-1">Manage and train your unique digital styles.</p>
               </div>
               <button onClick={() => setView('onboarding')} className="px-6 py-3 bg-indigo-50 text-indigo-600 rounded-2xl font-bold text-sm hover:bg-indigo-100 transition">
                 + New Profile
               </button>
             </div>
             <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {profiles.map(p => (
                  <div key={p.id} className="p-8 bg-white border-2 border-slate-50 rounded-[2.5rem] shadow-sm hover:shadow-xl hover:border-indigo-100 transition-all duration-500 relative group">
                    <div className="flex items-start justify-between mb-6">
                       <div>
                          <div className="flex items-center gap-2">
                             <h3 className="text-xl font-bold text-slate-900">{p.name}</h3>
                             {p.isDefault && <span className="bg-emerald-100 text-emerald-600 text-[10px] px-2 py-0.5 rounded-full font-bold uppercase tracking-tighter">Default</span>}
                          </div>
                          <div className="flex gap-2 mt-2">
                             <span className="text-[10px] font-bold text-indigo-400 uppercase tracking-widest">{p.scope}</span>
                             <span className="text-[10px] font-bold text-slate-300 uppercase tracking-widest">•</span>
                             <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{p.stats.chineseCount + p.stats.latinCount} Chars</span>
                          </div>
                       </div>
                    </div>
                    <div className="grid grid-cols-5 gap-2 mb-8">
                       {Object.keys(p.glyphs).slice(0, 10).map(char => (
                         <div key={char} className="aspect-square bg-slate-50 rounded-lg flex items-center justify-center p-1 border border-slate-100">
                            <img src={p.glyphs[char]} className="w-full h-full object-contain" />
                         </div>
                       ))}
                    </div>
                  </div>
                ))}
             </div>
          </div>
        )}

      </main>

      <footer className="px-8 py-12 border-t border-slate-50 flex flex-col md:flex-row items-center justify-between text-slate-300">
        <div className="flex items-center gap-2 mb-4 md:mb-0 grayscale opacity-50">
           <div className="w-6 h-6 bg-slate-900 rounded-lg flex items-center justify-center text-white text-[10px] font-bold">V</div>
           <span className="text-xs font-bold tracking-tighter">VIBELETTER STUDIO</span>
        </div>
        <div className="flex gap-8 text-[10px] font-black uppercase tracking-widest">
          <a href="#" className="hover:text-indigo-400 transition">Documentation</a>
          <a href="#" className="hover:text-indigo-400 transition">Handwriting AI</a>
          <a href="#" className="hover:text-indigo-400 transition">Privacy Lab</a>
        </div>
      </footer>
    </div>
  );
};

export default App;
