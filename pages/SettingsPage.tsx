

import React, { useState, useEffect } from 'react';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import Modal from '../components/ui/Modal';
import Toggle from '../components/ui/Toggle';
import { useData } from '../hooks/useData';
import { Branch, Area } from '../types';
import ConfirmationModal from '../components/ui/ConfirmationModal';

const SettingsPage: React.FC = () => {
    const { branches, addBranch, areas, addArea, updateArea, deleteArea, setToast, taxRate, updateTaxRate } = useData();
    const [isBranchModalOpen, setIsBranchModalOpen] = useState(false);
    const [isAreaModalOpen, setIsAreaModalOpen] = useState(false);
    const [isDeleteAreaModalOpen, setIsDeleteAreaModalOpen] = useState(false);
    const [areaToDelete, setAreaToDelete] = useState<string | null>(null);
    const [newBranch, setNewBranch] = useState({ name: '', address: '' });
    const [currentArea, setCurrentArea] = useState<Omit<Area, 'id'> | Area>({ name: '' });
    const [isOnlineOrdering, setIsOnlineOrdering] = useState(true);
    const [currentTaxRate, setCurrentTaxRate] = useState(taxRate);

    useEffect(() => {
        setCurrentTaxRate(taxRate);
    }, [taxRate]);

    const handleAddBranch = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        addBranch(newBranch);
        setToast('New branch added!');
        setNewBranch({ name: '', address: '' });
        setIsBranchModalOpen(false);
    };

    const openAreaModal = (area: Area | null = null) => {
        setCurrentArea(area || { name: '' });
        setIsAreaModalOpen(true);
    };

    const handleSaveArea = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        if ('id' in currentArea) {
            updateArea(currentArea);
            setToast('Area updated!');
        } else {
            addArea(currentArea);
            setToast('Area added!');
        }
        setIsAreaModalOpen(false);
    };
    
    const handleDeleteArea = (id: string) => {
        setAreaToDelete(id);
        setIsDeleteAreaModalOpen(true);
    }

    const confirmDeleteArea = () => {
        if(areaToDelete) {
            deleteArea(areaToDelete);
            setToast('Area deleted.');
        }
        setIsDeleteAreaModalOpen(false);
        setAreaToDelete(null);
    }

    const handleSaveFinancialSettings = () => {
        updateTaxRate(currentTaxRate);
        setToast('Financial settings saved!');
    };

    const handleSaveSettings = () => {
        setToast('Settings saved successfully!');
    }

    return (
        <div className="max-w-4xl mx-auto space-y-6">
            <h1 className="text-2xl font-bold">Settings</h1>
            
            <Card title="Restaurant Details">
                <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); handleSaveSettings(); }}>
                    <Input label="Restaurant Name" defaultValue="The Gourmet Place" />
                    <Input label="Address" defaultValue="123 Culinary Lane, Foodville" />
                    <Input label="Contact Number" defaultValue="555-123-4567" />
                    <div className="text-right">
                        <Button type="submit">Save Changes</Button>
                    </div>
                </form>
            </Card>
            
            <Card title="Financial Settings">
                <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); handleSaveFinancialSettings(); }}>
                    <Input 
                        label="Tax Rate (%)" 
                        type="number" 
                        value={currentTaxRate}
                        onChange={(e) => setCurrentTaxRate(parseFloat(e.target.value) || 0)}
                        step="0.01"
                        min="0"
                        max="100"
                    />
                    <div className="text-right">
                        <Button type="submit">Save Financial Settings</Button>
                    </div>
                </form>
            </Card>

            <Card title="Area Management">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
                    <p className="text-sm text-gray-500 dark:text-gray-400">Manage the different sections of your restaurant.</p>
                    <Button variant="secondary" onClick={() => openAreaModal()}>Add New Area</Button>
                </div>
                 <ul className="mt-4 space-y-2">
                    {areas.map((area: Area) => (
                         <li key={area.id} className="flex flex-col sm:flex-row justify-between sm:items-center gap-2 p-3 bg-light-bg dark:bg-dark-bg rounded-md">
                            <span className="font-semibold">{area.name}</span>
                            <div className="space-x-2 self-end sm:self-auto">
                                <Button size="sm" variant="secondary" onClick={() => openAreaModal(area)}>Edit</Button>
                                <Button size="sm" variant="danger" onClick={() => handleDeleteArea(area.id)}>Delete</Button>
                            </div>
                        </li>
                    ))}
                </ul>
            </Card>

            <Card title="Branch Management">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
                    <p className="text-sm text-gray-500 dark:text-gray-400">You have {branches.length} branch(es) configured.</p>
                    <Button variant="secondary" onClick={() => setIsBranchModalOpen(true)}>Add New Branch</Button>
                </div>
                <ul className="mt-4 space-y-2">
                    {branches.map((branch: Branch) => (
                         <li key={branch.id} className="flex flex-col sm:flex-row justify-between sm:items-center gap-2 p-3 bg-light-bg dark:bg-dark-bg rounded-md">
                            <div>
                                <span className="font-semibold">{branch.name}</span>
                                <p className="text-sm text-gray-500">{branch.address}</p>
                            </div>
                            <Button size="sm" variant="secondary" className="self-end sm:self-auto">Manage</Button>
                        </li>
                    ))}
                </ul>
            </Card>
             <Card title="System Settings">
                <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); handleSaveSettings(); }}>
                     <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                         <div>
                            <h4 className="font-medium">Online Ordering</h4>
                            <p className="text-sm text-gray-500">Allow customers to place orders from a public page.</p>
                         </div>
                        <div className="flex-shrink-0">
                            <Toggle 
                                checked={isOnlineOrdering} 
                                onChange={() => setIsOnlineOrdering(!isOnlineOrdering)} 
                                iconOn={<span className="text-xs">ON</span>} 
                                iconOff={<span className="text-xs">OFF</span>}
                                srText={isOnlineOrdering ? 'Disable online ordering' : 'Enable online ordering'}
                            />
                        </div>
                     </div>
                     <div className="text-right">
                        <Button type="submit">Save Settings</Button>
                    </div>
                </form>
            </Card>
            <Modal isOpen={isBranchModalOpen} onClose={() => setIsBranchModalOpen(false)} title="Add New Branch">
                 <form onSubmit={handleAddBranch} className="space-y-4">
                    <Input label="Branch Name" value={newBranch.name} onChange={e => setNewBranch({...newBranch, name: e.target.value})} required />
                    <Input label="Address" value={newBranch.address} onChange={e => setNewBranch({...newBranch, address: e.target.value})} required />
                    <div className="flex justify-end space-x-2 pt-4">
                        <Button type="button" variant="secondary" onClick={() => setIsBranchModalOpen(false)}>Cancel</Button>
                        <Button type="submit">Add Branch</Button>
                    </div>
                </form>
            </Modal>
            <Modal isOpen={isAreaModalOpen} onClose={() => setIsAreaModalOpen(false)} title={'id' in currentArea ? 'Edit Area' : 'Add New Area'}>
                 <form onSubmit={handleSaveArea} className="space-y-4">
                    <Input label="Area Name" value={currentArea.name} onChange={e => setCurrentArea({...currentArea, name: e.target.value})} required />
                    <div className="flex justify-end space-x-2 pt-4">
                        <Button type="button" variant="secondary" onClick={() => setIsAreaModalOpen(false)}>Cancel</Button>
                        <Button type="submit">Save</Button>
                    </div>
                </form>
            </Modal>
            <ConfirmationModal
                isOpen={isDeleteAreaModalOpen}
                onClose={() => setIsDeleteAreaModalOpen(false)}
                onConfirm={confirmDeleteArea}
                title="Confirm Area Deletion"
                confirmText="Delete"
                confirmVariant="danger"
            >
                Are you sure you want to delete this area? Deleting an area will also remove all tables within it. This action cannot be undone.
            </ConfirmationModal>
        </div>
    );
};

export default SettingsPage;