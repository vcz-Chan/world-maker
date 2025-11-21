import React from 'react';
import { useDroppable } from '@dnd-kit/core';
import { useWorldStore } from '@/store/world-store';
import { DraggableItem } from './DraggableItem';
import { cn } from '@/lib/utils';

export function WorldCanvas() {
    const { setNodeRef } = useDroppable({
        id: 'world-canvas',
    });

    const { scenes, activeSceneId, setActiveScene, setSelectedItem } = useWorldStore();

    const activeScene = scenes.find(s => s.id === activeSceneId);
    const items = activeScene?.items || [];
    const background = activeScene?.background || null;

    return (
        <div
            ref={setNodeRef}
            onClick={() => {
                // Clicking canvas background deselects item but keeps scene active
                setSelectedItem(null);
            }}
            className={cn(
                "flex-1 h-full relative overflow-hidden transition-all duration-500 bg-cover bg-center",
                !background && "bg-neutral-900"
            )}
            style={{
                backgroundImage: background ? background : undefined,
            }}
        >
            {/* Grid overlay for better placement feel */}
            <div className="absolute inset-0 opacity-10 pointer-events-none"
                style={{ backgroundImage: 'radial-gradient(#fff 1px, transparent 1px)', backgroundSize: '20px 20px' }}
            />

            {/* Summoning Circle / Staging Area */}
            {activeScene && (
                <div className="absolute bottom-8 left-1/2 -translate-x-1/2 w-32 h-32 rounded-full border-2 border-dashed border-primary/50 bg-primary/5 flex items-center justify-center pointer-events-none animate-pulse">
                    <span className="text-[10px] text-primary/50 font-mono uppercase tracking-widest">Summon</span>
                </div>
            )}

            {items.map((item) => (
                <DraggableItem key={item.id} item={item} />
            ))}

            {!activeScene && (
                <div className="absolute inset-0 flex items-center justify-center text-muted-foreground pointer-events-none">
                    <p>Select or create a scene from the sidebar</p>
                </div>
            )}

            {activeScene && items.length === 0 && (
                <div className="absolute inset-0 flex items-center justify-center text-muted-foreground pointer-events-none">
                    <p>Drag items here to build your scene</p>
                </div>
            )}
        </div>
    );
}
