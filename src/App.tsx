import React, { useState } from 'react';
import { FileText, CalendarDays, Brain } from 'lucide-react';
import TextTab from './components/TextTab';
import DaysTab from './components/DaysTab';

export default function App() {
  const [activeTab, setActiveTab] = useState<'text' | 'days'>('text');

  return (
    <div className="min-h-screen bg-zen-bg text-zen-ink font-sans">
      <header className="bg-zen-bg border-b border-zen-border sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-20">
            <div className="flex items-center gap-3">
              <div className="bg-zen-red p-2 rounded-md text-white">
                <Brain className="w-6 h-6" />
              </div>
              <h1 className="text-xl font-serif font-bold tracking-widest text-zen-ink uppercase">
                SlavakoSky app
              </h1>
            </div>
            
            <nav className="flex space-x-6">
              <button
                onClick={() => setActiveTab('text')}
                className={`flex items-center gap-2 py-2 text-sm font-medium transition-all border-b-2 ${
                  activeTab === 'text'
                    ? 'border-zen-red text-zen-red'
                    : 'border-transparent text-zen-muted hover:text-zen-ink'
                }`}
              >
                <FileText className="w-4 h-4" />
                Текст
              </button>
              <button
                onClick={() => setActiveTab('days')}
                className={`flex items-center gap-2 py-2 text-sm font-medium transition-all border-b-2 ${
                  activeTab === 'days'
                    ? 'border-zen-red text-zen-red'
                    : 'border-transparent text-zen-muted hover:text-zen-ink'
                }`}
              >
                <CalendarDays className="w-4 h-4" />
                Дни
              </button>
            </nav>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {activeTab === 'text' ? <TextTab /> : <DaysTab />}
      </main>
    </div>
  );
}
