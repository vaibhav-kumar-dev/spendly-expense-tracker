import { lazy, Suspense, useRef, useState } from 'react';
import { useReducedMotion } from 'motion/react';
import { useActiveInView } from '../../hooks/useInView';
import { hasWebGL } from '../../lib/webgl';
import { ErrorBoundary } from '../ui/ErrorBoundary';
import { CssCoin } from '../ui/CssCoin';

const MiniCoinScene = lazy(() => import('./MiniCoinScene'));

/** A small spinning 3D coin (empty states). Falls back to the CSS coin without WebGL. */
export function MiniCoin({ className = 'size-28' }: { className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const active = useActiveInView(ref);
  const reduced = !!useReducedMotion();
  const [ready, setReady] = useState(false);
  const [supported] = useState(hasWebGL);

  return (
    <div ref={ref} className={`relative ${className}`} aria-hidden>
      <div className={`absolute inset-0 grid place-items-center transition-opacity duration-500 ${ready ? 'opacity-0' : 'opacity-100'}`}>
        <CssCoin className="size-14" />
      </div>
      {supported && (
        <ErrorBoundary fallback={null}>
          <Suspense fallback={null}>
            <div className={`absolute inset-0 transition-opacity duration-500 ${ready ? 'opacity-100' : 'opacity-0'}`}>
              <MiniCoinScene active={active} reduced={reduced} onReady={() => setReady(true)} />
            </div>
          </Suspense>
        </ErrorBoundary>
      )}
    </div>
  );
}
