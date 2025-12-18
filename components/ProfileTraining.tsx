
import React, { useRef, useState, useEffect } from 'react';

interface ProfileTrainingProps {
  onComplete: (glyphs: Record<string, string>) => void;
  charsToTrain: string[];
}

const ProfileTraining: React.FC<ProfileTrainingProps> = ({ onComplete, charsToTrain }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [recordedGlyphs, setRecordedGlyphs] = useState<Record<string, string>>({});
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isDrawing, setIsDrawing] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    
    ctx.strokeStyle = '#000';
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.clearRect(0, 0, canvas.width, canvas.height);
  }, [currentIndex]);

  const startDrawing = (e: React.MouseEvent | React.TouchEvent) => {
    setIsDrawing(true);
    draw(e);
  };

  const stopDrawing = () => {
    setIsDrawing(false);
    const canvas = canvasRef.current;
    if (canvas) {
      const ctx = canvas.getContext('2d');
      ctx?.beginPath();
    }
  };

  const draw = (e: React.MouseEvent | React.TouchEvent) => {
    if (!isDrawing) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    let x, y;

    if ('touches' in e) {
      x = e.touches[0].clientX - rect.left;
      y = e.touches[0].clientY - rect.top;
    } else {
      x = e.clientX - rect.left;
      y = e.clientY - rect.top;
    }

    ctx.lineTo(x, y);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x, y);
  };

  const handleNext = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const char = charsToTrain[currentIndex];
    const dataUrl = canvas.toDataURL('image/png');
    
    const newGlyphs = { ...recordedGlyphs, [char]: dataUrl };
    setRecordedGlyphs(newGlyphs);

    if (currentIndex < charsToTrain.length - 1) {
      setCurrentIndex(currentIndex + 1);
    } else {
      onComplete(newGlyphs);
    }
  };

  const clear = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    ctx?.clearRect(0, 0, canvas.width, canvas.height);
  };

  return (
    <div className="flex flex-col items-center gap-6 p-8 bg-white rounded-2xl shadow-lg">
      <div className="text-center">
        <p className="text-slate-500 mb-2 uppercase tracking-widest text-xs font-bold">Training Character {currentIndex + 1} of {charsToTrain.length}</p>
        <h2 className="text-6xl font-serif text-slate-800 mb-4">{charsToTrain[currentIndex]}</h2>
        <p className="text-slate-600">Please write the character above clearly in the box below.</p>
      </div>

      <div className="relative bg-slate-50 border-4 border-dashed border-slate-200 rounded-xl overflow-hidden cursor-crosshair">
        <canvas
          ref={canvasRef}
          width={300}
          height={300}
          onMouseDown={startDrawing}
          onMouseUp={stopDrawing}
          onMouseMove={draw}
          onTouchStart={startDrawing}
          onTouchEnd={stopDrawing}
          onTouchMove={draw}
          className="touch-none"
        />
      </div>

      <div className="flex gap-4 w-full">
        <button 
          onClick={clear}
          className="flex-1 py-3 px-6 rounded-xl border-2 border-slate-200 text-slate-600 font-semibold hover:bg-slate-50 transition"
        >
          Clear
        </button>
        <button 
          onClick={handleNext}
          className="flex-[2] py-3 px-6 rounded-xl bg-indigo-600 text-white font-semibold hover:bg-indigo-700 transition shadow-md shadow-indigo-200"
        >
          {currentIndex === charsToTrain.length - 1 ? 'Finish Profile' : 'Next Character'}
        </button>
      </div>
    </div>
  );
};

export default ProfileTraining;
