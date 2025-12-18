
import React, { useState, useRef, useEffect } from 'react';
import { HandwritingProfile, LanguageScope } from '../types';

interface OnboardingFlowProps {
  onComplete: (profile: HandwritingProfile) => void;
  onCancel?: () => void;
}

const ZH_QUICK_300 = "的一是在不了有和人这中大为上个国我以要他时来用们生到作地于出就分对成会可主发年样能下过".split('');
const EN_LATIN = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789.,!?".split('');

export const OnboardingFlow: React.FC<OnboardingFlowProps> = ({ onComplete, onCancel }) => {
  const [step, setStep] = useState<'info' | 'pack' | 'training' | 'preview'>('info');
  const [profileData, setProfileData] = useState({
    name: '',
    scope: 'bilingual' as LanguageScope,
    tags: [] as string[]
  });
  const [trainingPack, setTrainingPack] = useState<string[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [glyphs, setGlyphs] = useState<Record<string, string>>({});
  const [isDrawing, setIsDrawing] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Drawing logic
  useEffect(() => {
    if (step === 'training') {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 4;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
  }, [step, currentIndex]);

  const startDrawing = (e: React.MouseEvent | React.TouchEvent) => {
    setIsDrawing(true);
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const rect = canvas.getBoundingClientRect();
    const x = ('touches' in e ? e.touches[0].clientX : e.clientX) - rect.left;
    const y = ('touches' in e ? e.touches[0].clientY : e.clientY) - rect.top;
    ctx?.beginPath();
    ctx?.moveTo(x, y);
  };

  const draw = (e: React.MouseEvent | React.TouchEvent) => {
    if (!isDrawing) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const rect = canvas.getBoundingClientRect();
    const x = ('touches' in e ? e.touches[0].clientX : e.clientX) - rect.left;
    const y = ('touches' in e ? e.touches[0].clientY : e.clientY) - rect.top;
    ctx?.lineTo(x, y);
    ctx?.stroke();
  };

  const handleNextGlyph = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const char = trainingPack[currentIndex];
    const dataUrl = canvas.toDataURL('image/png');
    setGlyphs(prev => ({ ...prev, [char]: dataUrl }));

    if (currentIndex < trainingPack.length - 1) {
      setCurrentIndex(currentIndex + 1);
    } else {
      setStep('preview');
    }
  };

  const finalizeProfile = () => {
    const zhCount = Object.keys(glyphs).filter(k => /[\u4e00-\u9fa5]/.test(k)).length;
    const enCount = Object.keys(glyphs).length - zhCount;

    const profile: HandwritingProfile = {
      id: crypto.randomUUID(),
      name: profileData.name || 'My Style',
      scope: profileData.scope,
      tags: profileData.tags,
      glyphs: glyphs,
      isDefault: false,
      createdAt: Date.now(),
      updatedAt: Date.now(),
      stats: {
        chineseCount: zhCount,
        latinCount: enCount,
        fallbackUsage: 0
      }
    };
    onComplete(profile);
  };

  return (
    <div className="max-w-2xl mx-auto bg-white rounded-3xl shadow-2xl border border-slate-100 overflow-hidden animate-in fade-in slide-in-from-bottom-8 duration-500">
      {/* Progress Bar */}
      <div className="h-1.5 w-full bg-slate-100 flex">
        <div className={`h-full transition-all duration-500 bg-indigo-600 ${step === 'info' ? 'w-1/4' : step === 'pack' ? 'w-1/2' : step === 'training' ? 'w-3/4' : 'w-full'}`} />
      </div>

      <div className="p-10">
        {step === 'info' && (
          <div className="space-y-8">
            <div className="text-center">
              <h2 className="text-3xl font-bold text-slate-900 mb-2">Create Profile</h2>
              <p className="text-slate-500">Let's define the basics of your handwriting style.</p>
            </div>
            <div className="space-y-6">
              <div className="space-y-2">
                <label className="text-sm font-bold text-slate-400 uppercase tracking-widest">Profile Name</label>
                <input 
                  type="text" 
                  placeholder="e.g. My Formal Chinese"
                  value={profileData.name}
                  onChange={e => setProfileData({...profileData, name: e.target.value})}
                  className="w-full px-5 py-4 bg-slate-50 border-none rounded-2xl focus:ring-2 focus:ring-indigo-500 transition text-lg font-medium"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-bold text-slate-400 uppercase tracking-widest">Language Scope</label>
                <div className="grid grid-cols-3 gap-3">
                  {(['zh', 'en', 'bilingual'] as LanguageScope[]).map(s => (
                    <button 
                      key={s}
                      onClick={() => setProfileData({...profileData, scope: s})}
                      className={`py-3 rounded-xl border-2 transition font-bold uppercase text-xs ${profileData.scope === s ? 'border-indigo-600 bg-indigo-50 text-indigo-600' : 'border-slate-100 text-slate-400 hover:border-slate-200'}`}
                    >
                      {s === 'zh' ? 'Chinese' : s === 'en' ? 'English' : 'Bilingual'}
                    </button>
                  ))}
                </div>
              </div>
            </div>
            <button 
              disabled={!profileData.name}
              onClick={() => setStep('pack')}
              className="w-full py-4 bg-indigo-600 text-white rounded-2xl font-bold shadow-xl shadow-indigo-100 hover:bg-indigo-700 transition disabled:opacity-50"
            >
              Next Step
            </button>
          </div>
        )}

        {step === 'pack' && (
          <div className="space-y-8">
            <div className="text-center">
              <h2 className="text-3xl font-bold text-slate-900 mb-2">Select Training Pack</h2>
              <p className="text-slate-500">Choose characters to train your AI model.</p>
            </div>
            <div className="grid grid-cols-1 gap-4">
              <button 
                onClick={() => { setTrainingPack(EN_LATIN); setStep('training'); }}
                className="p-6 bg-white border-2 border-slate-100 rounded-2xl text-left hover:border-indigo-600 hover:bg-indigo-50 transition group"
              >
                <h4 className="font-bold text-slate-900 group-hover:text-indigo-600">Latin Basic (62 chars)</h4>
                <p className="text-sm text-slate-500">Perfect for English letters and journals.</p>
              </button>
              <button 
                onClick={() => { setTrainingPack(ZH_QUICK_300.slice(0, 30)); setStep('training'); }}
                className="p-6 bg-white border-2 border-slate-100 rounded-2xl text-left hover:border-indigo-600 hover:bg-indigo-50 transition group"
              >
                <h4 className="font-bold text-slate-900 group-hover:text-indigo-600">Chinese Quick 30 (Subset)</h4>
                <p className="text-sm text-slate-500">The most frequent characters for high-speed training.</p>
              </button>
              <button 
                className="p-6 bg-slate-50 border-2 border-slate-100 rounded-2xl text-left opacity-50 cursor-not-allowed"
              >
                <h4 className="font-bold text-slate-900">Extended 800 (Pro Only)</h4>
                <p className="text-sm text-slate-500">Full coverage for literary enthusiasts.</p>
              </button>
            </div>
          </div>
        )}

        {step === 'training' && (
          <div className="space-y-6 flex flex-col items-center">
            <div className="text-center w-full">
               <span className="text-[10px] font-black uppercase tracking-widest text-indigo-400">Step 3: Training</span>
               <div className="flex items-center justify-between mt-1">
                 <h2 className="text-xl font-bold text-slate-900">Training Character</h2>
                 <span className="text-sm text-slate-400 font-medium">{currentIndex + 1} / {trainingPack.length}</span>
               </div>
            </div>

            <div className="text-center py-6">
              <h3 className="text-7xl font-serif text-slate-800">{trainingPack[currentIndex]}</h3>
            </div>

            <div className="relative bg-slate-50 rounded-3xl border-4 border-dashed border-slate-200 overflow-hidden cursor-crosshair">
              <canvas
                ref={canvasRef}
                width={320}
                height={320}
                onMouseDown={startDrawing}
                onMouseMove={draw}
                onMouseUp={() => setIsDrawing(false)}
                onMouseLeave={() => setIsDrawing(false)}
                onTouchStart={startDrawing}
                onTouchMove={draw}
                onTouchEnd={() => setIsDrawing(false)}
                className="touch-none"
              />
            </div>

            <div className="flex gap-4 w-full pt-4">
              <button 
                onClick={() => {
                   const ctx = canvasRef.current?.getContext('2d');
                   ctx?.clearRect(0, 0, 320, 320);
                }}
                className="flex-1 py-4 bg-slate-100 text-slate-600 rounded-2xl font-bold hover:bg-slate-200 transition"
              >
                Clear
              </button>
              <button 
                onClick={handleNextGlyph}
                className="flex-[2] py-4 bg-indigo-600 text-white rounded-2xl font-bold shadow-xl shadow-indigo-100 hover:bg-indigo-700 transition"
              >
                {currentIndex === trainingPack.length - 1 ? 'See Preview' : 'Next Character'}
              </button>
            </div>
          </div>
        )}

        {step === 'preview' && (
          <div className="space-y-8">
            <div className="text-center">
              <h2 className="text-3xl font-bold text-slate-900 mb-2">Preview Your Style</h2>
              <p className="text-slate-500">Lookin' good! Ready to save this profile?</p>
            </div>
            
            <div className="p-6 bg-slate-50 rounded-3xl space-y-4">
               <div className="flex flex-wrap gap-2">
                  {Object.keys(glyphs).slice(0, 15).map(char => (
                    <div key={char} className="w-12 h-12 bg-white rounded-xl shadow-sm border border-slate-100 flex items-center justify-center p-1">
                      <img src={glyphs[char]} className="w-full h-full object-contain" />
                    </div>
                  ))}
               </div>
            </div>

            <div className="space-y-3">
              <button 
                onClick={finalizeProfile}
                className="w-full py-4 bg-indigo-600 text-white rounded-2xl font-bold shadow-xl shadow-indigo-100 hover:bg-indigo-700 transition"
              >
                Save & Continue
              </button>
              <button 
                onClick={() => setStep('pack')}
                className="w-full py-4 bg-white text-slate-400 rounded-2xl font-bold hover:bg-slate-50 transition"
              >
                Retrain Characters
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
