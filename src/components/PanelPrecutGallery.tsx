import { useState, useEffect } from 'react';
import { PanelPrecut, supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { PanelPrecutCard } from './PanelPrecutCard';
import { PanelPrecutDetail } from './PanelPrecutDetail';
import { PanelPrecutForm } from './PanelPrecutForm';
import { Plus, Search } from 'lucide-react';

export function PanelPrecutGallery() {
  const { user } = useAuth();
  const [items, setItems] = useState<PanelPrecut[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [selectedItem, setSelectedItem] = useState<PanelPrecut | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [editingItem, setEditingItem] = useState<PanelPrecut | null>(null);

  useEffect(() => {
    loadItems();
  }, [user]);

  const loadItems = async () => {
    if (!user) return;
    setLoading(true);
    const { data, error } = await supabase
      .from('panels_precuts')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error:', error);
    } else if (data) {
      setItems(data);
    }
    setLoading(false);
  };

  const filteredItems = items.filter(item => {
    if (!searchQuery) return true;
    const query = searchQuery.toLowerCase();
    return (
      item.print_name?.toLowerCase().includes(query) ||
      item.collection_name?.toLowerCase().includes(query) ||
      item.designer?.toLowerCase().includes(query) ||
      item.item_type?.toLowerCase().includes(query)
    );
  });

  const totalCount = items.reduce((sum, item) => sum + item.quantity, 0);

  const handleFormSuccess = () => {
    setShowForm(false);
    setEditingItem(null);
    loadItems();
  };

  const handleEdit = () => {
    setEditingItem(selectedItem);
    setSelectedItem(null);
  };

  const handleDelete = () => {
    setSelectedItem(null);
    loadItems();
  };

  return (
    <div>
      <div className="mb-6">
        <div className="flex items-center justify-between mb-4">
          <p className="text-sm text-gray-600">
            {items.length} {items.length === 1 ? 'item' : 'items'}
            {totalCount > 0 && ` • ${totalCount} total`}
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search panels & precuts..."
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-chartreuse-500 focus:border-transparent"
            />
          </div>
          <button
            onClick={() => setShowForm(true)}
            className="px-6 py-2 bg-chartreuse-500 text-navy-800 rounded-lg hover:bg-chartreuse-600 transition-colors flex items-center gap-2 font-medium"
          >
            <Plus className="w-5 h-5" />
            Add Item
          </button>
        </div>
      </div>

      <div className="mt-6">
        {loading ? (
          <p className="text-gray-500">Loading...</p>
        ) : filteredItems.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-xl text-gray-600">No items found</p>
            <p className="text-gray-500 mt-2">Start by adding your first panel or precut</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredItems.map((item) => (
              <PanelPrecutCard
                key={item.id}
                item={item}
                onClick={() => setSelectedItem(item)}
              />
            ))}
          </div>
        )}
      </div>

      {selectedItem && (
        <PanelPrecutDetail
          item={selectedItem}
          onClose={() => setSelectedItem(null)}
          onEdit={handleEdit}
          onDelete={handleDelete}
        />
      )}

      {(showForm || editingItem) && (
        <PanelPrecutForm
          item={editingItem || undefined}
          onCancel={() => {
            setShowForm(false);
            setEditingItem(null);
          }}
          onSuccess={handleFormSuccess}
        />
      )}
    </div>
  );
}
