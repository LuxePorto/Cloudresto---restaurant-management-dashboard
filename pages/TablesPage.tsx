import React, { useState, useEffect, useRef, useMemo } from 'react';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Modal from '../components/ui/Modal';
import Input from '../components/ui/Input';
import { useData } from '../hooks/useData';
import { RestaurantTable, Area } from '../types';
import { Icons } from '../constants';
import ConfirmationModal from '../components/ui/ConfirmationModal';
import Toggle from '../components/ui/Toggle';

const TablesPage: React.FC = () => {
    const { tables, addTable, updateTable, deleteMultipleTables, areas, setToast, mergeTables, unmergeTables } = useData();
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    
    const [itemToEdit, setItemToEdit] = useState<RestaurantTable | null>(null);

    const [isQrModalOpen, setIsQrModalOpen] = useState(false);
    const [selectedTableForQr, setSelectedTableForQr] = useState<RestaurantTable | null>(null);
    const [activeAreaId, setActiveAreaId] = useState<string>(areas[0]?.id || '');
    const [isEditMode, setIsEditMode] = useState(false);

    // New state for multi-selection
    const [selectedTables, setSelectedTables] = useState<string[]>([]);
    const [isDeleteConfirmOpen, setIsDeleteConfirmOpen] = useState(false);
    const [isMergeConfirmOpen, setIsMergeConfirmOpen] = useState(false);


    // Drag and Drop State
    const [draggingTable, setDraggingTable] = useState<{ id: string, offsetX: number, offsetY: number } | null>(null);
    const floorPlanRef = useRef<HTMLDivElement>(null);
    const isDragging = useRef(false);

    useEffect(() => {
        if (!activeAreaId && areas.length > 0) {
            setActiveAreaId(areas[0].id);
        }
    }, [areas, activeAreaId]);

    useEffect(() => {
        if (!isEditMode) {
            setSelectedTables([]);
        }
    }, [isEditMode]);
    
    useEffect(() => {
        const handleMouseMove = (e: MouseEvent) => {
            if (!draggingTable || !floorPlanRef.current) return;
            isDragging.current = true;
            const floorRect = floorPlanRef.current.getBoundingClientRect();
            let newX = e.clientX - floorRect.left - draggingTable.offsetX;
            let newY = e.clientY - floorRect.top - draggingTable.offsetY;
            
            const tableEl = document.getElementById(`table-${draggingTable.id}`);
            if (tableEl) {
                 const tableWidth = tableEl.offsetWidth;
                 const tableHeight = tableEl.offsetHeight;
                 newX = Math.max(0, Math.min(newX, floorRect.width - tableWidth));
                 newY = Math.max(0, Math.min(newY, floorRect.height - tableHeight));
                tableEl.style.transform = `translate(${newX}px, ${newY}px)`;
            }
        };

        const handleMouseUp = () => {
            if (!draggingTable || !floorPlanRef.current) return;
            const tableEl = document.getElementById(`table-${draggingTable.id}`);
            if (tableEl) {
                const transform = tableEl.style.transform;
                const match = /translate\(([\d.]+)px, ([\d.]+)px\)/.exec(transform);
                if (match) {
                    const finalX = parseFloat(match[1]);
                    const finalY = parseFloat(match[2]);
                    const tableToUpdate = tables.find(t => t.id === draggingTable.id);
                    if (tableToUpdate && (tableToUpdate.x !== finalX || tableToUpdate.y !== finalY)) {
                        updateTable({ ...tableToUpdate, x: finalX, y: finalY });
                    }
                }
                tableEl.style.zIndex = '10';
            }
            setDraggingTable(null);
            setTimeout(() => { isDragging.current = false; }, 50);
        };
        
        if (draggingTable) {
            window.addEventListener('mousemove', handleMouseMove);
            window.addEventListener('mouseup', handleMouseUp);
        }

        return () => {
            window.removeEventListener('mousemove', handleMouseMove);
            window.removeEventListener('mouseup', handleMouseUp);
        };

    }, [draggingTable, tables, updateTable]);


    const openEditModal = (item: RestaurantTable) => {
        setItemToEdit(item);
        setIsEditModalOpen(true);
    };

    const closeEditModal = () => setIsEditModalOpen(false);

    const openQrModal = (table: RestaurantTable) => {
        setSelectedTableForQr(table);
        setIsQrModalOpen(true);
    };

    const handleEditSave = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        if (itemToEdit) {
            updateTable(itemToEdit);
            setToast('Table updated!');
        }
        closeEditModal();
    };

    const handleAddTable = (shape: 'square' | 'round') => {
        const areaTables = tables.filter(t => t.areaId === activeAreaId);
        const maxNum = areaTables.reduce((max, t) => {
            const num = parseInt(t.name.replace(/\D/g, ''));
            return isNaN(num) ? max : Math.max(max, num);
        }, 0);

        addTable({
            name: `T${maxNum + 1}`,
            capacity: 2,
            areaId: activeAreaId,
            shape: shape,
            x: 20,
            y: 20,
        });
    };

    const toggleTableSelection = (id: string) => {
        setSelectedTables(prev => 
            prev.includes(id) ? prev.filter(tId => tId !== id) : [...prev, id]
        );
    };

    const confirmDeleteSelected = () => {
        deleteMultipleTables(selectedTables);
        setSelectedTables([]);
        setIsDeleteConfirmOpen(false);
    };
    
    const confirmMergeSelected = () => {
        mergeTables(selectedTables);
        setSelectedTables([]);
        setIsMergeConfirmOpen(false);
    };

    const canMerge = useMemo(() => {
        if (selectedTables.length < 2) return false;
        const tablesToMerge = tables.filter(t => selectedTables.includes(t.id));
        return tablesToMerge.every(t => t.status === 'available' && !t.mergedId);
    }, [selectedTables, tables]);


    const TableComponent: React.FC<{ table: RestaurantTable }> = ({ table }) => {
        const isSelected = selectedTables.includes(table.id);
        const getStatusStyles = () => {
            switch (table.status) {
                case 'available': return 'bg-green-100 dark:bg-green-800 border-green-500';
                case 'occupied': return 'bg-red-100 dark:bg-red-800 border-red-500';
                case 'reserved': return 'bg-yellow-100 dark:bg-yellow-800 border-yellow-500';
            }
        };

        const handleMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
            if (!isEditMode) return;
            e.preventDefault();
            const target = e.currentTarget as HTMLDivElement;
            target.style.zIndex = '20';
            const rect = target.getBoundingClientRect();
            setDraggingTable({
                id: table.id,
                offsetX: e.clientX - rect.left,
                offsetY: e.clientY - rect.top,
            });
        };
        
        const handleClick = () => {
            if (isEditMode && !isDragging.current) {
                toggleTableSelection(table.id);
            }
        };

        const getHoverActions = () => {
            if (table.mergedId) {
                return <Button size="sm" variant="secondary" onClick={(e) => { e.stopPropagation(); unmergeTables(table.id); }}>Unmerge</Button>;
            }
            return (
                <div className="flex justify-center space-x-1">
                    <Button size="sm" variant="outline" onClick={(e) => { e.stopPropagation(); openQrModal(table); }} title="Get QR Code">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v.01M8 4v.01M4 4v.01M4 8v.01M4 12v.01M8 12v.01M12 12v.01M12 8v.01M16 4v.01M20 4v.01M20 8v.01M20 12v.01M20 16v.01M20 20v.01M16 20v.01M12 20v.01M8 20v.01M4 20v.01M4 16v.01M8 16v.01M12 16v.01M16 16v.01M16 12v.01M16 8v.01" /></svg>
                    </Button>
                    <Button size="sm" variant="secondary" onClick={(e) => { e.stopPropagation(); openEditModal(table); }} title="Edit Table">
                        <Icons.settings className="h-4 w-4" />
                    </Button>
                </div>
            );
        }

        return (
            <div
                id={`table-${table.id}`}
                onMouseDown={handleMouseDown}
                onClick={handleClick}
                style={{
                    transform: `translate(${table.x}px, ${table.y}px)`,
                    width: table.mergedId || (table.shape === 'square' && table.capacity > 4) ? '120px' : '80px',
                    height: '80px',
                }}
                className={`absolute p-2 border-2 text-center transition-all duration-200 flex flex-col items-center justify-center group
                    ${table.shape === 'round' && !table.mergedId ? 'rounded-full' : 'rounded-lg'}
                    ${getStatusStyles()}
                    ${isEditMode ? 'cursor-grab active:cursor-grabbing shadow-2xl' : 'shadow-lg'}
                    ${isSelected ? 'ring-4 ring-offset-2 ring-primary-500' : ''}
                `}
            >
                <div className="flex-grow flex flex-col justify-center items-center">
                    <span className="font-bold text-gray-800 dark:text-gray-100 group-hover:opacity-0 transition-opacity">{table.mergedId ? tables.filter(t => t.mergedId === table.mergedId).map(t => t.name).join(' + ') : table.name}</span>
                    <span className="text-xs text-gray-600 dark:text-gray-300 group-hover:opacity-0 transition-opacity">Seats: {table.mergedId ? tables.filter(t => t.mergedId === table.mergedId).reduce((sum, t) => sum + t.capacity, 0) : table.capacity}</span>
                </div>

                {!isEditMode && (
                    <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity bg-black/20 backdrop-blur-[2px] rounded-lg">
                        {getHoverActions()}
                    </div>
                )}
            </div>
        )
    };

    return (
        <div className="space-y-4">
             <Card>
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                    <h1 className="text-xl font-bold">Floor Plan Management</h1>
                    <div className="flex items-center space-x-4">
                         <div className="flex items-center space-x-2">
                             <span className={`text-sm font-medium ${isEditMode ? 'text-primary-600 dark:text-primary-400' : ''}`}>Edit Layout</span>
                             <Toggle 
                                checked={isEditMode}
                                onChange={() => setIsEditMode(!isEditMode)}
                                iconOn={<Icons.checkmark className="w-3 h-3"/>}
                                iconOff={<Icons.close className="w-3 h-3 text-gray-400"/>}
                                srText="Toggle Layout Edit Mode"
                             />
                         </div>
                    </div>
                </div>
            </Card>
            
            <div className="flex space-x-2 border-b border-light-border dark:border-dark-border">
                {areas.map((area: Area) => (
                    <button key={area.id} onClick={() => setActiveAreaId(area.id)}
                        className={`px-4 py-2 text-sm font-medium rounded-t-lg transition-colors ${activeAreaId === area.id ? 'bg-light-card dark:bg-dark-card border border-b-0 border-light-border dark:border-dark-border' : 'text-gray-500 hover:text-gray-800 dark:hover:text-gray-200'}`}
                    >{area.name}</button>
                ))}
            </div>

            <Card className="p-0 relative overflow-hidden">
                <div 
                    ref={floorPlanRef}
                    onClick={(e) => { if (e.target === e.currentTarget) setSelectedTables([])}}
                    className="w-full h-[65vh] bg-light-bg dark:bg-dark-bg"
                    style={{
                        backgroundSize: '20px 20px',
                        backgroundImage: `radial-gradient(circle, ${document.documentElement.classList.contains('dark') ? '#374151' : '#e5e7eb'} 1px, rgba(0,0,0,0) 1px)`
                    }}
                >
                     {tables.filter(t => t.areaId === activeAreaId).map(table => (
                        <TableComponent key={table.id} table={table} />
                     ))}
                </div>

                {isEditMode && (
                    <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-20">
                        <div className="flex items-center gap-2 bg-light-card dark:bg-dark-card p-2 rounded-full shadow-2xl border border-light-border dark:border-dark-border">
                            <Button onClick={() => handleAddTable('square')} variant="secondary" size="sm" leftIcon={<div className="w-4 h-4 border-2 border-current rounded-sm"></div>}>Square</Button>
                            <Button onClick={() => handleAddTable('round')} variant="secondary" size="sm" leftIcon={<div className="w-4 h-4 border-2 border-current rounded-full"></div>}>Round</Button>
                            <div className="w-px h-6 bg-light-border dark:bg-dark-border mx-1"></div>
                            <Button onClick={() => setIsMergeConfirmOpen(true)} disabled={!canMerge} variant="secondary" size="sm" leftIcon={<Icons.scissors className="w-4 h-4" />}>Merge</Button>
                            <Button onClick={() => setIsDeleteConfirmOpen(true)} disabled={selectedTables.length === 0} variant="danger" size="sm" leftIcon={<svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>}>
                                Delete ({selectedTables.length})
                            </Button>
                        </div>
                    </div>
                )}
            </Card>

            {areas.length === 0 && (
                <Card className="text-center text-gray-500">
                    <p>No areas found. Please add an area in Settings before adding tables.</p>
                </Card>
            )}

            {itemToEdit && <Modal isOpen={isEditModalOpen} onClose={closeEditModal} title={`Edit Table ${itemToEdit.name}`}>
                <form onSubmit={handleEditSave} className="space-y-4">
                     <Input label="Table Name / Number" name="name" value={itemToEdit.name} onChange={(e) => setItemToEdit(prev => prev ? {...prev, name: e.target.value} : null)} required />
                    <Input label="Capacity (Seats)" name="capacity" type="number" value={itemToEdit.capacity} onChange={(e) => setItemToEdit(prev => prev ? {...prev, capacity: parseInt(e.target.value)} : null)} required />
                    
                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Shape</label>
                        <select name="shape" value={itemToEdit.shape} onChange={(e) => setItemToEdit(prev => prev ? {...prev, shape: e.target.value as 'square' | 'round'} : null)} className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-light-border dark:border-dark-border focus:outline-none focus:ring-primary-500 focus:border-primary-500 sm:text-sm rounded-md bg-light-card dark:bg-dark-card">
                            <option value="square">Square</option>
                            <option value="round">Round</option>
                        </select>
                    </div>

                    <div className="flex justify-end space-x-2 pt-4">
                        <Button type="button" variant="secondary" onClick={closeEditModal}>Cancel</Button>
                        <Button type="submit">Save Changes</Button>
                    </div>
                </form>
            </Modal>}

            <Modal isOpen={isQrModalOpen} onClose={() => setIsQrModalOpen(false)} title={`QR Code for ${selectedTableForQr?.name}`}>
                {selectedTableForQr && (
                    <div id="print-area">
                        <div className="text-center p-4">
                             <h3 className="text-2xl font-bold mb-2 text-gray-800 dark:text-gray-100">Scan to Order</h3>
                             <p className="text-3xl font-bold mb-4 text-primary-600 dark:text-primary-400">{selectedTableForQr.name}</p>
                            <img 
                                src={`https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=${window.location.origin}/menu/${selectedTableForQr.id}`} 
                                alt={`QR Code for ${selectedTableForQr.name}`}
                                className="mx-auto border-4 border-gray-300 dark:border-gray-600 rounded-lg"
                            />
                            <p className="mt-4 text-gray-600 dark:text-gray-400">
                                Scan this code with your phone to view the menu and place an order.
                            </p>
                            <Button className="mt-6 w-full no-print" onClick={() => window.print()}>Print</Button>
                        </div>
                    </div>
                )}
            </Modal>

            <ConfirmationModal
                isOpen={isDeleteConfirmOpen}
                onClose={() => setIsDeleteConfirmOpen(false)}
                onConfirm={confirmDeleteSelected}
                title={`Delete ${selectedTables.length} Table(s)`}
                confirmText="Delete"
            >
                Are you sure you want to permanently delete the selected table(s)? This action cannot be undone.
            </ConfirmationModal>
            
             <ConfirmationModal
                isOpen={isMergeConfirmOpen}
                onClose={() => setIsMergeConfirmOpen(false)}
                onConfirm={confirmMergeSelected}
                title="Confirm Table Merge"
                confirmText="Merge"
                confirmVariant="primary"
            >
                Are you sure you want to merge the selected tables into a single group?
            </ConfirmationModal>
        </div>
    );
};

export default TablesPage;