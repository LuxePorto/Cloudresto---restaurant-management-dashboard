import React, { useState } from 'react';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Modal from '../components/ui/Modal';
import Input from '../components/ui/Input';
import { useData } from '../hooks/useData';
import { RestaurantTable, Area } from '../types';
import { Icons } from '../constants';
import ConfirmationModal from '../components/ui/ConfirmationModal';

// FIX: Added missing properties 'shape', 'x', and 'y' to satisfy the Omit<RestaurantTable, ...> type.
const DEFAULT_TABLE: Omit<RestaurantTable, 'id' | 'status' | 'orderId' | 'reservationId' | 'mergedId'> = {
    name: '',
    capacity: 2,
    areaId: '',
    shape: 'square',
    x: 20,
    y: 20,
};

const TablesPage: React.FC = () => {
    const { tables, addTable, updateTable, deleteTable, areas, setToast, mergeTables, unmergeTables } = useData();
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const [itemToDelete, setItemToDelete] = useState<string | null>(null);
    const [currentItem, setCurrentItem] = useState<Omit<RestaurantTable, 'id' | 'status' | 'orderId' | 'reservationId' | 'mergedId'> | RestaurantTable>(DEFAULT_TABLE);
    const [isMergeMode, setIsMergeMode] = useState(false);
    const [tablesToMerge, setTablesToMerge] = useState<string[]>([]);
    const [isMergeConfirmModalOpen, setIsMergeConfirmModalOpen] = useState(false);
    const [isQrModalOpen, setIsQrModalOpen] = useState(false);
    const [selectedTableForQr, setSelectedTableForQr] = useState<RestaurantTable | null>(null);
    
    const openModal = (item: RestaurantTable | null = null) => {
        if (item) {
            setCurrentItem(item);
        } else {
            setCurrentItem({...DEFAULT_TABLE, areaId: areas[0]?.id || '' });
        }
        setIsModalOpen(true);
    };

    const closeModal = () => setIsModalOpen(false);

    const openQrModal = (table: RestaurantTable) => {
        setSelectedTableForQr(table);
        setIsQrModalOpen(true);
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value, type } = e.target;
        setCurrentItem(prev => ({ ...prev, [name]: type === 'number' ? parseInt(value) : value }));
    };

    const handleSave = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        if ('id' in currentItem) {
            updateTable(currentItem);
            setToast('Table updated!');
        } else {
            addTable(currentItem as Omit<RestaurantTable, 'id' | 'status' | 'orderId' | 'reservationId' | 'mergedId'>);
            setToast('Table added!');
        }
        closeModal();
    };
    
    const handleDelete = (id: string) => {
        setItemToDelete(id);
        setIsDeleteModalOpen(true);
    }

    const confirmDelete = () => {
        if(itemToDelete) {
            deleteTable(itemToDelete);
            setToast('Table deleted.');
        }
        setIsDeleteModalOpen(false);
        setItemToDelete(null);
    }

    const toggleTableForMerge = (id: string) => {
        setTablesToMerge(prev => 
            prev.includes(id) ? prev.filter(tId => tId !== id) : [...prev, id]
        );
    };
    
    const handleTableClickInMergeMode = (e: React.MouseEvent<HTMLDivElement>) => {
        const tableId = e.currentTarget.dataset.tableId;
        if (tableId) {
            toggleTableForMerge(tableId);
        }
    };

    const handleConfirmMerge = () => {
        mergeTables(tablesToMerge);
        setIsMergeMode(false);
        setTablesToMerge([]);
        setIsMergeConfirmModalOpen(false);
    };

    const cancelMergeMode = () => {
        setIsMergeMode(false);
        setTablesToMerge([]);
    };

    const renderTable = (table: RestaurantTable) => {
        const isSelected = tablesToMerge.includes(table.id);
        const isSelectable = isMergeMode && table.status === 'available' && !table.mergedId;
    
        const getStatusStyles = (status: RestaurantTable['status']) => {
            if (isMergeMode) {
                if (isSelectable) {
                    return isSelected 
                        ? 'ring-2 ring-offset-2 ring-primary-500 bg-green-200 dark:bg-green-800'
                        : 'bg-green-200 dark:bg-green-800 hover:bg-green-300 dark:hover:bg-green-700';
                }
                return 'bg-gray-300 dark:bg-gray-700 opacity-50 cursor-not-allowed';
            }
            switch (status) {
                case 'available': return 'bg-green-100 dark:bg-green-900 border-green-500';
                case 'occupied': return 'bg-red-100 dark:bg-red-900 border-red-500';
                case 'reserved': return 'bg-yellow-100 dark:bg-yellow-900 border-yellow-500';
            }
        };

        return (
            <div
                key={table.id}
                data-table-id={table.id}
                onClick={isSelectable ? handleTableClickInMergeMode : undefined}
                className={`relative p-3 rounded-lg border-2 text-center transition-all duration-200 flex flex-col justify-between aspect-square
                    ${isSelectable ? 'cursor-pointer' : ''}
                    ${getStatusStyles(table.status)}
                `}
            >
                {isSelected && (
                    <div className="absolute inset-0 bg-primary-500 bg-opacity-70 rounded-lg flex items-center justify-center z-10">
                        <Icons.checkmark className="w-12 h-12 text-white" />
                    </div>
                )}
                <div className="flex-grow">
                    <div className="font-bold text-gray-800 dark:text-gray-100 flex items-center justify-center">
                        {table.mergedId && (
                           <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                             <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
                           </svg>
                        )}
                        {table.name}
                    </div>
                    <div className="text-xs text-gray-600 dark:text-gray-300">Seats: {table.capacity}</div>
                    {!isMergeMode && <div className="text-xs capitalize text-gray-500 dark:text-gray-400">{table.status}</div>}
                </div>
                {!isMergeMode && (
                     <div className="mt-2 flex justify-center space-x-1">
                        {table.mergedId ? (
                             <Button size="sm" variant="secondary" onClick={(e) => { e.stopPropagation(); unmergeTables(table.id); }}>Unmerge</Button>
                         ) : (
                             <>
                              <Button size="sm" variant="outline" onClick={(e) => { e.stopPropagation(); openQrModal(table); }}
                                className="flex items-center gap-1"
                              >
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v.01M8 4v.01M4 4v.01M4 8v.01M4 12v.01M8 12v.01M12 12v.01M12 8v.01M16 4v.01M20 4v.01M20 8v.01M20 12v.01M20 16v.01M20 20v.01M16 20v.01M12 20v.01M8 20v.01M4 20v.01M4 16v.01M8 16v.01M12 16v.01M16 16v.01M16 12v.01M16 8v.01" /></svg>
                                QR
                              </Button>
                              <Button size="sm" variant="secondary" onClick={(e) => { e.stopPropagation(); openModal(table); }}>Edit</Button>
                              <Button size="sm" variant="danger" onClick={(e) => { e.stopPropagation(); handleDelete(table.id); }}>Del</Button>
                             </>
                         )}
                    </div>
                )}
            </div>
        )
    };


    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h1 className="text-xl font-bold">Table Management</h1>
                <div className="flex space-x-2">
                    <Button variant="secondary" onClick={() => setIsMergeMode(true)}>Merge Tables</Button>
                    <Button onClick={() => openModal()} disabled={areas.length === 0}>
                        {areas.length === 0 ? 'Add an Area First' : 'Add New Table'}
                    </Button>
                </div>
            </div>

            {isMergeMode && (
                <Card className="border-primary-500 border-2 animate-fade-in">
                    <div className="flex justify-between items-center">
                        <div>
                            <h3 className="font-bold text-lg text-primary-600 dark:text-primary-400">Merge Mode</h3>
                           {tablesToMerge.length === 0 ? (
                                <p className="text-sm">Select two or more available tables to combine them.</p>
                           ) : (
                               <p className="text-sm">
                                   Selected: <span className="font-semibold">{tables.filter(t => tablesToMerge.includes(t.id)).map(t => t.name).join(', ')}</span>
                               </p>
                           )}
                        </div>
                        <div className="space-x-2">
                            <Button variant="secondary" onClick={cancelMergeMode}>Cancel</Button>
                            <Button onClick={() => setIsMergeConfirmModalOpen(true)} disabled={tablesToMerge.length < 2}>Confirm Merge ({tablesToMerge.length})</Button>
                        </div>
                    </div>
                </Card>
            )}
            
            {areas.map((area: Area) => {
                const areaTables = tables
                    .filter(t => t.areaId === area.id)
                    .sort((a,b) => a.name.localeCompare(b.name, undefined, {numeric: true}));
                
                return (
                    <Card key={area.id} title={area.name}>
                        <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 xl:grid-cols-8 gap-4">
                           {areaTables.map(table => renderTable(table))}
                        </div>
                    </Card>
                );
            })}

            {areas.length === 0 && (
                <Card className="text-center text-gray-500">
                    <p>No areas found.</p>
                    <p>Please add an area in Settings before adding tables.</p>
                </Card>
            )}

            <Modal isOpen={isModalOpen} onClose={closeModal} title={'id' in currentItem ? 'Edit Table' : 'Add New Table'}>
                <form onSubmit={handleSave} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Area</label>
                        <select name="areaId" value={currentItem.areaId} onChange={handleChange} className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-light-border dark:border-dark-border focus:outline-none focus:ring-primary-500 focus:border-primary-500 sm:text-sm rounded-md bg-light-card dark:bg-dark-card">
                            {areas.map(area => (
                                <option key={area.id} value={area.id}>{area.name}</option>
                            ))}
                        </select>
                    </div>

                    <Input label="Table Name / Number" name="name" value={currentItem.name} onChange={handleChange} required />
                    <Input label="Capacity (Seats)" name="capacity" type="number" value={currentItem.capacity} onChange={handleChange} required />
                    
                    {'id' in currentItem && (
                         <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Status</label>
                            <select name="status" value={(currentItem as RestaurantTable).status} onChange={handleChange} className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-light-border dark:border-dark-border focus:outline-none focus:ring-primary-500 focus:border-primary-500 sm:text-sm rounded-md bg-light-card dark:bg-dark-card">
                                <option value="available">Available</option>
                                <option value="occupied">Occupied</option>
                                <option value="reserved">Reserved</option>
                            </select>
                        </div>
                    )}

                    <div className="flex justify-end space-x-2 pt-4">
                        <Button type="button" variant="secondary" onClick={closeModal}>Cancel</Button>
                        <Button type="submit">Save</Button>
                    </div>
                </form>
            </Modal>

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
                            <Button className="mt-6 w-full" onClick={() => window.print()}>Print</Button>
                        </div>
                    </div>
                )}
            </Modal>


            <Modal
                isOpen={isMergeConfirmModalOpen}
                onClose={() => setIsMergeConfirmModalOpen(false)}
                title="Confirm Table Merge"
            >
                <div>
                    <p className="text-gray-700 dark:text-gray-300 mb-4">
                        Are you sure you want to merge the following tables into a single group?
                    </p>
                    <ul className="list-disc list-inside bg-light-bg dark:bg-dark-bg p-3 rounded-md mb-6 space-y-1">
                        {tables
                            .filter(t => tablesToMerge.includes(t.id))
                            .map(t => (
                                <li key={t.id} className="font-semibold text-gray-800 dark:text-gray-100">{t.name} (Seats: {t.capacity})</li>
                            ))
                        }
                    </ul>
                    <div className="flex justify-end space-x-2">
                        <Button variant="secondary" onClick={() => setIsMergeConfirmModalOpen(false)}>Cancel</Button>
                        <Button onClick={handleConfirmMerge}>Yes, Merge Tables</Button>
                    </div>
                </div>
            </Modal>

            <ConfirmationModal
                isOpen={isDeleteModalOpen}
                onClose={() => setIsDeleteModalOpen(false)}
                onConfirm={confirmDelete}
                title="Confirm Deletion"
                confirmText="Delete"
                confirmVariant="danger"
            >
                Are you sure you want to delete this table? This action cannot be undone.
            </ConfirmationModal>
        </div>
    );
};

export default TablesPage;