"use client";

import React, { useState } from 'react';
import {
  DndContext,
  DragOverlay,
  useSensor,
  useSensors,
  PointerSensor,
  DragStartEvent,
  DragEndEvent,
  DragOverEvent
} from '@dnd-kit/core';
import { AssetSidebar, AssetType } from '@/components/sidebar/AssetSidebar';
import { SettingsSidebar } from '@/components/sidebar/SettingsSidebar';
import { SimulationPanel } from '@/components/simulation/SimulationPanel';
import { WorldCanvas } from '@/components/canvas/WorldCanvas';
import { useWorldStore, WorldItem } from '@/store/world-store';
import { Users, Box, Image as ImageIcon, Crosshair, Sword, Target } from 'lucide-react';
import { cn } from '@/lib/utils';

export default function Home() {
  const [activeId, setActiveId] = useState<string | null>(null);
  const [activeDragItem, setActiveDragItem] = useState<any>(null);

  const {
    activeSceneId,
    addScene,
    addItemToScene,
    updateItem,
    setActiveScene
  } = useWorldStore();

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    })
  );

  const handleDragStart = (event: DragStartEvent) => {
    const { active } = event;
    setActiveId(active.id as string);
    setActiveDragItem(active.data.current);
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;

    setActiveId(null);
    setActiveDragItem(null);

    // if (!over) return; // Allow dropping anywhere to update position based on delta

    const activeData = active.data.current;

    // Moving an item already on the canvas
    if (activeData?.type === 'canvas-item') {
      const item = activeData.item;
      if (activeSceneId) {
        updateItem(activeSceneId, item.id, {
          position: {
            x: item.position.x + event.delta.x,
            y: item.position.y + event.delta.y,
          },
        });
      }
    }

    // Moving a Scene Node on the World Map
    if (activeData?.type === 'scene-node') {
      const scene = activeData.scene;
      const { updateScenePosition } = useWorldStore.getState(); // Access store directly or via hook if available
      updateScenePosition(scene.id, {
        x: scene.position.x + event.delta.x,
        y: scene.position.y + event.delta.y,
      });
    }
  };

  const [rightPanelTab, setRightPanelTab] = useState<'settings' | 'simulation'>('settings');

  return (
    <DndContext
      sensors={sensors}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
    >
      <main className="flex h-screen w-full bg-background overflow-hidden">
        <AssetSidebar />

        <WorldCanvas />

        {/* Right Panel */}
        <div className="w-80 h-full flex flex-col border-l border-border bg-card z-10 shadow-xl">
          <div className="flex border-b border-border">
            <button
              onClick={() => setRightPanelTab('settings')}
              className={cn(
                "flex-1 py-3 text-sm font-medium transition-colors",
                rightPanelTab === 'settings'
                  ? "bg-secondary text-foreground border-b-2 border-primary"
                  : "text-muted-foreground hover:text-foreground hover:bg-secondary/50"
              )}
            >
              Settings
            </button>
            <button
              onClick={() => setRightPanelTab('simulation')}
              className={cn(
                "flex-1 py-3 text-sm font-medium transition-colors",
                rightPanelTab === 'simulation'
                  ? "bg-secondary text-foreground border-b-2 border-primary"
                  : "text-muted-foreground hover:text-foreground hover:bg-secondary/50"
              )}
            >
              Simulation
            </button>
          </div>

          <div className="flex-1 overflow-hidden">
            {rightPanelTab === 'settings' ? <SettingsSidebar /> : <SimulationPanel />}
          </div>
        </div>
      </main>

      <DragOverlay>
        {activeId ? (
          <div className={cn(
            "p-3 rounded-lg border border-border bg-secondary shadow-2xl cursor-grabbing opacity-80",
            activeDragItem?.asset?.type === 'background' ? "w-32 h-20" : "w-24 h-24 flex items-center justify-center"
          )}>
            {activeDragItem?.type === 'sidebar-item' ? (
              activeDragItem.asset.type === 'background' ? (
                <div className="w-full h-full rounded bg-cover" style={{ background: activeDragItem.asset.content }} />
              ) : (
                <div className={cn(
                  "w-full h-full flex items-center justify-center bg-card border-2 border-border",
                  activeDragItem.asset.type === 'character' ? "rounded-full" : "rounded-md",
                  !activeDragItem.asset.content.startsWith('url') && !activeDragItem.asset.content.startsWith('icon:') && activeDragItem.asset.content
                )}>
                  {activeDragItem.asset.content.startsWith('icon:') && (
                    activeDragItem.asset.content === 'icon:gun' ? <Crosshair className="w-12 h-12" /> :
                      activeDragItem.asset.content === 'icon:sword' ? <Sword className="w-12 h-12" /> :
                        activeDragItem.asset.content === 'icon:bow' ? <Target className="w-12 h-12" /> : null
                  )}
                </div>
              )
            ) : (
              <div className={cn(
                "w-full h-full flex items-center justify-center bg-card border-2 border-border",
                activeDragItem?.item?.type === 'character' ? "rounded-full" : "rounded-md",
                !activeDragItem?.item?.content.startsWith('url') && !activeDragItem?.item?.content.startsWith('icon:') && activeDragItem?.item?.content
              )}
                style={{
                  backgroundImage: activeDragItem?.item?.content.startsWith('url') ? activeDragItem.item.content : undefined,
                  backgroundSize: 'cover',
                  backgroundPosition: 'center',
                }}
              >
                {activeDragItem?.item?.content.startsWith('icon:') && (
                  activeDragItem.item.content === 'icon:gun' ? <Crosshair className="w-12 h-12" /> :
                    activeDragItem.item.content === 'icon:sword' ? <Sword className="w-12 h-12" /> :
                      activeDragItem.item.content === 'icon:bow' ? <Target className="w-12 h-12" /> : null
                )}
              </div>
            )}
          </div>
        ) : null}
      </DragOverlay>
    </DndContext>
  );
}
