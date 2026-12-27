import { useEffect, useRef, useState } from 'react';
import { capabilityLayers } from '../data/portfolio';
import { buildLayersScene, type LayersSceneController } from '../three/layersScene';
import { ThreeCanvas } from './ThreeCanvas';

export function ExpertiseSection() {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const controllerRef = useRef<LayersSceneController | null>(null);
  const activeLayer = capabilityLayers[selectedIndex] ?? capabilityLayers[0];

  useEffect(() => {
    controllerRef.current?.setActiveIndex(selectedIndex);
  }, [selectedIndex]);

  return (
    <section
      id="expertise"
      aria-labelledby="expertise-heading"
      className="border-b border-[#1a222e] py-20 lg:py-28"
    >
      <div className="mx-auto max-w-[1280px] px-6">
        <div className="max-w-2xl">
          <p className="font-mono-tabular text-xs text-[#2dd4bf]">02. Engineering Expertise</p>
          <h2
            id="expertise-heading"
            className="mt-3 font-display text-[clamp(1.9rem,3.3vw,2.9rem)] font-semibold leading-[1.08] tracking-tight text-[#f2f5f8]"
          >
            Four connected layers from screen to silicon.
          </h2>
        </div>

        <div className="mt-12 grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12">
          {/* Interactive 3D Stacked Architecture Scene */}
          <div className="flex flex-col overflow-hidden rounded-2xl border border-[#1a222e] bg-[#0b0f14] lg:col-span-5">
            <div className="aspect-[4/3] w-full flex-1 lg:aspect-auto lg:min-h-[360px]">
              <ThreeCanvas
                ariaLabel="Interactive 3D stacked architecture showing Product Interfaces, Backend Platforms, Realtime Systems, and AI plus Hardware"
                fallbackVariant="layers"
                buildScene={(renderer) => buildLayersScene(renderer)}
                onControllerReady={(ctrl) => {
                  controllerRef.current = ctrl as unknown as LayersSceneController;
                  controllerRef.current.setActiveIndex(selectedIndex);
                }}
                className="h-full w-full"
              />
            </div>
            <div className="border-t border-[#1a222e] bg-[#070a0f] px-5 py-3 font-mono-tabular text-[11px] text-[#687484]">
              Active layer: {activeLayer.index}. {activeLayer.title}
            </div>
          </div>

          {/* Interactive Layer Selector + Details */}
          <div className="flex flex-col gap-6 lg:col-span-7">
            <div
              role="tablist"
              aria-label="Engineering capability layers"
              className="grid grid-cols-1 gap-3 sm:grid-cols-2"
            >
              {capabilityLayers.map((layer, idx) => {
                const isSelected = idx === selectedIndex;
                return (
                  <button
                    key={layer.id}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onMouseEnter={() => setSelectedIndex(idx)}
                    onFocus={() => setSelectedIndex(idx)}
                    onClick={() => setSelectedIndex(idx)}
                    className={`flex flex-col rounded-xl border p-4 text-left transition-colors duration-150 ${
                      isSelected
                        ? 'border-[#2dd4bf]/70 bg-[#101822] text-[#f2f5f8]'
                        : 'border-[#1a222e] bg-[#0b0f14] text-[#9aa6b5] hover:border-[#263242] hover:text-[#f2f5f8]'
                    }`}
                  >
                    <span
                      className={`font-mono-tabular text-xs ${
                        isSelected ? 'text-[#2dd4bf]' : 'text-[#687484]'
                      }`}
                    >
                      {layer.index}. {layer.ownership}
                    </span>
                    <span className="mt-1.5 font-display text-lg font-medium">
                      {layer.title}
                    </span>
                  </button>
                );
              })}
            </div>

            <div
              role="tabpanel"
              className="flex flex-1 flex-col justify-between rounded-xl border border-[#1a222e] bg-[#0b0f14] p-7"
            >
              <div>
                <p className="font-mono-tabular text-xs text-[#2dd4bf]">
                  {activeLayer.index}. {activeLayer.ownership}
                </p>
                <h3 className="mt-2 font-display text-2xl font-semibold text-[#f2f5f8]">
                  {activeLayer.title}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-[#9aa6b5] sm:text-base">
                  {activeLayer.summary}
                </p>

                <ul className="mt-6 space-y-2.5 border-t border-[#1a222e] pt-5 text-sm text-[#cbd5e1]">
                  {activeLayer.deliverables.map((item, idx) => (
                    <li key={item} className="flex items-baseline gap-3">
                      <span className="font-mono-tabular text-xs text-[#2dd4bf]">
                        0{idx + 1}.
                      </span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <p className="mt-6 border-t border-[#1a222e] pt-4 font-mono-tabular text-xs text-[#687484]">
                {activeLayer.stack.join(' · ')}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
