import { useEffect, useRef, useState } from 'react';
import type * as THREE from 'three';
import {
  createAfterDrawScheduler,
  createConfiguredRenderer,
  detectSoftwareGl,
  hasWebGLSupport,
} from '../three/webglUtils';
import { FallbackVisual } from './FallbackVisuals';

interface CanvasControllerBase {
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  update: (
    delta: number,
    elapsed: number,
    pointer: { x: number; y: number },
    scrollProgress: number,
  ) => void;
  dispose: () => void;
}

interface ThreeCanvasProps {
  className?: string;
  ariaLabel: string;
  fallbackVariant: 'hero' | 'monika-ai' | 'neosis' | 'candyrobot' | 'layers';
  eager?: boolean;
  scrollProgressRef?: React.RefObject<number>;
  buildScene: (
    renderer: THREE.WebGLRenderer,
    isCompact: boolean,
  ) => CanvasControllerBase;
  activeLayerIndex?: number;
  onLayerSceneReady?: (setLayer: (idx: number) => void) => void;
  onControllerReady?: (controller: CanvasControllerBase) => void;
}

export function ThreeCanvas({
  className = '',
  ariaLabel,
  fallbackVariant,
  eager = false,
  scrollProgressRef,
  buildScene,
  onControllerReady,
}: ThreeCanvasProps) {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const mountRef = useRef<HTMLDivElement>(null);
  const buildSceneRef = useRef(buildScene);
  const readyCbRef = useRef(onControllerReady);
  buildSceneRef.current = buildScene;
  readyCbRef.current = onControllerReady;

  const [shouldInit, setShouldInit] = useState(eager);
  const [webglState, setWebglState] = useState<'loading' | 'ready' | 'fallback'>(() =>
    hasWebGLSupport() ? 'loading' : 'fallback',
  );

  useEffect(() => {
    if (shouldInit) return;
    const wrapper = wrapperRef.current;
    if (!wrapper) return;
    if (typeof IntersectionObserver === 'undefined') {
      setShouldInit(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setShouldInit(true);
          observer.disconnect();
        }
      },
      { rootMargin: '240px 0px' },
    );
    observer.observe(wrapper);
    return () => observer.disconnect();
  }, [shouldInit]);

  useEffect(() => {
    if (!shouldInit) return;
    if (!hasWebGLSupport()) {
      setWebglState('fallback');
      return;
    }

    const mount = mountRef.current;
    const wrapper = wrapperRef.current;
    if (!mount || !wrapper) return;

    const isSoftwareGl = detectSoftwareGl();
    const isFinePointer =
      typeof window.matchMedia === 'function'
        ? window.matchMedia('(pointer: fine)').matches
        : true;
    const reducedMotion =
      typeof window.matchMedia === 'function'
        ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
        : false;
    const isCompact = window.innerWidth < 768;

    let renderer: THREE.WebGLRenderer;
    let controller: CanvasControllerBase;
    try {
      const rect = wrapper.getBoundingClientRect();
      const width = Math.max(240, Math.floor(rect.width));
      const height = Math.max(180, Math.floor(rect.height));

      renderer = createConfiguredRenderer(width, height, isSoftwareGl);
      renderer.domElement.style.width = '100%';
      renderer.domElement.style.height = '100%';
      renderer.domElement.style.display = 'block';
      mount.innerHTML = '';
      mount.appendChild(renderer.domElement);

      controller = buildSceneRef.current(renderer, isCompact);
      controller.camera.aspect = width / height;
      controller.camera.updateProjectionMatrix();

      if (!isSoftwareGl) {
        renderer.compile(controller.scene, controller.camera);
      }

      readyCbRef.current?.(controller);
      setWebglState('ready');
    } catch {
      setWebglState('fallback');
      return;
    }

    const pointer = { x: 0, y: 0 };
    const onPointerMove = (e: PointerEvent) => {
      if (!isFinePointer || reducedMotion) return;
      const rect = wrapper.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const ny = -(((e.clientY - rect.top) / rect.height) * 2 - 1);
      pointer.x = Math.max(-1, Math.min(1, nx));
      pointer.y = Math.max(-1, Math.min(1, ny));
    };

    const onPointerLeave = () => {
      pointer.x = 0;
      pointer.y = 0;
    };

    if (isFinePointer && !reducedMotion) {
      window.addEventListener('pointermove', onPointerMove, { passive: true });
      wrapper.addEventListener('pointerleave', onPointerLeave, { passive: true });
    }

    let inView = true;
    const io = new IntersectionObserver(
      (entries) => {
        inView = entries[0]?.isIntersecting ?? true;
        if (inView && !running && !reducedMotion && !disposed) {
          scheduleNext();
        }
      },
      { rootMargin: '120px 0px' },
    );
    io.observe(wrapper);

    const initRect = wrapper.getBoundingClientRect();
    let lastW = Math.max(200, Math.floor(initRect.width));
    let lastH = Math.max(160, Math.floor(initRect.height));
    const resizeObserver = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (!entry) return;
      const w = Math.max(200, Math.floor(entry.contentRect.width));
      const h = Math.max(160, Math.floor(entry.contentRect.height));
      if (w === lastW && h === lastH) return;
      lastW = w;
      lastH = h;
      renderer.setSize(w, h, false);
      controller.camera.aspect = w / h;
      controller.camera.updateProjectionMatrix();
      if (reducedMotion) {
        renderer.render(controller.scene, controller.camera);
      }
    });
    resizeObserver.observe(wrapper);

    let rafId = 0;
    let timerId = 0;
    let disposed = false;
    let running = false;
    let lastTime = performance.now();
    const startTime = lastTime;

    const afterDraw = createAfterDrawScheduler(renderer, (id) => {
      timerId = id;
    });

    const renderFrame = (now: number) => {
      if (disposed) return;
      const delta = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;
      const elapsed = (now - startTime) / 1000;
      const scrollVal = scrollProgressRef?.current ?? 0;

      controller.update(delta, elapsed, pointer, scrollVal);
      renderer.render(controller.scene, controller.camera);
    };

    const tick = () => {
      if (disposed || !inView) {
        running = false;
        return;
      }
      renderFrame(performance.now());
      if (reducedMotion) {
        running = false;
        return;
      }
      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const scheduleNext = () => {
      if (running || disposed) return;
      running = true;
      if (isSoftwareGl) {
        timerId = window.setTimeout(tick, 16);
      } else {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    // Always render initial crisp frame immediately
    renderFrame(performance.now());
    if (!reducedMotion) {
      scheduleNext();
    }

    return () => {
      disposed = true;
      running = false;
      window.cancelAnimationFrame(rafId);
      window.clearTimeout(timerId);
      io.disconnect();
      resizeObserver.disconnect();
      window.removeEventListener('pointermove', onPointerMove);
      wrapper.removeEventListener('pointerleave', onPointerLeave);
      controller.dispose();
      renderer.dispose();
      mount.innerHTML = '';
    };
  }, [shouldInit, scrollProgressRef]);

  return (
    <div
      ref={wrapperRef}
      role="img"
      aria-label={ariaLabel}
      data-webgl={webglState}
      className={`relative overflow-hidden ${className}`}
    >
      <div
        ref={mountRef}
        className={`h-full w-full ${webglState === 'fallback' ? 'hidden' : 'block'}`}
      />
      {webglState === 'fallback' && <FallbackVisual variant={fallbackVariant} />}
    </div>
  );
}
