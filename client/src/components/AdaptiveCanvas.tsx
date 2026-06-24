import React, { useMemo } from 'react';
import { useStore } from '../store/useStore';
import { motion } from 'framer-motion';
import Network3D from './visualizations/Network3D';
import PhysicsEngine from './visualizations/PhysicsEngine';
import MLEngine from './visualizations/MLEngine';
import CSEngine from './visualizations/CSEngine';
import BiologyEngine from './visualizations/BiologyEngine';
import ChemistryEngine from './visualizations/ChemistryEngine';

export default function AdaptiveCanvas() {
  const store = useStore();
  const topicData = store.topicData;
  const domain = topicData?.domain || 'generic';

  const activeDomain = useMemo(() => domain, [domain]);

  const renderEngine = () => {
    switch (activeDomain) {
      case 'physics': return <PhysicsEngine data={topicData} />;
      case 'ai': return <MLEngine data={topicData} />;
      case 'cs': return <CSEngine data={topicData} />;
      case 'biology': return <BiologyEngine data={topicData} />;
      case 'chemistry': return <ChemistryEngine data={topicData} />;
      default: return <Network3D domain={activeDomain} data={topicData} />;
    }
  };

  return (
    <div className="relative w-full h-full bg-[#050505] overflow-hidden rounded-2xl border border-white/5 shadow-panel">
      
      {!topicData ? (
        <div className="absolute inset-0 flex items-center justify-center text-accent-secondary opacity-50 z-10 pointer-events-none">
          Initialize a learning vector to begin.
        </div>
      ) : (
        renderEngine()
      )}
      
      {/* Floating Canvas Controls */}
      <div className="absolute bottom-4 right-4 flex gap-2 z-10 pointer-events-none">
        <button className="p-2 rounded-lg bg-white/5 border border-white/10 text-white/50 hover:bg-white/10 hover:text-white transition-colors pointer-events-auto backdrop-blur-md">
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0zM10 7v3m0 0v3m0-3h3m-3 0H7" />
          </svg>
        </button>
        <button className="p-2 rounded-lg bg-white/5 border border-white/10 text-white/50 hover:bg-white/10 hover:text-white transition-colors pointer-events-auto backdrop-blur-md">
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0zM13 10H7" />
          </svg>
        </button>
      </div>
      
      {/* Domain Indicator */}
      <div className="absolute top-4 left-4 z-10 pointer-events-none">
        <span className="px-3 py-1.5 rounded-xl text-[10px] tracking-wide font-medium border border-white/10 bg-white/5 backdrop-blur-md text-white/80 uppercase">
          {activeDomain} Canvas
        </span>
      </div>
    </div>
  );
}
