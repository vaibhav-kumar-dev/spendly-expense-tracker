import { lazy, Suspense, useRef, useState } from 'react';
import { useReducedMotion } from 'motion/react';
import { useActiveInView } from '../../hooks/useInView';
import { useMediaQuery } from '../../hooks/useMediaQuery';
import { hasWebGL } from '../../lib/webgl';
import { useTheme } from '../../state/theme';
import { ErrorBoundary } from '../ui/ErrorBoundary';
import { CoinFallback } from './CoinFallback';

// three.js + react-three-fiber live in this lazy chunk, so the dashboard paints first.
const MoneyScene = lazy(() => import('./MoneyScene'));

/** The signature coin-stack + debit-card scene, with a static illustration until WebGL is ready. */
export function Hero3D({ className = '' }: { className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const active = useActiveInView(ref);
  const reduced = !!useReducedMotion();
  const phone = useMediaQuery('(max-width: 640px)');
  const { theme } = useTheme();
  const [ready, setReady] = useState(false);
  const [supported] = useState(hasWebGL);

  return (
    <div ref={ref} className={`relative ${className}`} aria-hidden>
      <div className={`absolute inset-0 grid place-items-center p-6 transition-opacity duration-700 ${ready ? 'opacity-0' : 'opacity-100'}`}>
        <CoinFallback className="h-full max-h-80 w-full max-w-md" />
      </div>
      {supported && (
        <ErrorBoundary fallback={null}>
          <Suspense fallback={null}>
            <div className={`absolute inset-0 transition-opacity duration-700 ${ready ? 'opacity-100' : 'opacity-0'}`}>
              <MoneyScene active={active} reduced={reduced} dark={theme === 'dark'} phone={phone} onReady={() => setReady(true)} />
            </div>
          </Suspense>
        </ErrorBoundary>
      )}
    </div>
  );
}
