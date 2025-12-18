
import React, { useState } from 'react';
import { PaperStudioImage, PaperVariant } from '../types';
import { aiService, PaperOptions } from '../geminiService';

interface PaperStudioProps {
  onSelect: (url: string) => void;
  onClose: () => void;
}

const Icons = {
  X: () => <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>,
  Upload: () => <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" x2="12" y1="3" y2="15"/></svg>,
  Check: () => <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>,
  Sparkles: () => <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z"/><path d="M5 3v4"/><path d="M19 17v4"/><path d="M3 5h4"/><path d="M17 19h4"/></svg>,
};

export const PaperStudio: React.FC<PaperStudioProps> = ({ onSelect, onClose }) => {
  const [uploads, setUploads] = useState<PaperStudioImage[]>([]);
  const [options, setOptions] = useState<PaperOptions>({
    texture: 'Handmade Cotton',
    tone: 'Creamy Warm',
    border: 'Rough Edges',
    whitespace: 'Center Focus',
    illustrationStyle: 'Watercolor Minimalist',
    prompt: '',
  });
  const [variants, setVariants] = useState<PaperVariant[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [selectedVariantId, setSelectedVariantId] = useState<string | null>(null);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;

    Array.from(files).forEach(file => {
      const reader = new FileReader();
      reader.onload = (ev) => {
        const url = ev.target?.result as string;
        setUploads(prev => [...prev, {
          id: crypto.randomUUID(),
          url,
          isReference: true,
          isSticker: false
        }]);
      };
      reader.readAsDataURL(file);
    });
  };

  const removeUpload = (id: string) => {
    setUploads(prev => prev.filter(u => u.id !== id));
  };

  const toggleUploadType = (id: string, key: 'isReference' | 'isSticker') => {
    setUploads(prev => prev.map(u => u.id === id ? { ...u, [key]: !u[key] } : u));
  };

  const generate = async () => {
    setIsGenerating(true);
    const refImages = uploads.filter(u => u.isReference).map(u => u.url);
    const results = await aiService.generatePaperVariants({
      ...options,
      referenceImages: refImages
    });
    
    setVariants(results.map(url => ({
      id: crypto.randomUUID(),
      url,
      prompt: options.prompt
    })));
    setIsGenerating(false);
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xl animate-in fade-in duration-300">
      <div className="bg-white w-full max-w-6xl h-[90vh] rounded-[3rem] shadow-3xl overflow-hidden flex border border-white/20">
        
        {/* Left Panel: Controls */}
        <div className="w-1/3 border-r border-slate-100 flex flex-col h-full bg-slate-50/50">
          <div className="p-8 border-b border-slate-100 flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-black text-slate-900">Paper Studio</h2>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">AI Aesthetic Engine</p>
            </div>
            <button onClick={onClose} className="p-2 text-slate-400 hover:text-slate-900 transition"><Icons.X /></button>
          </div>

          <div className="flex-1 overflow-y-auto p-8 space-y-8">
            {/* Upload Section */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Reference Materials</label>
                <label className="cursor-pointer text-indigo-600 hover:text-indigo-700 transition">
                  <Icons.Upload />
                  <input type="file" multiple className="hidden" onChange={handleFileUpload} />
                </label>
              </div>
              <div className="flex flex-wrap gap-3">
                {uploads.map(u => (
                  <div key={u.id} className="relative group w-20 h-20 rounded-2xl overflow-hidden border border-slate-200 bg-white shadow-sm">
                    <img src={u.url} className="w-full h-full object-cover" />
                    <div className="absolute inset-0 bg-slate-900/60 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center gap-1 p-1">
                      <button onClick={() => toggleUploadType(u.id, 'isReference')} className={`text-[8px] font-bold uppercase w-full py-1 rounded ${u.isReference ? 'bg-indigo-600 text-white' : 'bg-white/20 text-white'}`}>Ref</button>
                      <button onClick={() => removeUpload(u.id)} className="text-white hover:text-red-400"><Icons.X /></button>
                    </div>
                  </div>
                ))}
                {uploads.length === 0 && (
                  <div className="w-full h-20 rounded-2xl border-2 border-dashed border-slate-200 flex items-center justify-center text-slate-300 text-xs font-bold uppercase">
                    No images uploaded
                  </div>
                )}
              </div>
            </div>

            {/* Structured Controls */}
            <div className="space-y-6">
              {[
                { label: 'Paper Texture', key: 'texture', options: ['Handmade Cotton', 'Parchment', 'Linen', 'Smooth Vellum'] },
                { label: 'Color Tone', key: 'tone', options: ['Creamy Warm', 'Dusty Rose', 'Midnight Ink', 'Aged Sepia'] },
                { label: 'Layout/Whitespace', key: 'whitespace', options: ['Center Focus', 'Top Heavy', 'Bordered', 'Full Spread'] },
                { label: 'Illustration Style', key: 'illustrationStyle', options: ['Watercolor Minimalist', 'Fine Line Ink', 'Botanical Sketch', 'Abstract Shapes'] },
              ].map(group => (
                <div key={group.key} className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{group.label}</label>
                  <select 
                    value={(options as any)[group.key]}
                    onChange={e => setOptions({...options, [group.key]: e.target.value})}
                    className="w-full bg-white border border-slate-200 rounded-xl px-4 py-2 text-sm font-bold text-slate-700 focus:ring-2 focus:ring-indigo-500 transition appearance-none"
                  >
                    {group.options.map(o => <option key={o} value={o}>{o}</option>)}
                  </select>
                </div>
              ))}
              
              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Free-form Prompt</label>
                <textarea 
                  value={options.prompt}
                  onChange={e => setOptions({...options, prompt: e.target.value})}
                  className="w-full bg-white border border-slate-200 rounded-xl px-4 py-3 text-sm font-medium text-slate-700 focus:ring-2 focus:ring-indigo-500 transition resize-none"
                  rows={3}
                  placeholder="e.g. A rainy autumn morning in Paris, with scattered oak leaves..."
                />
              </div>
            </div>
          </div>

          <div className="p-8 border-t border-slate-100 bg-white">
            <button 
              onClick={generate}
              disabled={isGenerating}
              className="w-full py-4 bg-slate-900 text-white rounded-[2rem] font-black uppercase tracking-widest text-xs shadow-2xl shadow-slate-200 hover:bg-indigo-600 transition flex items-center justify-center gap-2"
            >
              {isGenerating ? <div className="w-4 h-4 border-2 border-white/20 border-t-white rounded-full animate-spin" /> : <Icons.Sparkles />}
              {isGenerating ? 'Synthesizing...' : 'Generate Variants'}
            </button>
          </div>
        </div>

        {/* Right Panel: Variants Display */}
        <div className="flex-1 p-12 bg-white flex flex-col h-full overflow-hidden">
          <div className="flex items-center justify-between mb-8">
             <h3 className="text-xl font-bold text-slate-900">Generated Variants</h3>
             {variants.length > 0 && <span className="text-[10px] font-black text-indigo-500 uppercase tracking-widest">4 Samples Ready</span>}
          </div>

          <div className="flex-1 overflow-y-auto">
            {variants.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center opacity-20 grayscale">
                <div className="w-32 h-32 bg-slate-100 rounded-[3rem] flex items-center justify-center mb-6">
                   <Icons.Sparkles />
                </div>
                <h4 className="text-xl font-bold text-slate-900">Waiting for your vision</h4>
                <p className="max-w-xs mx-auto text-sm font-medium mt-2">Adjust the parameters on the left and hit generate to see magic happen.</p>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-8">
                {variants.map(v => (
                  <div 
                    key={v.id} 
                    className={`group relative aspect-[3/4] rounded-[3rem] overflow-hidden border-4 transition-all duration-500 cursor-pointer ${selectedVariantId === v.id ? 'border-indigo-600 scale-[1.02] shadow-3xl' : 'border-transparent shadow-xl hover:shadow-2xl'}`}
                    onClick={() => setSelectedVariantId(v.id)}
                  >
                    <img src={v.url} className="w-full h-full object-cover" />
                    <div className="absolute inset-0 bg-indigo-600/10 opacity-0 group-hover:opacity-100 transition-opacity" />
                    {selectedVariantId === v.id && (
                       <div className="absolute top-4 right-4 bg-indigo-600 text-white p-2 rounded-full shadow-lg">
                          <Icons.Check />
                       </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="mt-12 flex gap-4">
             <button 
              onClick={onClose}
              className="px-8 py-5 bg-slate-100 text-slate-500 rounded-[2rem] font-black uppercase tracking-widest text-xs hover:bg-slate-200 transition"
             >
               Dismiss
             </button>
             <button 
              disabled={!selectedVariantId}
              onClick={() => {
                const v = variants.find(v => v.id === selectedVariantId);
                if (v) onSelect(v.url);
              }}
              className="flex-1 py-5 bg-indigo-600 text-white rounded-[2rem] font-black uppercase tracking-widest text-xs shadow-2xl shadow-indigo-100 hover:bg-indigo-700 transition disabled:opacity-50"
             >
               Apply Selected Background
             </button>
          </div>
        </div>
      </div>
    </div>
  );
};
