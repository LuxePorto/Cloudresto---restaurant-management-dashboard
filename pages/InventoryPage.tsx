import React, { useState } from 'react';
import Table, { Column } from '../components/ui/Table';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Modal from '../components/ui/Modal';
import Input from '../components/ui/Input';
import { useData } from '../hooks/useData';
import { InventoryItem } from '../types';
import { Icons } from '../constants';

const DEFAULT_INVENTORY_ITEM: Omit<InventoryItem, 'id'> = {
    name: '',
    stock: 0,
    unit: 'pcs',
    lowStockThreshold: 10
};

const InventoryPage: React.FC = () => {
    const { inventory, addInventoryItem, updateInventoryItem, setToast } = useData();
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [currentItem, setCurrentItem] = useState<Omit<InventoryItem, 'id'> | InventoryItem>(DEFAULT_INVENTORY_ITEM);

    const openModal = (item: InventoryItem | null = null) => {
        setCurrentItem(item || DEFAULT_INVENTORY_ITEM);
        setIsModalOpen(true);
    };

    const closeModal = () => setIsModalOpen(false);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value, type } = e.target;
        setCurrentItem(prev => ({ ...prev, [name]: type === 'number' ? parseFloat(value) : value }));
    };

    const handleSave = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        if ('id' in currentItem) {
            updateInventoryItem(currentItem);
            setToast('Stock updated successfully!');
        } else {
            addInventoryItem(currentItem);
            setToast('Ingredient added successfully!');
        }
        closeModal();
    };

    const columns: Column<InventoryItem>[] = [
        { header: 'Ingredient', accessor: 'name' },
        { header: 'In Stock', accessor: (item: InventoryItem) => `${item.stock} ${item.unit}` },
        { header: 'Low Stock At', accessor: (item: InventoryItem) => `${item.lowStockThreshold} ${item.unit}` },
        {
            header: 'Status',
            accessor: (item: InventoryItem) => {
                const isLow = item.stock <= item.lowStockThreshold;
                return (
                    <div className={`flex items-center font-semibold ${isLow ? 'text-red-500' : 'text-green-600 dark:text-green-400'}`}>
                        {isLow ? <Icons.warning className="w-4 h-4 mr-2" /> : <div className="h-2.5 w-2.5 rounded-full bg-green-500 mr-2 flex-shrink-0"></div>}
                        {isLow ? 'Low Stock' : 'In Stock'}
                    </div>
                );
            },
        },
    ];

    return (
        <Card>
            <div className="flex justify-between items-center mb-4">
                <h1 className="text-xl font-bold">Inventory Management</h1>
                <Button onClick={() => openModal()}>Add Ingredient</Button>
            </div>
            <Table<InventoryItem>
                columns={columns}
                data={inventory}
                actions={(item) => (
                    <div className="space-x-2">
                        <Button size="sm" variant="secondary" onClick={() => openModal(item)}>Update Stock</Button>
                    </div>
                )}
            />
             <Modal isOpen={isModalOpen} onClose={closeModal} title={'id' in currentItem ? 'Update Stock' : 'Add Ingredient'}>
                <form onSubmit={handleSave} className="space-y-4">
                    <Input label="Ingredient Name" name="name" type="text" value={currentItem.name} onChange={handleChange} required disabled={'id' in currentItem} />
                    <Input label="Stock" name="stock" type="number" value={currentItem.stock} onChange={handleChange} required />
                    <div>
                        <label className="block text-sm font-medium">Unit</label>
                        <select name="unit" value={currentItem.unit} onChange={handleChange} className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-light-border dark:border-dark-border focus:outline-none focus:ring-primary-500 focus:border-primary-500 sm:text-sm rounded-md bg-light-card dark:bg-dark-card" disabled={'id' in currentItem}>
                            <option value="pcs">pcs</option>
                            <option value="kg">kg</option>
                            <option value="g">g</option>
                            <option value="l">l</option>
                            <option value="ml">ml</option>
                        </select>
                    </div>
                    <Input label="Low Stock Threshold" name="lowStockThreshold" type="number" value={currentItem.lowStockThreshold} onChange={handleChange} required />

                    <div className="flex justify-end space-x-2 pt-4">
                        <Button type="button" variant="secondary" onClick={closeModal}>Cancel</Button>
                        <Button type="submit">Save</Button>
                    </div>
                </form>
            </Modal>
        </Card>
    );
};

export default InventoryPage;