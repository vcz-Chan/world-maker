import React from 'react';
import { useDraggable } from '@dnd-kit/core';
import { cn } from '@/lib/utils';
import { Scene, useWorldStore } from '@/store/world-store';
import { MapPin } from 'lucide-react';

interface SceneNodeProps {
    scene: Scene;
}

export function SceneNode({ scene }: SceneNodeProps) {
    const { setActiveScene, setConnectingSourceId } = useWorldStore();

    const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
        id: scene.id,
        data: {
            type: 'scene-node',
            scene,
        },
    });

    const style = transform ? {
        transform: `translate3d(${transform.x}px, ${transform.y}px, 0)`,
    } : undefined;

    const handleDoubleClick = (e: React.MouseEvent) => {
        e.stopPropagation();
        setActiveScene(scene.id);
    };

    const handleConnectionStart = (e: React.MouseEvent) => {
        e.stopPropagation();
        e.preventDefault(); // Prevent text selection
        setConnectingSourceId(scene.id);
    };

    return (
        <div
            ref={setNodeRef}
            className={cn(
                "w-48 h-32 rounded-lg shadow-xl flex flex-col cursor-grab active:cursor-grabbing overflow-hidden bg-card border-2 border-border group hover:border-primary transition-colors relative",
                isDragging && "z-50 scale-105 shadow-2xl ring-2 ring-primary opacity-90"
            )}
            style={{
                ...style,
                left: scene.position.x,
                top: scene.position.y,
                position: 'absolute',
            }}
            {...listeners}
            {...attributes}
            onDoubleClick={handleDoubleClick}
            title="Double-click to enter scene"
        >
            {/* Connection Handle (Right Side) */}
            <div
                className="absolute -right-3 top-1/2 -translate-y-1/2 w-6 h-6 bg-primary rounded-full border-2 border-white shadow-md cursor-crosshair flex items-center justify-center hover:scale-110 transition-transform z-50"
                onMouseDown={handleConnectionStart}
                title="Drag to connect"
            >
                <div className="w-2 h-2 bg-white rounded-full" />
            </div>

            {/* Header / Label */}
            <div className="bg-secondary/90 p-2 border-b border-border flex items-center gap-2">
                <MapPin className="w-4 h-4 text-primary" />
                <span className="text-xs font-bold truncate">{scene.label}</span>
            </div>

            {/* Thumbnail */}
            <div
                className="flex-1 bg-cover bg-center relative"
                style={{ backgroundImage: scene.background.startsWith('url') ? scene.background : undefined }}
            >
                {!scene.background.startsWith('url') && (
                    <div className={cn("w-full h-full", scene.background)} />
                )}

                {/* Overlay on hover */}
                <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors" />
            </div>
        </div>
    );
}
