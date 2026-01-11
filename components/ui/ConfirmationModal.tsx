import React, { ReactNode } from 'react';
import Modal from './Modal';
import Button from './Button';
import { Icons } from '../../constants';

interface ConfirmationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  children: ReactNode;
  confirmText?: string;
  confirmVariant?: 'primary' | 'secondary' | 'danger' | 'outline';
}

const ConfirmationModal: React.FC<ConfirmationModalProps> = ({ 
    isOpen, 
    onClose, 
    onConfirm, 
    title, 
    children, 
    confirmText = 'Confirm', 
    confirmVariant = 'danger' 
}) => {
  if (!isOpen) return null;

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={title}>
      <div className="space-y-6">
        <div className="flex items-start gap-4">
            <div className="flex-shrink-0 flex items-center justify-center h-10 w-10 rounded-full bg-red-100 dark:bg-red-900/30">
                <Icons.warning className="h-6 w-6 text-red-600 dark:text-red-400" />
            </div>
            <p className="text-gray-600 dark:text-gray-300 text-sm pt-1">
                {children}
            </p>
        </div>
        <div className="flex justify-end space-x-2">
            <Button variant="secondary" onClick={onClose}>
                Cancel
            </Button>
            <Button variant={confirmVariant} onClick={onConfirm}>
                {confirmText}
            </Button>
        </div>
      </div>
    </Modal>
  );
};

export default ConfirmationModal;
