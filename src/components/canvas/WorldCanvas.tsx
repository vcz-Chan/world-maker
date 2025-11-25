
import React from 'react';
import { useDroppable } from '@dnd-kit/core';
import { useWorldStore } from '@/store/world-store';
import { DraggableItem } from './DraggableItem';
import { SceneNode } from './SceneNode';
import { cn } from '@/lib/utils';
import { ArrowLeft, Map } from 'lucide-react';

export function WorldCanvas() {
    const { activeSceneId, scenes, setActiveScene, setSelectedItem, connectingSourceId, setConnectingSourceId, connectScenes } = useWorldStore();
    const { setNodeRef } = useDroppable({
        id: 'canvas-droppable',
    });

    const activeScene = scenes.find(s => s.id === activeSceneId);
    const items = activeScene?.items || [];

    // Connection Dragging State
    const [mousePos, setMousePos] = React.useState({ x: 0, y: 0 });

    const handleMouseMove = (e: React.MouseEvent) => {
        if (connectingSourceId) {
            // Update mouse position relative to the canvas container
            // We need to subtract the sidebar width if we want exact coordinates, 
            // but since the canvas is relative, e.nativeEvent.offsetX/Y might be better if target is canvas
            // However, dragging over nodes might mess up target.
            // Let's use clientX/Y and subtract offset.
            // For simplicity in this PoC, let's assume full screen minus sidebar.
            // Actually, simpler: just use e.clientX/Y and map to canvas space if possible.
            // But our nodes use absolute positioning (x,y) which are likely relative to the container.
            // Let's try to get the container bounds.
            const container = e.currentTarget.getBoundingClientRect();
            setMousePos({
                x: e.clientX - container.left,
                y: e.clientY - container.top
            });
        }
    };

    const handleMouseUp = (e: React.MouseEvent) => {
        if (connectingSourceId) {
            // Check if we dropped on a scene node
            // The drop target logic is a bit complex with just mouseUp if we don't have the target ID easily.
            // But we can check if the mouse is over a scene node.
            // Alternatively, SceneNode could handle onMouseUp?
            // Let's try to find a scene under the mouse.
            // Since we have the scenes and their positions/sizes (w-48 h-32 = 192x128), we can do a hit test.
            const container = e.currentTarget.getBoundingClientRect();
            const x = e.clientX - container.left;
            const y = e.clientY - container.top;

            const targetScene = scenes.find(s =>
                s.id !== connectingSourceId &&
                x >= s.position.x && x <= s.position.x + 192 &&
                y >= s.position.y && y <= s.position.y + 128
            );

            if (targetScene) {
                connectScenes(connectingSourceId, targetScene.id);
            }

            setConnectingSourceId(null);
        }
    };

    // World Map Mode
    if (!activeSceneId) {
        return (
            <div
                className="flex-1 relative bg-neutral-900 overflow-hidden"
                onMouseMove={handleMouseMove}
                onMouseUp={handleMouseUp}
            >
                {/* Grid Background for Map */}
                <div className="absolute inset-0 opacity-20 pointer-events-none"
                    style={{
                        backgroundImage: 'radial-gradient(#444 1px, transparent 1px)',
                        backgroundSize: '20px 20px'
                    }}
                />

                <div className="absolute top-4 left-4 z-10 bg-card/80 backdrop-blur px-4 py-2 rounded-full border border-border shadow-sm flex items-center gap-2">
                    <Map className="w-4 h-4 text-primary" />
                    <span className="text-sm font-bold">World Map</span>
                </div>

                <div ref={setNodeRef} className="w-full h-full relative">
                    {/* Connections Layer (SVG) */}
                    <svg className="absolute inset-0 w-full h-full pointer-events-none z-0">
                        {/* Existing Connections */}
                        {scenes.map(scene =>
                            scene.connections.map(targetId => {
                                const target = scenes.find(s => s.id === targetId);
                                if (!target) return null;
                                // Draw from center to center? Or side to side?
                                // Center of node (192x128) is +96, +64
                                const x1 = scene.position.x + 96;
                                const y1 = scene.position.y + 64;
                                const x2 = target.position.x + 96;
                                const y2 = target.position.y + 64;
                                return (
                                    <line
                                        key={`${scene.id}-${target.id}`}
                                        x1={x1} y1={y1} x2={x2} y2={y2}
                                        stroke="#666"
                                        strokeWidth="2"
                                        strokeDasharray="5,5"
                                    />
                                );
                            })
                        )}

                        {/* Dragging Connection Line */}
                        {connectingSourceId && (
                            (() => {
                                const source = scenes.find(s => s.id === connectingSourceId);
                                if (!source) return null;
                                const x1 = source.position.x + 96;
                                const y1 = source.position.y + 64;
                                return (
                                    <line
                                        x1={x1} y1={y1} x2={mousePos.x} y2={mousePos.y}
                                        stroke="#3b82f6"
                                        strokeWidth="3"
                                        strokeLinecap="round"
                                    />
                                );
                            })()
                        )}
                    </svg>

                    {scenes.map(scene => (
                        <SceneNode key={scene.id} scene={scene} />
                    ))}
                    {scenes.length === 0 && (
                        <div className="absolute inset-0 flex items-center justify-center text-muted-foreground">
                            <p>No scenes yet. Click a background in the sidebar to create one.</p>
                        </div>
                    )}
                </div>
            </div>
        );
    }

    // Active Scene Mode
    return (
        <div className="flex-1 relative overflow-hidden">
            {/* Back to Map Button */}
            <button
                onClick={() => {
                    setActiveScene(null);
                    setSelectedItem(null); // Deselect any item when going back to map
                }}
                className="absolute top-4 left-4 z-50 bg-card/80 hover:bg-card backdrop-blur px-3 py-2 rounded-md border border-border shadow-sm flex items-center gap-2 transition-all hover:ring-2 hover:ring-primary"
            >
                <ArrowLeft className="w-4 h-4" />
                <span className="text-xs font-bold">Back to Map</span>
            </button>

            <div
                ref={setNodeRef}
                onClick={() => {
                    // Clicking canvas background deselects item but keeps scene active
                    setSelectedItem(null);
                }}
                className={cn(
                    "w-full h-full relative transition-colors duration-500",
                    activeScene?.background && !activeScene.background.startsWith('url') && activeScene.background
                )}
                style={{
                    backgroundImage: activeScene?.background && activeScene.background.startsWith('url') ? activeScene.background : undefined,
                    backgroundSize: 'cover',
                    backgroundPosition: 'center',
                }}
            >
                {/* Overlay for better visibility if needed */}
                <div className="absolute inset-0 bg-black/10 pointer-events-none" />

                {/* Grid overlay for better placement feel */}
                <div className="absolute inset-0 opacity-10 pointer-events-none"
                    style={{ backgroundImage: 'radial-gradient(#fff 1px, transparent 1px)', backgroundSize: '20px 20px' }}
                />

                {/* Summoning Circle / Staging Area */}
                <div className="absolute bottom-8 left-1/2 -translate-x-1/2 w-32 h-32 rounded-full border-2 border-dashed border-primary/50 bg-primary/5 flex items-center justify-center pointer-events-none animate-pulse">
                    <span className="text-[10px] text-primary/50 font-mono uppercase tracking-widest">Summon</span>
                </div>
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
        </div>
    );
}
