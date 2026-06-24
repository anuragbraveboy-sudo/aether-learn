import { useMemo } from 'react';
import { useStore } from '../store/useStore';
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
    <div className="relative w-full h-full bg-[var(--color-bg-darker)]/45 overflow-hidden rounded-lg border border-[var(--color-accent-subtle)] shadow-md flex items-center justify-center transition-all duration-300">
      
      {!topicData ? (
        <div className="absolute inset-0 flex items-center justify-center text-[var(--color-accent-secondary)] opacity-60 z-10 pointer-events-none text-sm font-medium">
          Initialize a learning vector to begin.
        </div>
      ) : (
        renderEngine()
      )}
      
      {/* Floating Canvas Controls */}
      <div className="absolute bottom-4 right-4 flex gap-2 z-10">
        <button 
          onClick={() => window.dispatchEvent(new CustomEvent('canvas-zoom', { detail: 'in' }))}
          className="p-2 rounded-lg bg-[var(--color-bg-panel)] border border-[var(--color-accent-subtle)] text-[var(--color-accent-secondary)] hover:bg-[var(--color-bg-darker)] hover:text-[var(--color-accent-primary)] transition-colors cursor-pointer shadow-sm"
          title="Zoom In"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0zM10 7v3m0 0v3m0-3h3m-3 0H7" />
          </svg>
        </button>
        <button 
          onClick={() => window.dispatchEvent(new CustomEvent('canvas-zoom', { detail: 'out' }))}
          className="p-2 rounded-lg bg-[var(--color-bg-panel)] border border-[var(--color-accent-subtle)] text-[var(--color-accent-secondary)] hover:bg-[var(--color-bg-darker)] hover:text-[var(--color-accent-primary)] transition-colors cursor-pointer shadow-sm"
          title="Zoom Out"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0113 0zM13 10H7" />
          </svg>
        </button>
      </div>
      
      {/* Domain Indicator */}
      <div className="absolute top-4 left-4 z-10 pointer-events-none">
        <span className="px-3 py-1 rounded border border-[var(--color-accent-subtle)] bg-[var(--color-bg-panel)]/80 text-[var(--color-accent-secondary)] text-[10px] tracking-wider font-semibold uppercase shadow-sm">
          {activeDomain} Canvas
        </span>
      </div>
    </div>
  );
}
