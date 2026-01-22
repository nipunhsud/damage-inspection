import React from 'react';
import { AnalysisResult, Severity } from '../types';
import { CheckCircle, Wrench, Search, ArrowRight, Target, ClipboardList } from 'lucide-react';

interface AnalysisDisplayProps {
  result: AnalysisResult;
  onReset: () => void;
  onHoverDefect: (index: number | null) => void;
}

const getScoreColor = (score: number) => {
  if (score >= 90) return 'text-green-600 bg-green-50 border-green-200';
  if (score >= 75) return 'text-yellow-600 bg-yellow-50 border-yellow-200';
  return 'text-red-600 bg-red-50 border-red-200';
};

const getSeverityColor = (severity: Severity) => {
  switch (severity) {
    case Severity.MINOR: return 'bg-yellow-100 text-yellow-800 border-yellow-200';
    case Severity.MODERATE: return 'bg-orange-100 text-orange-800 border-orange-200';
    case Severity.SEVERE: return 'bg-red-100 text-red-800 border-red-200';
    default: return 'bg-slate-100 text-slate-800';
  }
};

const AnalysisDisplay: React.FC<AnalysisDisplayProps> = ({ result, onReset, onHoverDefect }) => {
  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      
      {/* Overall Score Card */}
      <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
        <div className="flex items-start justify-between mb-4">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">Inspection Summary</h2>
            <p className="text-sm text-slate-500 mt-1">Detected Object: <span className="font-medium text-slate-900">{result.applianceType}</span></p>
          </div>
          <div className={`flex flex-col items-center justify-center w-16 h-16 rounded-full border-4 ${getScoreColor(result.conditionScore).replace('bg-', 'border-').split(' ')[2]} bg-white`}>
            <span className={`text-xl font-bold ${getScoreColor(result.conditionScore).split(' ')[0]}`}>
              {result.conditionScore}
            </span>
            <span className="text-[10px] uppercase font-bold text-slate-400">Score</span>
          </div>
        </div>
        
        <p className="text-slate-700 bg-slate-50 p-4 rounded-lg border border-slate-100 text-sm leading-relaxed">
          {result.summary}
        </p>

        {/* Inspector Notes / Reasoning */}
        {result.inspectorNotes && (
          <div className="mt-4 pt-4 border-t border-slate-100">
             <div className="flex items-start gap-2">
                <ClipboardList className="w-4 h-4 text-slate-400 mt-0.5" />
                <div>
                   <span className="text-xs font-bold text-slate-500 uppercase tracking-wide">Inspector Reasoning</span>
                   <p className="text-xs text-slate-600 mt-1 italic leading-relaxed">"{result.inspectorNotes}"</p>
                </div>
             </div>
          </div>
        )}
      </div>

      {/* Defects List */}
      <div className="space-y-4">
        <h3 className="text-md font-semibold text-slate-900 flex items-center gap-2">
          <Search className="w-4 h-4 text-blue-500" />
          Detected Defects ({result.defects.length})
        </h3>
        
        {result.defects.length === 0 ? (
          <div className="bg-green-50 border border-green-200 rounded-xl p-8 text-center">
            <CheckCircle className="w-12 h-12 text-green-500 mx-auto mb-3" />
            <h4 className="text-green-800 font-semibold">No Defects Found</h4>
            <p className="text-green-600 text-sm mt-1">This appliance appears to be in excellent condition.</p>
          </div>
        ) : (
          <div className="grid gap-4">
            {result.defects.map((defect, index) => (
              <div 
                key={index} 
                className="bg-white rounded-lg border border-slate-200 overflow-hidden hover:shadow-md transition-shadow cursor-pointer group"
                onMouseEnter={() => onHoverDefect(index)}
                onMouseLeave={() => onHoverDefect(null)}
              >
                <div className="p-4">
                  <div className="flex justify-between items-start mb-2">
                    <div className="flex items-center gap-2">
                      <Target className="w-4 h-4 text-blue-500 opacity-0 group-hover:opacity-100 transition-opacity" />
                      <span className="font-semibold text-slate-900 group-hover:text-blue-600 transition-colors">
                        {defect.type}
                      </span>
                      <span className={`text-xs px-2 py-0.5 rounded-full border font-medium ${getSeverityColor(defect.severity)}`}>
                        {defect.severity}
                      </span>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-3">
                    <div>
                      <h5 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">Location</h5>
                      <p className="text-sm text-slate-800">{defect.location}</p>
                    </div>
                    <div>
                      <h5 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">Details</h5>
                      <p className="text-sm text-slate-600">{defect.description}</p>
                    </div>
                  </div>
                  
                  <div className="mt-4 pt-3 border-t border-slate-100 flex items-start gap-2">
                    <Wrench className="w-4 h-4 text-slate-400 mt-0.5 shrink-0" />
                    <div>
                      <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Recommendation: </span>
                      <span className="text-sm text-slate-700">{defect.recommendation}</span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <button 
        onClick={onReset}
        className="w-full py-3 bg-slate-900 hover:bg-slate-800 text-white rounded-xl font-medium transition-colors flex items-center justify-center gap-2 shadow-lg shadow-slate-200"
      >
        Scan Another Appliance <ArrowRight className="w-4 h-4" />
      </button>

    </div>
  );
};

export default AnalysisDisplay;