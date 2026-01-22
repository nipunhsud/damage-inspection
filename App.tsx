
import React, { useState } from 'react';
import Header from './components/Header';
import ImageUploader from './components/ImageUploader';
import AnalysisDisplay from './components/AnalysisDisplay';
import { analyzeApplianceImage } from './services/geminiService';
import { AnalysisResult, ImageState, Severity } from './types';
import { AlertCircle } from 'lucide-react';

const App: React.FC = () => {
  const [imageState, setImageState] = useState<ImageState>({
    file: null,
    previewUrl: null,
    base64: null,
  });
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hoveredDefectIndex, setHoveredDefectIndex] = useState<number | null>(null);

  const handleImageSelected = async (file: File, base64: string) => {
    setImageState({
      file,
      previewUrl: URL.createObjectURL(file),
      base64,
    });
    setError(null);
    setResult(null);
    setIsLoading(true);
    setHoveredDefectIndex(null);

    try {
      const data = await analyzeApplianceImage(base64);
      setResult(data);
    } catch (err) {
      setError("Failed to analyze the image. Please try again with a clearer photo.");
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleReset = () => {
    setImageState({ file: null, previewUrl: null, base64: null });
    setResult(null);
    setError(null);
    setHoveredDefectIndex(null);
  };

  const getSeverityStyles = (severity: Severity, isHovered: boolean) => {
    const base = isHovered ? 'border-2' : 'border';
    switch (severity) {
      case Severity.MINOR: 
        return `${base} border-yellow-400 bg-yellow-400/10 shadow-[0_0_10px_rgba(250,204,21,0.3)]`;
      case Severity.MODERATE: 
        return `${base} border-orange-500 bg-orange-500/10 shadow-[0_0_12px_rgba(249,115,22,0.4)]`;
      case Severity.SEVERE: 
        return `${base} border-red-600 bg-red-600/15 shadow-[0_0_15px_rgba(220,38,38,0.5)]`;
      default: 
        return `${base} border-blue-400 bg-blue-400/10 shadow-[0_0_10px_rgba(59,130,246,0.3)]`;
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans text-slate-900">
      <Header />

      <main className="flex-grow w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {!imageState.previewUrl && (
          <div className="text-center max-w-2xl mx-auto mb-10">
            <h2 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl mb-3">
              Precision Damage Inspection
            </h2>
            <p className="text-lg text-slate-600">
              Identifying subtle dents and scratches using AI reflection analysis. 
              Our system looks for surface distortions specifically near QC markers.
            </p>
          </div>
        )}

        <div className={`grid gap-8 ${imageState.previewUrl ? 'lg:grid-cols-2' : 'max-w-xl mx-auto'}`}>
          
          <div className="flex flex-col gap-6">
            {!imageState.previewUrl ? (
              <ImageUploader 
                onImageSelected={handleImageSelected} 
                isLoading={isLoading} 
              />
            ) : (
              <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-200 flex justify-center items-start min-h-[400px]">
                <div className="relative w-fit h-fit mx-auto group">
                  <img 
                    src={imageState.previewUrl} 
                    alt="Uploaded appliance" 
                    className={`block max-w-full max-h-[600px] w-auto h-auto rounded-lg transition-all duration-500 ${isLoading ? 'opacity-50 grayscale' : 'opacity-100'}`}
                  />
                  
                  {!isLoading && result && (
                    <div className="absolute inset-0 z-10 pointer-events-none">
                        {result.defects.map((defect, index) => {
                          if (!defect.boundingBox) return null;
                          const [ymin, xmin, ymax, xmax] = defect.boundingBox;
                          const isHovered = hoveredDefectIndex === index;
                          
                          return (
                            <div
                              key={index}
                              className={`absolute transition-all duration-300 pointer-events-auto cursor-crosshair ${getSeverityStyles(defect.severity, isHovered)} ${isHovered ? 'z-20 scale-100 opacity-100 ring-2 ring-white ring-inset' : 'opacity-70'}`}
                              style={{
                                top: `${ymin * 100}%`,
                                left: `${xmin * 100}%`,
                                height: `${(ymax - ymin) * 100}%`,
                                width: `${(xmax - xmin) * 100}%`,
                              }}
                              onMouseEnter={() => setHoveredDefectIndex(index)}
                              onMouseLeave={() => setHoveredDefectIndex(null)}
                            >
                              {/* Corner Accents for a "Technical" look */}
                              <div className="absolute top-0 left-0 w-1 h-1 border-t-2 border-l-2 border-white opacity-50"></div>
                              <div className="absolute top-0 right-0 w-1 h-1 border-t-2 border-r-2 border-white opacity-50"></div>
                              <div className="absolute bottom-0 left-0 w-1 h-1 border-b-2 border-l-2 border-white opacity-50"></div>
                              <div className="absolute bottom-0 right-0 w-1 h-1 border-b-2 border-r-2 border-white opacity-50"></div>

                              {isHovered && (
                                <div className="absolute -top-10 left-1/2 -translate-x-1/2 bg-slate-900 text-white text-[10px] font-bold px-2 py-1 rounded shadow-xl whitespace-nowrap z-30 flex items-center gap-1.5 uppercase tracking-wider">
                                  <div className={`w-2 h-2 rounded-full ${defect.severity === Severity.SEVERE ? 'bg-red-500' : 'bg-yellow-500'}`}></div>
                                  {defect.type} DETECTED
                                </div>
                              )}
                            </div>
                          );
                        })}
                    </div>
                  )}

                  {isLoading && (
                    <div className="absolute inset-0 overflow-hidden rounded-lg pointer-events-none z-20">
                      <div className="w-full h-[2px] bg-blue-500 shadow-[0_0_15px_rgba(59,130,246,1)] animate-[scan_2.5s_linear_infinite] opacity-100"></div>
                    </div>
                  )}
                  
                  <div className="absolute top-3 right-3 z-30 pointer-events-none flex gap-2">
                    {isLoading ? (
                      <span className="inline-flex items-center px-3 py-1 rounded-md text-[10px] font-bold bg-blue-600 text-white uppercase tracking-widest shadow-lg">
                        Processing Signal...
                      </span>
                    ) : result ? (
                      <span className={`inline-flex items-center px-3 py-1 rounded-md text-[10px] font-bold uppercase tracking-widest shadow-lg ${result.defects.length > 0 ? 'bg-red-600 text-white' : 'bg-green-600 text-white'}`}>
                        {result.defects.length} Signal Hits
                      </span>
                    ) : null}
                  </div>
                </div>
              </div>
            )}

            {error && (
              <div className="p-4 rounded-xl bg-red-50 border border-red-200 flex items-start gap-3 text-red-700 animate-in fade-in slide-in-from-top-2">
                <AlertCircle className="w-5 h-5 mt-0.5 shrink-0" />
                <div className="text-sm">
                  <p className="font-semibold">Analysis Error</p>
                  <p>{error}</p>
                  <button 
                    onClick={handleReset}
                    className="mt-2 text-xs font-semibold underline hover:text-red-800"
                  >
                    Try again
                  </button>
                </div>
              </div>
            )}
          </div>

          {imageState.previewUrl && (
            <div className="relative">
              {isLoading && !result ? (
                 <div className="h-full flex flex-col items-center justify-center p-12 text-center text-slate-400 border-2 border-dashed border-slate-200 rounded-2xl bg-white/50">
                    <div className="max-w-xs space-y-4 w-full">
                      <div className="h-2 bg-slate-200 rounded w-full animate-pulse"></div>
                      <div className="h-2 bg-slate-200 rounded w-4/5 animate-pulse"></div>
                      <div className="h-2 bg-slate-200 rounded w-3/4 animate-pulse"></div>
                      <div className="pt-6 space-y-2">
                         <p className="text-xs font-bold text-slate-500 uppercase tracking-widest">Forensic Engine Active</p>
                         <p className="text-xs text-slate-400">Analyzing reflection gradients around QC markers...</p>
                      </div>
                    </div>
                 </div>
              ) : result ? (
                <AnalysisDisplay 
                  result={result} 
                  onReset={handleReset} 
                  onHoverDefect={setHoveredDefectIndex}
                />
              ) : null}
            </div>
          )}
        </div>
      </main>

      <style>{`
        @keyframes scan {
          0% { top: 0%; opacity: 0; }
          10% { opacity: 1; }
          90% { opacity: 1; }
          100% { top: 100%; opacity: 0; } 
        }
      `}</style>
    </div>
  );
};

export default App;
