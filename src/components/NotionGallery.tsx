import { useState, useEffect } from 'react';
import { Notion, supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { NotionCard } from './NotionCard';
import { NotionDetail } from './NotionDetail';
import { NotionForm } from './NotionForm';
import { Plus, Search } from 'lucide-react';

export function NotionGallery() {
  const { user } = useAuth();
  const [notions, setNotions] = useState<Notion[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [selectedNotion, setSelectedNotion] = useState<Notion | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [editingNotion, setEditingNotion] = useState<Notion | null>(null);

  useEffect(() => {
    loadNotions();
  }, [user]);

  const loadNotions = async () => {
    if (!user) return;
    setLoading(true);
    const { data, error } = await supabase
      .from('notions')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error:', error);
    } else if (data) {
      setNotions(data);
    }
    setLoading(false);
  };

  const filteredNotions = notions.filter(notion => {
    if (!searchQuery) return true;
    const query = searchQuery.toLowerCase();
    return (
      notion.product_name?.toLowerCase().includes(query) ||
      notion.brand?.toLowerCase().includes(query) ||
      notion.notion_type?.toLowerCase().includes(query) ||
      notion.color?.toLowerCase().includes(query)
    );
  });

  const totalCount = notions.length;

  const handleFormSuccess = () => {
    setShowForm(false);
    setEditingNotion(null);
    loadNotions();
  };

  const handleEdit = () => {
    setEditingNotion(selectedNotion);
    setSelectedNotion(null);
  };

  const handleDelete = () => {
    setSelectedNotion(null);
    loadNotions();
  };

  return (
    <div>
      <div className="mb-6">
        <div className="flex items-center justify-between mb-4">
          <p className="text-sm text-gray-600">
            {totalCount} {totalCount === 1 ? 'notion' : 'notions'}
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search notions..."
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-chartreuse-500 focus:border-transparent"
            />
          </div>
          <button
            onClick={() => setShowForm(true)}
            className="px-6 py-2 bg-chartreuse-500 text-navy-800 rounded-lg hover:bg-chartreuse-600 transition-colors flex items-center gap-2 font-medium"
          >
            <Plus className="w-5 h-5" />
            Add Notion
          </button>
        </div>
      </div>

      <div className="mt-6">
        {loading ? (
          <p className="text-gray-500">Loading...</p>
        ) : filteredNotions.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-xl text-gray-600">No notions found</p>
            <p className="text-gray-500 mt-2">Start by adding your first notion</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredNotions.map((notion) => (
              <NotionCard
                key={notion.id}
                notion={notion}
                onClick={() => setSelectedNotion(notion)}
              />
            ))}
          </div>
        )}
      </div>

      {selectedNotion && (
        <NotionDetail
          notion={selectedNotion}
          onClose={() => setSelectedNotion(null)}
          onEdit={handleEdit}
          onDelete={handleDelete}
        />
      )}

      {(showForm || editingNotion) && (
        <NotionForm
          notion={editingNotion || undefined}
          onCancel={() => {
            setShowForm(false);
            setEditingNotion(null);
          }}
          onSuccess={handleFormSuccess}
        />
      )}
    </div>
  );
}
