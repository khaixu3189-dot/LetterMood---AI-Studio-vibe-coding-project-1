
import React, { useState } from 'react';
import { Project, HandwritingProfile } from '../types';
import CanvasCompositor from './CanvasCompositor';
import { jsPDF } from 'jspdf';

interface ExportViewProps {
  project: Project;
  profile: HandwritingProfile | null;
  onClose: () => void;
}

const Icons = {
  Download: () => <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" x2="12" y1="15" y2="3"/></svg>,
  X: () => <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>,
  Check: () => <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>,
};

export const ExportView: React.FC<ExportViewProps> = ({ project, profile, onClose }) => {
  const [exportDataUrl, setExportDataUrl] = useState<string | null>(null);
  const [isExporting, setIsExporting] = useState(false);

  const downloadPNG = () => {
    if (!exportDataUrl) return;
    const link = document.createElement('a');
    link.download = `${project.title || 'VibeLetter'}_v${project.version}.png`;
    link.href = exportDataUrl;
    link.click();
  };

  const downloadPDF = async () => {
    if (!exportDataUrl) return;
    setIsExporting(true);
    const pdf = new jsPDF({
      orientation: 'portrait',
      unit: 'px',
      format: [600, 800]
    });
    pdf.addImage(exportDataUrl, 'PNG', 0, 0, 600, 800);
    pdf.save(`${project.title || 'VibeLetter'}_v${project.version}.pdf`);
    setIsExporting(false);
  };

  return (
    <div className="fixed inset-0 z-[110] flex items-center justify-center bg-slate-900/60 backdrop-blur-xl animate-in fade-in duration-300">
      <div className="bg-white rounded-[3rem] w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col shadow-3xl">
        <div className="p-8 border-b border-slate-100 flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-black text-slate-900">Export Studio</h2>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">High-Res Synthesis</p>
          </div>
          <button onClick={onClose} className="p-2 text-slate-400 hover:text-slate-900 transition"><Icons.X /></button>
        </div>

        <div className="flex-1 overflow-y-auto p-12 flex flex-col md:flex-row gap-12 items-center bg-slate-50/50">
          <div className="w-full md:w-1/2">
            <CanvasCompositor 
              project={project}
              profile={profile}
              scale={2} // High res export
              onExport={(url) => setExportDataUrl(url)}
            />
          </div>

          <div className="w-full md:w-1/2 space-y-8">
            <div className="space-y-4">
              <h3 className="text-xl font-bold text-slate-900">Final Touches</h3>
              <p className="text-slate-500 text-sm font-medium">Your letter is rendered at 2x resolution (1200x1600) for professional print quality.</p>
            </div>

            <div className="grid grid-cols-1 gap-4">
              <button 
                onClick={downloadPNG}
                className="flex items-center justify-between p-6 bg-white border-2 border-slate-100 rounded-3xl hover:border-indigo-600 transition group"
              >
                <div className="text-left">
                  <h4 className="font-bold text-slate-900 group-hover:text-indigo-600">Download PNG</h4>
                  <p className="text-xs text-slate-400">Perfect for social sharing.</p>
                </div>
                <div className="w-12 h-12 rounded-full bg-slate-50 flex items-center justify-center group-hover:bg-indigo-600 group-hover:text-white transition">
                  <Icons.Download />
                </div>
              </button>

              <button 
                onClick={downloadPDF}
                disabled={isExporting}
                className="flex items-center justify-between p-6 bg-white border-2 border-slate-100 rounded-3xl hover:border-indigo-600 transition group"
              >
                <div className="text-left">
                  <h4 className="font-bold text-slate-900 group-hover:text-indigo-600">Save as PDF</h4>
                  <p className="text-xs text-slate-400">Best for printing and documents.</p>
                </div>
                <div className="w-12 h-12 rounded-full bg-slate-50 flex items-center justify-center group-hover:bg-indigo-600 group-hover:text-white transition">
                  {isExporting ? <div className="w-4 h-4 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin" /> : <Icons.Download />}
                </div>
              </button>
            </div>

            <div className="pt-8 border-t border-slate-200 flex items-center gap-2 text-emerald-500">
               <Icons.Check />
               <span className="text-[10px] font-black uppercase tracking-widest">Aesthetic Verified</span>
            </div>
          </div>
        </div>

        <div className="p-8 bg-white border-t border-slate-100 flex justify-end">
          <button onClick={onClose} className="px-8 py-4 bg-slate-900 text-white rounded-[2rem] font-black uppercase tracking-widest text-xs hover:bg-indigo-600 transition">
            Close Studio
          </button>
        </div>
      </div>
    </div>
  );
};
