import React from 'react';
import { ShieldCheck } from 'lucide-react';

const Header: React.FC = () => {
  return (
    <header className="bg-white border-b border-slate-200 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center gap-2">
            <div className="bg-blue-600 p-2 rounded-lg">
              <ShieldCheck className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-slate-900 tracking-tight">ApplianceGuard</h1>
              <p className="text-xs text-slate-500 font-medium">AI Damage Inspector</p>
            </div>
          </div>
          <div className="hidden md:flex items-center space-x-4">
             <span className="px-3 py-1 bg-indigo-50 text-indigo-700 text-xs font-semibold rounded-full border border-indigo-100">
               Gemini 3.0 Pro
             </span>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;