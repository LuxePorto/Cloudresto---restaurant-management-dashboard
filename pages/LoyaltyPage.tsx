import React, { useState } from 'react';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Table, { Column } from '../components/ui/Table';
import Modal from '../components/ui/Modal';
import Input from '../components/ui/Input';
import { useData } from '../hooks/useData';
import { Customer } from '../types';

const DEFAULT_CUSTOMER: Omit<Customer, 'id' | 'points'> = {
    name: '',
    phone: '',
};

const LoyaltyPage: React.FC = () => {
    const { customers, addCustomer } = useData();
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [currentItem, setCurrentItem] = useState<Omit<Customer, 'id' | 'points'>>(DEFAULT_CUSTOMER);
    
    const openModal = () => {
        setCurrentItem(DEFAULT_CUSTOMER);
        setIsModalOpen(true);
    };

    const closeModal = () => setIsModalOpen(false);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setCurrentItem(prev => ({ ...prev, [name]: value }));
    };

    const handleSave = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        addCustomer(currentItem);
        closeModal();
    };

    const columns: Column<Customer>[] = [
        { header: 'Name', accessor: 'name' },
        { header: 'Phone Number', accessor: 'phone' },
        { header: 'Loyalty Points', accessor: 'points' },
    ];

    return (
        <Card>
            <div className="flex justify-between items-center mb-4">
                <h1 className="text-xl font-bold">Customer Loyalty Management</h1>
                <Button onClick={openModal}>Add Customer</Button>
            </div>
            <Table<Customer>
                columns={columns}
                data={customers}
            />
            <Modal isOpen={isModalOpen} onClose={closeModal} title={'Add New Customer'}>
                <form onSubmit={handleSave} className="space-y-4">
                    <Input label="Full Name" name="name" value={currentItem.name} onChange={handleChange} required />
                    <Input label="Phone Number" name="phone" type="tel" value={currentItem.phone} onChange={handleChange} required />
                    
                    <div className="flex justify-end space-x-2 pt-4">
                        <Button type="button" variant="secondary" onClick={closeModal}>Cancel</Button>
                        <Button type="submit">Save</Button>
                    </div>
                </form>
            </Modal>
        </Card>
    );
};

export default LoyaltyPage;
