
import React, { useEffect, useRef } from 'react';
import { Project, HandwritingProfile, TemplateType } from '../types';
import { aiService } from '../geminiService';

interface CanvasCompositorProps {
  project: Project;
  profile: HandwritingProfile | null;
  width?: number;
  height?: number;
  scale?: number;
  onExport?: (dataUrl: string) => void;
}

const fallbackCache: Record<string, string> = {};

const CanvasCompositor: React.FC<CanvasCompositorProps> = ({ 
  project, 
  profile, 
  width = 600, 
  height = 800,
  scale = 1,
  onExport
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const render = async () => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const scaledWidth = width * scale;
      const scaledHeight = height * scale;

      // 1. Draw Background
      const bgImg = new Image();
      bgImg.crossOrigin = "anonymous";
      bgImg.src = project.backgroundUrl || 'https://picsum.photos/seed/paper/600/800';
      await new Promise((resolve, reject) => {
        bgImg.onload = resolve;
        bgImg.onerror = reject;
      });
      ctx.drawImage(bgImg, 0, 0, scaledWidth, scaledHeight);

      // 2. Setup Typography
      ctx.fillStyle = '#1e293b'; 
      ctx.textAlign = 'left';
      ctx.textBaseline = 'top';

      const padding = 60 * scale;
      let cursorY = padding;
      const maxWidth = scaledWidth - padding * 2;

      // Template Elements
      if (project.templateType === TemplateType.DIARY) {
        ctx.font = `bold ${18 * scale}px "Inter"`;
        ctx.fillText(project.metadata?.date || new Date().toLocaleDateString(), padding, cursorY);
        cursorY += 30 * scale;
      } else if (project.templateType === TemplateType.LETTER) {
        ctx.font = `bold ${22 * scale}px "Inter"`;
        ctx.fillText('Dear Friend,', padding, cursorY);
        cursorY += 60 * scale;
      }

      // 3. Draw Content Layer
      const lines: string[] = wrapText(ctx, project.content, maxWidth, scale);
      
      for (const line of lines) {
        let cursorX = padding;
        const chars = Array.from(line);
        let currentSegment = "";
        let isMissing = false;

        for (let i = 0; i <= chars.length; i++) {
          const char = chars[i];
          const charMissing = char ? !profile?.glyphs[char] : false;

          if (i === chars.length || charMissing !== isMissing) {
            if (currentSegment) {
              if (isMissing) {
                const cacheKey = `${profile?.id || 'default'}_${currentSegment}`;
                let fallbackUrl = fallbackCache[cacheKey];
                
                if (!fallbackUrl) {
                  fallbackUrl = await aiService.renderHandwritingFallback(currentSegment);
                  fallbackCache[cacheKey] = fallbackUrl;
                }

                const fallbackImg = new Image();
                fallbackImg.src = fallbackUrl;
                await new Promise(resolve => fallbackImg.onload = resolve);
                
                const imgHeight = 40 * scale; 
                const imgWidth = (fallbackImg.width / fallbackImg.height) * imgHeight;
                ctx.drawImage(fallbackImg, cursorX, cursorY - (5 * scale), imgWidth, imgHeight);
                cursorX += imgWidth;
              } else {
                for (const gChar of currentSegment) {
                  const glyphDataUrl = profile?.glyphs[gChar];
                  if (glyphDataUrl) {
                    const glyphImg = new Image();
                    glyphImg.src = glyphDataUrl;
                    await new Promise(resolve => glyphImg.onload = resolve);
                    const size = 32 * scale;
                    ctx.drawImage(glyphImg, cursorX, cursorY - (5 * scale), size, size);
                    cursorX += size * 0.8;
                  }
                }
              }
            }
            currentSegment = char || "";
            isMissing = charMissing;
          } else {
            currentSegment += char;
          }
        }
        cursorY += 40 * scale; 
        if (cursorY > scaledHeight - padding) break;
      }

      if (onExport) {
        onExport(canvas.toDataURL('image/png'));
      }
    };

    render();
  }, [project, profile, width, height, scale]);

  const wrapText = (ctx: CanvasRenderingContext2D, text: string, maxWidth: number, s: number): string[] => {
    const chars: string[] = Array.from(text);
    const lines: string[] = [];
    let currentLine: string = '';

    for (let n = 0; n < chars.length; n++) {
      const testLine = currentLine + chars[n];
      ctx.font = `${28 * s}px "Ma Shan Zheng"`;
      const metrics = ctx.measureText(testLine);
      if (metrics.width > maxWidth && n > 0) {
        lines.push(currentLine);
        currentLine = chars[n];
      } else {
        currentLine = testLine;
      }
    }
    lines.push(currentLine);
    return lines;
  };

  return (
    <div className="relative shadow-2xl rounded-[2.5rem] overflow-hidden bg-white border border-slate-200">
      <canvas 
        ref={canvasRef} 
        width={width * scale} 
        height={height * scale} 
        className="max-w-full h-auto block"
        style={{ width: width, height: height }}
      />
    </div>
  );
};

export default CanvasCompositor;
