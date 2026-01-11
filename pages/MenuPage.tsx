import React, { useState, useMemo, useEffect } from 'react';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Modal from '../components/ui/Modal';
import Input from '../components/ui/Input';
import { useData } from '../hooks/useData';
import { MenuItem, MenuItemOptionGroup, MenuItemOptionChoice, RecipeItem } from '../types';
import ConfirmationModal from '../components/ui/ConfirmationModal';
import { Icons } from '../constants';
import AIMenuAnalysisModal from '../components/ai/AIMenuAnalysisModal';

const generateId = () => Math.random().toString(36).substr(2, 9);

const DEFAULT_MENU_ITEM: Omit<MenuItem, 'id'> = {
    name: '',
    category: '',
    price: 0,
    stock: 0,
    imageUrl: `https://picsum.photos/seed/${generateId()}/400/300`,
    isAvailable: true,
    recipe: [],
    options: [],
};

// New MenuItemCard component for the grid view
const MenuItemCardComponent: React.FC<{
  item: MenuItem;
  onEdit: (item: MenuItem) => void;
  onDelete: (id: string) => void;
}> = ({ item, onEdit, onDelete }) => {
    const isActuallyAvailable = item.isAvailable && (item.calculatedStock ?? item.stock) > 0;
    
    return (
        <Card className="p-0 overflow-hidden flex flex-col group animate-stagger">
            <div className="relative">
                <img src={item.imageUrl} alt={item.name} className="w-full h-40 object-cover" />
                {!isActuallyAvailable && (
                    <div className="absolute inset-0 bg-black/60 flex items-center justify-center text-white font-bold uppercase tracking-wider">
                        Unavailable
                    </div>
                )}
                <div className="absolute top-2 right-2 flex flex-col gap-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                     <button onClick={() => onEdit(item)} className="bg-light-card/80 dark:bg-dark-card/80 p-2 rounded-full shadow-lg hover:scale-110 transition-transform">
                        <Icons.settings className="w-5 h-5" />
                    </button>
                    <button onClick={() => onDelete(item.id)} className="bg-light-card/80 dark:bg-dark-card/80 p-2 rounded-full shadow-lg hover:scale-110 transition-transform">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                    </button>
                </div>
            </div>
            <div className="p-4 flex-grow flex flex-col">
                <h3 className="font-bold text-lg text-gray-800 dark:text-gray-100 truncate">{item.name}</h3>
                <p className="text-sm text-gray-500">{item.category}</p>
                <div className="mt-2 flex-grow">
                    <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${ isActuallyAvailable ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800' }`}>
                        {isActuallyAvailable ? `${item.calculatedStock} in stock` : 'Out of stock'}
                    </span>
                </div>
                <p className="text-xl font-semibold text-gray-900 dark:text-white mt-2">PKR {item.price.toFixed(2)}</p>
            </div>
        </Card>
    );
};


const MenuPage: React.FC = () => {
  const { menuItems, addMenuItem, updateMenuItem, deleteMenuItem, inventory, setToast } = useData();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [itemToDelete, setItemToDelete] = useState<string | null>(null);
  const [currentItem, setCurrentItem] = useState<Omit<MenuItem, 'id'> | MenuItem>(DEFAULT_MENU_ITEM);
  
  // State for filtering and searching
  const [searchQuery, setSearchQuery] = useState('');
  const [isAnalysisModalOpen, setIsAnalysisModalOpen] = useState(false);
  const categories = useMemo(() => ['All', ...[...new Set(menuItems.map(item => item.category))].sort()], [menuItems]);
  const [activeCategory, setActiveCategory] = useState(categories[0]);

  useEffect(() => {
    if (!categories.includes(activeCategory)) {
        setActiveCategory('All');
    }
  }, [categories, activeCategory]);

  const filteredMenuItems = useMemo(() => {
    return menuItems.filter(item => {
        const categoryMatch = activeCategory === 'All' || item.category === activeCategory;
        const searchMatch = item.name.toLowerCase().includes(searchQuery.toLowerCase());
        return categoryMatch && searchMatch;
    });
  }, [menuItems, searchQuery, activeCategory]);

  const openModal = (item: MenuItem | null = null) => {
    if (item) {
      setCurrentItem(JSON.parse(JSON.stringify(item))); // Deep copy to avoid direct state mutation
    } else {
      setCurrentItem(DEFAULT_MENU_ITEM);
    }
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    let finalValue: string | number | boolean = value;
    if (type === 'number') {
        finalValue = parseFloat(value);
    }
    if (name === 'isAvailable') {
        finalValue = value === 'true';
    }
    setCurrentItem(prev => ({ ...prev, [name]: finalValue }));
  };

  const handleSave = (e: React.FormEvent<HTMLFormElement>) => {
      e.preventDefault();
      const itemToSave = { ...currentItem };
      if (!itemToSave.recipe) {
        delete itemToSave.recipe;
      }
      // Remove calculated stock before saving
      delete itemToSave.calculatedStock;


      if ('id' in itemToSave) {
          updateMenuItem(itemToSave);
          setToast('Item updated successfully!');
      } else {
          addMenuItem(itemToSave);
          setToast('Item added successfully!');
      }
      closeModal();
  };
  
  const handleDelete = (id: string) => {
      setItemToDelete(id);
      setIsDeleteModalOpen(true);
  }

  const confirmDelete = () => {
    if (itemToDelete) {
        deleteMenuItem(itemToDelete);
        setToast('Item deleted successfully!');
    }
    setIsDeleteModalOpen(false);
    setItemToDelete(null);
  }

  const handleAddIngredient = () => {
    const ingredientIdEl = document.getElementById('new-ingredient-id') as HTMLSelectElement;
    const quantityEl = document.getElementById('new-ingredient-qty') as HTMLInputElement;
    
    const ingredientId = ingredientIdEl.value;
    const quantity = parseFloat(quantityEl.value);

    if (!ingredientId || isNaN(quantity) || quantity <= 0) {
        setToast("Please select an ingredient and enter a valid quantity.", "error");
        return;
    }

    if (currentItem.recipe?.some(item => item.inventoryItemId === ingredientId)) {
        setToast("Ingredient already in recipe.", "error");
        return;
    }

    const newRecipeItem: RecipeItem = { inventoryItemId: ingredientId, quantity };
    setCurrentItem(prev => ({
        ...prev,
        recipe: [...(prev.recipe || []), newRecipeItem]
    }));
    
    ingredientIdEl.value = '';
    quantityEl.value = '';
  };

  const handleRemoveIngredient = (indexToRemove: number) => {
    setCurrentItem(prev => ({
        ...prev,
        recipe: prev.recipe?.filter((_, index) => index !== indexToRemove)
    }));
  };

  // --- Option handlers ---
  const handleAddOptionGroup = () => {
    const newGroup: MenuItemOptionGroup = {
      id: generateId(),
      name: 'New Option Group',
      type: 'required',
      choices: [],
    };
    setCurrentItem(prev => ({...prev, options: [...(prev.options || []), newGroup]}));
  };

  const handleUpdateOptionGroup = (groupId: string, field: keyof MenuItemOptionGroup, value: any) => {
    setCurrentItem(prev => ({
      ...prev,
      options: prev.options?.map(group => group.id === groupId ? {...group, [field]: value} : group)
    }));
  };

  const handleRemoveOptionGroup = (groupId: string) => {
    setCurrentItem(prev => ({
      ...prev,
      options: prev.options?.filter(group => group.id !== groupId)
    }));
  };

  const handleAddOptionChoice = (groupId: string) => {
    const newChoice: MenuItemOptionChoice = {
      id: generateId(),
      name: 'New Choice',
      priceAdjustment: 0,
    };
    setCurrentItem(prev => ({
      ...prev,
      options: prev.options?.map(group => 
        group.id === groupId 
          ? {...group, choices: [...group.choices, newChoice]}
          : group
      )
    }));
  };

  const handleUpdateOptionChoice = (groupId: string, choiceId: string, field: keyof MenuItemOptionChoice, value: any) => {
    setCurrentItem(prev => ({
      ...prev,
      options: prev.options?.map(group => 
        group.id === groupId
          ? {...group, choices: group.choices.map(choice => 
              choice.id === choiceId ? {...choice, [field]: value} : choice
            )}
          : group
      )
    }));
  };

  const handleRemoveOptionChoice = (groupId: string, choiceId: string) => {
    setCurrentItem(prev => ({
      ...prev,
      options: prev.options?.map(group => 
        group.id === groupId
          ? {...group, choices: group.choices.filter(choice => choice.id !== choiceId)}
          : group
      )
    }));
  };

  return (
    <div className="space-y-6">
        <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <h1 className="text-2xl font-bold text-gray-800 dark:text-gray-100">Menu Management</h1>
            <div className="flex items-center gap-2 w-full md:w-auto">
                <div className="relative flex-grow">
                    <Input 
                        placeholder="Search menu..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="pl-10"
                    />
                    <Icons.search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400"/>
                </div>
                 <Button onClick={() => setIsAnalysisModalOpen(true)} variant="secondary" className="flex-shrink-0" leftIcon={<Icons.sparkle className="w-4 h-4"/>}>
                    AI Analysis
                </Button>
                <Button onClick={() => openModal()} className="flex-shrink-0">Add Item</Button>
            </div>
        </div>

        <div className="flex space-x-2 overflow-x-auto pb-2 -mx-1 px-1">
            {categories.map(cat => (
                <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`px-4 py-2 text-sm font-medium rounded-full whitespace-nowrap transition-colors ${
                    activeCategory === cat ? 'bg-primary-600 text-white' : 'bg-light-card dark:bg-dark-card hover:bg-gray-200 dark:hover:bg-gray-700'
                }`}
                >
                {cat}
                </button>
            ))}
        </div>
        
        {filteredMenuItems.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {filteredMenuItems.map(item => (
                    <MenuItemCardComponent key={item.id} item={item} onEdit={openModal} onDelete={handleDelete} />
                ))}
            </div>
        ) : (
             <div className="text-center py-16 text-gray-500">
                <p>No menu items found for the current filter.</p>
             </div>
        )}

      <Modal isOpen={isModalOpen} onClose={closeModal} title={'id' in currentItem ? 'Edit Menu Item' : 'Add New Item'}>
        <form onSubmit={handleSave} className="space-y-4 max-h-[80vh] overflow-y-auto pr-4">
            <Input label="Item Name" id="name" name="name" type="text" value={currentItem.name} onChange={handleChange} required/>
            <Input label="Category" id="category" name="category" type="text" value={currentItem.category} onChange={handleChange} required/>
            <Input label="Price" id="price" name="price" type="number" step="0.01" value={currentItem.price} onChange={handleChange} required/>
            <Input label="Set Stock (Daily Limit)" id="stock" name="stock" type="number" value={currentItem.stock} onChange={handleChange} required/>
            <Input label="Image URL" id="imageUrl" name="imageUrl" type="text" value={currentItem.imageUrl} onChange={handleChange} />
            
            <div className="space-y-2 pt-4 border-t border-light-border dark:border-dark-border">
              <h4 className="text-md font-medium text-gray-800 dark:text-gray-200">Recipe Ingredients</h4>
              <div className="space-y-2 max-h-40 overflow-y-auto pr-2">
                  {currentItem.recipe?.map((recipeItem, index) => {
                      const ingredient = inventory.find(inv => inv.id === recipeItem.inventoryItemId);
                      return (
                          <div key={index} className="flex items-center justify-between bg-light-bg dark:bg-dark-bg p-2 rounded-md">
                              <div>
                                  <span className="font-semibold">{ingredient?.name || 'Unknown'}</span>
                                  <span className="text-sm text-gray-500"> - {recipeItem.quantity} {ingredient?.unit}</span>
                              </div>
                              <Button type="button" variant="danger" size="sm" onClick={() => handleRemoveIngredient(index)}>X</Button>
                          </div>
                      );
                  })}
                  {(!currentItem.recipe || currentItem.recipe.length === 0) && <p className="text-sm text-gray-500 italic">No ingredients in recipe. Sales will not affect inventory.</p>}
              </div>
              
              <div className="flex items-end space-x-2 pt-2 border-t border-light-border dark:border-dark-border">
                  <div className="flex-grow">
                      <label htmlFor="new-ingredient-id" className="text-sm font-medium text-gray-700 dark:text-gray-300">Ingredient</label>
                      <select id="new-ingredient-id" className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-light-border dark:border-dark-border focus:outline-none focus:ring-primary-500 focus:border-primary-500 sm:text-sm rounded-md bg-light-card dark:bg-dark-card">
                          <option value="">Select...</option>
                          {inventory.map(inv => (
                              <option key={inv.id} value={inv.id} disabled={currentItem.recipe?.some(r => r.inventoryItemId === inv.id)}>{inv.name} ({inv.unit})</option>
                          ))}
                      </select>
                  </div>
                  <div className="w-24">
                       <Input label="Quantity" id="new-ingredient-qty" type="number" step="0.01" placeholder="e.g. 0.5" />
                  </div>
                  <Button type="button" variant="secondary" onClick={handleAddIngredient}>Add</Button>
              </div>
            </div>

            <div className="space-y-4 pt-4 border-t border-light-border dark:border-dark-border">
                <div className="flex justify-between items-center">
                    <h4 className="text-md font-medium text-gray-800 dark:text-gray-200">Menu Options</h4>
                    <Button type="button" variant="secondary" size="sm" onClick={handleAddOptionGroup}>Add Option Group</Button>
                </div>
                <div className="space-y-4">
                    {currentItem.options?.map(group => (
                        <div key={group.id} className="p-3 bg-light-bg dark:bg-dark-bg rounded-md border border-light-border dark:border-dark-border">
                            <div className="flex items-center gap-2 mb-2">
                                <Input containerClassName="flex-grow" id={`group-name-${group.id}`} value={group.name} onChange={e => handleUpdateOptionGroup(group.id, 'name', e.target.value)} />
                                <select value={group.type} onChange={e => handleUpdateOptionGroup(group.id, 'type', e.target.value)} className="block w-40 text-sm border-light-border dark:border-dark-border focus:ring-primary-500 focus:border-primary-500 rounded-md bg-light-card dark:bg-dark-card">
                                    <option value="required">Required</option>
                                    <option value="optional">Optional</option>
                                    <option value="multiple">Multiple Choice</option>
                                </select>
                                <Button type="button" variant="danger" size="sm" onClick={() => handleRemoveOptionGroup(group.id)}>X</Button>
                            </div>
                            <div className="space-y-2 pl-2">
                                {group.choices.map(choice => (
                                    <div key={choice.id} className="flex items-center gap-2">
                                        <Input placeholder="Choice Name" containerClassName="flex-grow" id={`choice-name-${choice.id}`} value={choice.name} onChange={e => handleUpdateOptionChoice(group.id, choice.id, 'name', e.target.value)} />
                                        <Input placeholder="Price Adj." containerClassName="w-32" type="number" step="0.01" id={`choice-price-${choice.id}`} value={choice.priceAdjustment} onChange={e => handleUpdateOptionChoice(group.id, choice.id, 'priceAdjustment', parseFloat(e.target.value) || 0)} />
                                        <Button type="button" variant="danger" size="sm" onClick={() => handleRemoveOptionChoice(group.id, choice.id)}>-</Button>
                                    </div>
                                ))}
                                <Button type="button" variant="outline" size="sm" onClick={() => handleAddOptionChoice(group.id)}>+ Add Choice</Button>
                            </div>
                        </div>
                    ))}
                </div>
            </div>


             <div>
                <label htmlFor="isAvailable" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Availability</label>
                <select id="isAvailable" name="isAvailable" value={String(currentItem.isAvailable)} onChange={handleChange} className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-light-border dark:border-dark-border focus:outline-none focus:ring-primary-500 focus:border-primary-500 sm:text-sm rounded-md bg-light-card dark:bg-dark-card">
                    <option value="true">Available</option>
                    <option value="false">Unavailable</option>
                </select>
            </div>
            <div className="flex justify-end space-x-2 pt-4 sticky bottom-0 bg-light-card dark:bg-dark-card py-2 -mx-4 px-4">
                <Button type="button" variant="secondary" onClick={closeModal}>Cancel</Button>
                <Button type="submit">Save</Button>
            </div>
        </form>
      </Modal>
      <ConfirmationModal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        onConfirm={confirmDelete}
        title="Confirm Deletion"
        confirmText="Delete"
        confirmVariant="danger"
      >
        Are you sure you want to delete this menu item? This action cannot be undone.
      </ConfirmationModal>
       <AIMenuAnalysisModal isOpen={isAnalysisModalOpen} onClose={() => setIsAnalysisModalOpen(false)} />
    </div>
  );
};

export default MenuPage;