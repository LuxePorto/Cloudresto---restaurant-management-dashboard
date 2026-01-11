

import React, { useState } from 'react';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Table, { Column } from '../components/ui/Table';
import Modal from '../components/ui/Modal';
import Input from '../components/ui/Input';
import { useData } from '../hooks/useData';
import { StaffMember, StaffRole } from '../types';
import ConfirmationModal from '../components/ui/ConfirmationModal';

const DEFAULT_STAFF_MEMBER: Omit<StaffMember, 'id' | 'lastLogin'> = {
    name: '',
    role: StaffRole.Waiter,
    avatarUrl: 'https://picsum.photos/seed/newstaff/100',
};

const StaffPage: React.FC = () => {
    const { staff, addStaffMember, updateStaffMember, deleteStaffMember, setToast } = useData();
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const [itemToDelete, setItemToDelete] = useState<string | null>(null);
    const [currentItem, setCurrentItem] = useState<Omit<StaffMember, 'id' | 'lastLogin'> | StaffMember>(DEFAULT_STAFF_MEMBER);
    
    const openModal = (item: StaffMember | null = null) => {
        setCurrentItem(item || DEFAULT_STAFF_MEMBER);
        setIsModalOpen(true);
    };

    const closeModal = () => setIsModalOpen(false);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setCurrentItem(prev => ({ ...prev, [name]: value }));
    };

    const handleSave = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        if ('id' in currentItem) {
            updateStaffMember(currentItem);
            setToast('Staff member updated!');
        } else {
            addStaffMember(currentItem);
            setToast('Staff member added!');
        }
        closeModal();
    };
    
    const handleDelete = (id: string) => {
        setItemToDelete(id);
        setIsDeleteModalOpen(true);
    }

    const confirmDelete = () => {
        if(itemToDelete) {
            deleteStaffMember(itemToDelete);
            setToast('Staff member removed.');
        }
        setIsDeleteModalOpen(false);
        setItemToDelete(null);
    }

    const columns: Column<StaffMember>[] = [
        {
            header: 'Name',
            accessor: (item: StaffMember) => (
                <div className="flex items-center">
                    <img src={item.avatarUrl} alt={item.name} className="w-10 h-10 rounded-full object-cover mr-4" />
                    <span className="font-medium text-gray-900 dark:text-white">{item.name}</span>
                </div>
            ),
        },
        { header: 'Role', accessor: 'role' },
        {
            header: 'Last Login',
            accessor: (item: StaffMember) => new Date(item.lastLogin).toLocaleString(),
        },
    ];

    return (
        <Card>
            <div className="flex justify-between items-center mb-4">
                <h1 className="text-xl font-bold">Staff Management</h1>
                <Button onClick={() => openModal()}>Add Staff</Button>
            </div>
            <Table<StaffMember>
                columns={columns}
                data={staff}
                actions={(item) => (
                    <div className="space-x-2">
                        <Button size="sm" variant="secondary" onClick={() => openModal(item)}>Edit</Button>
                        <Button size="sm" variant="danger" onClick={() => handleDelete(item.id)}>Remove</Button>
                    </div>
                )}
            />
            <Modal isOpen={isModalOpen} onClose={closeModal} title={'id' in currentItem ? 'Edit Staff Member' : 'Add Staff Member'}>
                <form onSubmit={handleSave} className="space-y-4">
                    <Input label="Full Name" name="name" value={currentItem.name} onChange={handleChange} required />
                    <div>
                        <label className="block text-sm font-medium">Role</label>
                        <select name="role" value={currentItem.role} onChange={handleChange} className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-light-border dark:border-dark-border focus:outline-none focus:ring-primary-500 focus:border-primary-500 sm:text-sm rounded-md bg-light-card dark:bg-dark-card">
                            {Object.values(StaffRole).map(role => (
                                <option key={role} value={role}>{role}</option>
                            ))}
                        </select>
                    </div>
                    <Input label="Avatar URL" name="avatarUrl" value={currentItem.avatarUrl} onChange={handleChange} />
                    <div className="flex justify-end space-x-2 pt-4">
                        <Button type="button" variant="secondary" onClick={closeModal}>Cancel</Button>
                        <Button type="submit">Save</Button>
                    </div>
                </form>
            </Modal>
            <ConfirmationModal
                isOpen={isDeleteModalOpen}
                onClose={() => setIsDeleteModalOpen(false)}
                onConfirm={confirmDelete}
                title="Confirm Removal"
                confirmText="Remove"
                confirmVariant="danger"
            >
                Are you sure you want to remove this staff member? This action cannot be undone.
            </ConfirmationModal>
        </Card>
    );
};

export default StaffPage;
