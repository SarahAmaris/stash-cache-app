import { useState, useEffect } from 'react';
import { Pattern, supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { PatternCard } from './PatternCard';
import { PatternDetail } from './PatternDetail';
import { PatternForm } from './PatternForm';
import { Plus, Search, Filter } from 'lucide-react';

export function PatternGallery() {
  const { user } = useAuth();
  const [patterns, setPatterns] = useState<Pattern[]>([]);
  const [filteredPatterns, setFilteredPatterns] = useState<Pattern[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [selectedPattern, setSelectedPattern] = useState<Pattern | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [editingPattern, setEditingPattern] = useState<Pattern | null>(null);

  useEffect(() => {
    if (user) {
      loadPatterns();
    }
  }, [user]);

  useEffect(() => {
    filterPatterns();
  }, [patterns, searchTerm, statusFilter, typeFilter]);

  const loadPatterns = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('patterns')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setPatterns(data || []);
    } catch (err) {
      console.error('Error loading patterns:', err);
    } finally {
      setLoading(false);
    }
  };

  const filterPatterns = () => {
    let filtered = [...patterns];

    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      filtered = filtered.filter(
        (p) =>
          p.pattern_name.toLowerCase().includes(term) ||
          p.designer?.toLowerCase().includes(term)
      );
    }

    if (statusFilter !== 'all') {
      filtered = filtered.filter((p) => p.status === statusFilter);
    }

    if (typeFilter !== 'all') {
      filtered = filtered.filter((p) => p.pattern_type === typeFilter);
    }

    setFilteredPatterns(filtered);
  };

  const handlePatternAdded = () => {
    setShowForm(false);
    setEditingPattern(null);
    setSelectedPattern(null);
    loadPatterns();
  };

  const handleEdit = () => {
    setEditingPattern(selectedPattern);
    setSelectedPattern(null);
  };

  const handlePatternDeleted = () => {
    setSelectedPattern(null);
    loadPatterns();
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-gray-600">Loading patterns...</div>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-8">
        <div className="flex flex-col md:flex-row gap-4 mb-6">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              type="text"
              placeholder="Search patterns..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-chartreuse-500 focus:border-transparent"
            />
          </div>
          <div className="flex gap-2">
            <div className="relative">
              <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-chartreuse-500 focus:border-transparent appearance-none bg-white"
              >
                <option value="all">All Status</option>
                <option value="not_started">Not Started</option>
                <option value="in_progress">In Progress</option>
                <option value="completed">Completed</option>
              </select>
            </div>
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-chartreuse-500 focus:border-transparent appearance-none bg-white"
            >
              <option value="all">All Types</option>
              <option value="paper">Paper</option>
              <option value="pdf">PDF</option>
            </select>
          </div>
        </div>

        <div className="flex items-center justify-between mb-4">
          <p className="text-gray-600">
            {filteredPatterns.length} {filteredPatterns.length === 1 ? 'pattern' : 'patterns'}
          </p>
          <button
            onClick={() => setShowForm(true)}
            className="bg-navy-700 text-white px-6 py-2 rounded-lg hover:bg-navy-800 transition-colors flex items-center gap-2"
          >
            <Plus className="w-5 h-5" />
            Add Pattern
          </button>
        </div>
      </div>

      {filteredPatterns.length === 0 ? (
        <div className="text-center py-12">
          <div className="text-gray-400 mb-4">
            {searchTerm || statusFilter !== 'all' || typeFilter !== 'all'
              ? 'No patterns match your filters'
              : 'No patterns yet'}
          </div>
          {!searchTerm && statusFilter === 'all' && typeFilter === 'all' && (
            <button
              onClick={() => setShowForm(true)}
              className="bg-navy-700 text-white px-6 py-2 rounded-lg hover:bg-navy-800 transition-colors inline-flex items-center gap-2"
            >
              <Plus className="w-5 h-5" />
              Add Your First Pattern
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredPatterns.map((pattern) => (
            <PatternCard
              key={pattern.id}
              pattern={pattern}
              onClick={() => setSelectedPattern(pattern)}
            />
          ))}
        </div>
      )}

      {showForm && (
        <PatternForm onClose={() => setShowForm(false)} onSuccess={handlePatternAdded} />
      )}

      {editingPattern && (
        <PatternForm
          pattern={editingPattern}
          onClose={() => setEditingPattern(null)}
          onSuccess={handlePatternAdded}
        />
      )}

      {selectedPattern && (
        <PatternDetail
          pattern={selectedPattern}
          onClose={() => setSelectedPattern(null)}
          onDelete={handlePatternDeleted}
          onEdit={handleEdit}
        />
      )}
    </div>
  );
}
