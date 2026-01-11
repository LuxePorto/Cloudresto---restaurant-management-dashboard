import React, { useState, useMemo } from 'react';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Table, { Column } from '../components/ui/Table';
import Modal from '../components/ui/Modal';
import Input from '../components/ui/Input';
import { useData } from '../hooks/useData';
import { Reservation, RestaurantTable } from '../types';
import ConfirmationModal from '../components/ui/ConfirmationModal';

interface BookableTable {
    id: string; // The ID of the main table to be used for the reservation
    name: string;
    capacity: number;
}

const ReservationsPage: React.FC = () => {
    const { reservations, tables, addReservation, updateReservation, deleteReservation, setToast } = useData();
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isCancelModalOpen, setIsCancelModalOpen] = useState(false);
    const [reservationToCancel, setReservationToCancel] = useState<string | null>(null);
    const [partySize, setPartySize] = useState(2);
    const [currentReservation, setCurrentReservation] = useState<Omit<Reservation, 'id' | 'status'> | Reservation>({
        customerName: '',
        partySize: 2,
        reservationTime: new Date(),
        tableId: '',
    });

    const openModal = (item: Reservation | null = null) => {
        if (item) {
            setCurrentReservation({
                ...item,
                reservationTime: new Date(item.reservationTime) // ensure it's a Date object
            });
            setPartySize(item.partySize);
        } else {
            const defaultTime = new Date();
            defaultTime.setHours(19, 0, 0, 0); // Default to 7:00 PM today
            setCurrentReservation({
                customerName: '',
                partySize: 2,
                reservationTime: defaultTime,
                tableId: '',
            });
            setPartySize(2);
        }
        setIsModalOpen(true);
    };

    const closeModal = () => setIsModalOpen(false);
    
    const availableTablesForBooking: BookableTable[] = useMemo(() => {
        const bookableEntities: BookableTable[] = [];
        const processedTableIds = new Set<string>();

        tables.forEach(table => {
            if (processedTableIds.has(table.id)) return;

            if (table.mergedId) {
                const group = tables.filter(t => t.mergedId === table.mergedId);
                const totalCapacity = group.reduce((sum, t) => sum + t.capacity, 0);
                const isGroupAvailable = group.every(t => t.status === 'available');

                if (isGroupAvailable && totalCapacity >= partySize) {
                    bookableEntities.push({
                        id: group[0].id, // Use first table's ID as representative
                        name: `${group.map(t => t.name).join(' + ')}`,
                        capacity: totalCapacity,
                    });
                }
                group.forEach(t => processedTableIds.add(t.id));

            } else {
                if (table.status === 'available' && table.capacity >= partySize) {
                     bookableEntities.push({
                        id: table.id,
                        name: table.name,
                        capacity: table.capacity,
                    });
                }
                processedTableIds.add(table.id);
            }
        });

        return bookableEntities;
    }, [tables, partySize]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value, type } = e.target;
        let finalValue: string | number | Date = value;
        if (type === 'number') {
            finalValue = parseInt(value);
            if (name === 'partySize') {
                setPartySize(finalValue);
            }
        }
        if (type === 'datetime-local') {
            finalValue = new Date(value);
        }

        setCurrentReservation(prev => ({ ...prev, [name]: finalValue }));
    };

    const handleSave = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        if(!currentReservation.tableId) {
            setToast("Please select a table for the reservation.", "error");
            return;
        }

        if ('id' in currentReservation) {
            updateReservation(currentReservation);
            setToast('Reservation updated!');
        } else {
            addReservation(currentReservation as Omit<Reservation, 'id' | 'status'>);
            setToast('Reservation added!');
        }
        closeModal();
    };
    
    const handleCancel = (id: string) => {
        setReservationToCancel(id);
        setIsCancelModalOpen(true);
    }

    const confirmCancel = () => {
        if(reservationToCancel) {
            deleteReservation(reservationToCancel);
            setToast('Reservation cancelled.');
        }
        setIsCancelModalOpen(false);
        setReservationToCancel(null);
    }
    
    const getTableName = (tableId: string) => {
        const table = tables.find(t => t.id === tableId);
        if (!table) return 'N/A';
        if (table.mergedId) {
            return tables.filter(t => t.mergedId === table.mergedId).map(t => t.name).join(' + ');
        }
        return table.name;
    };
    
    const columns: Column<Reservation>[] = [
        { header: 'Customer', accessor: 'customerName' },
        { header: 'Table', accessor: (item) => getTableName(item.tableId) },
        { header: 'Time', accessor: (item) => new Date(item.reservationTime).toLocaleString() },
        { header: 'Party Size', accessor: 'partySize' },
        {
            header: 'Status',
            accessor: (item) => (
                <span
                    className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full capitalize ${
                        item.status === 'confirmed' ? 'bg-blue-100 text-blue-800' :
                        item.status === 'completed' ? 'bg-green-100 text-green-800' :
                        'bg-gray-100 text-gray-800'
                    }`}
                >
                    {item.status}
                </span>
            ),
        },
    ];

    return (
        <Card>
            <div className="flex justify-between items-center mb-4">
                <h1 className="text-xl font-bold">Reservation Management</h1>
                <Button onClick={() => openModal()}>Add Reservation</Button>
            </div>
            <Table<Reservation>
                columns={columns}
                data={[...reservations].sort((a,b) => new Date(b.reservationTime).getTime() - new Date(a.reservationTime).getTime())}
                actions={(item) => (
                    item.status === 'confirmed' && (
                        <div className="space-x-2">
                            <Button size="sm" variant="secondary" onClick={() => openModal(item)}>Edit</Button>
                            <Button size="sm" variant="danger" onClick={() => handleCancel(item.id)}>Cancel</Button>
                        </div>
                    )
                )}
            />
            <Modal isOpen={isModalOpen} onClose={closeModal} title={'id' in currentReservation ? 'Edit Reservation' : 'Add New Reservation'}>
                <form onSubmit={handleSave} className="space-y-4">
                    <Input label="Customer Name" name="customerName" value={currentReservation.customerName} onChange={handleChange} required />
                    <Input label="Party Size" name="partySize" type="number" value={currentReservation.partySize} onChange={handleChange} required min="1"/>
                     <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Reservation Time</label>
                        <Input 
                            type="datetime-local" 
                            name="reservationTime"
                            value={new Date(currentReservation.reservationTime.getTime() - currentReservation.reservationTime.getTimezoneOffset() * 60000).toISOString().substring(0, 16)}
                            onChange={handleChange}
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Assign Table</label>
                        <select name="tableId" value={currentReservation.tableId} onChange={handleChange} className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-light-border dark:border-dark-border focus:outline-none focus:ring-primary-500 focus:border-primary-500 sm:text-sm rounded-md bg-light-card dark:bg-dark-card">
                           <option value="" disabled>-- Select an available table --</option>
                           {/* Add currently selected table to the list if it exists */}
                           {('id' in currentReservation && !availableTablesForBooking.some(t => t.id === currentReservation.tableId)) && (
                               <option key={currentReservation.tableId} value={currentReservation.tableId}>
                                {getTableName(currentReservation.tableId)} (Capacity: {tables.find(t=>t.id === currentReservation.tableId)?.capacity})
                               </option>
                           )}
                           {availableTablesForBooking.map(table => (
                               <option key={table.id} value={table.id}>{table.name} (Capacity: {table.capacity})</option>
                           ))}
                        </select>
                         {availableTablesForBooking.length === 0 && !('id' in currentReservation && currentReservation.tableId) && <p className="text-xs text-red-500 mt-1">No tables available for this party size.</p>}
                    </div>
                    <div className="flex justify-end space-x-2 pt-4">
                        <Button type="button" variant="secondary" onClick={closeModal}>Cancel</Button>
                        <Button type="submit">Save Reservation</Button>
                    </div>
                </form>
            </Modal>
            <ConfirmationModal
                isOpen={isCancelModalOpen}
                onClose={() => setIsCancelModalOpen(false)}
                onConfirm={confirmCancel}
                title="Confirm Cancellation"
                confirmText="Cancel Reservation"
                confirmVariant="danger"
            >
                Are you sure you want to cancel this reservation?
            </ConfirmationModal>
        </Card>
    );
};

export default ReservationsPage;
