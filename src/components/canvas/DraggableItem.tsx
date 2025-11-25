import React from 'react';
import { useDraggable } from '@dnd-kit/core';
import { cn } from '@/lib/utils';
import { WorldItem, useWorldStore } from '@/store/world-store';
import { Crosshair, Sword, Target, Box } from 'lucide-react';


interface DraggableItemProps {
    item: WorldItem;
}

export function DraggableItem({ item }: DraggableItemProps) {
    const { activeSceneId, setActiveScene, selectedItemId, setSelectedItem } = useWorldStore();
    const isSelected = selectedItemId === item.id;

    const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
        id: item.id,
        data: {
            type: 'canvas-item',
            item,
        },
    });

    const style = transform ? {
        transform: `translate3d(${transform.x}px, ${transform.y}px, 0)`,
    } : undefined;

    const handleDoubleClick = (e: React.MouseEvent) => {
        e.stopPropagation();
        if (item.linkedSceneId) {
            setActiveScene(item.linkedSceneId);
        }
    };

    const renderContent = () => {
        if (item.content.startsWith('url')) {
            return null; // Handled by backgroundImage
        }
        if (item.content.startsWith('icon:')) {
            const iconName = item.content.split(':')[1];
            switch (iconName) {
                case 'gun': return <Crosshair className="w-12 h-12 text-foreground" />;
                case 'sword': return <Sword className="w-12 h-12 text-foreground" />;
                case 'bow': return <Target className="w-12 h-12 text-foreground" />;
                default: return <Box className="w-12 h-12 text-foreground" />;
            }
        }
        return <span className="text-xs font-bold text-white drop-shadow-md pointer-events-none select-none">{item.label}</span>;
    };

    return (
        <div
            ref={setNodeRef}
            className={cn(
                "w-24 h-24 shadow-lg flex items-center justify-center cursor-grab active:cursor-grabbing overflow-hidden bg-card border-2 border-border",
                item.type === 'character' ? "rounded-full" : "rounded-md",
                item.linkedSceneId && "border-4 border-purple-500 hover:border-purple-400", // Visual cue for portals
                !item.content.startsWith('url') && !item.content.startsWith('icon:') && (item.content.startsWith('bg-') ? item.content : 'bg-primary'),
                isDragging && "z-50 scale-110 shadow-xl ring-2 ring-primary",
                isSelected && "ring-2 ring-primary ring-offset-2 ring-offset-black"
            )}
            style={{
                ...style,
                left: item.position.x,
                top: item.position.y,
                position: 'absolute',
                backgroundImage: item.content.startsWith('url') ? item.content : undefined,
                backgroundSize: 'cover',
                backgroundPosition: 'center',
            }}
            {...listeners}
            {...attributes}
            onClick={(e) => {
                e.stopPropagation();
                setSelectedItem(item.id);
            }}
            onDoubleClick={handleDoubleClick}
            title={item.linkedSceneId ? "Double-click to enter scene" : item.label}
        >
            {renderContent()}
            {item.linkedSceneId && (
                <div className="absolute inset-0 flex items-center justify-center bg-black/20 pointer-events-none">
                    <span className="text-[10px] font-bold text-white bg-black/50 px-1 rounded uppercase tracking-wider">Portal</span>
                </div>
            )}
        </div>
    );
}
