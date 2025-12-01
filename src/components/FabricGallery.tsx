import { useState, useEffect } from 'react';
import { Fabric, supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { FabricCard } from './FabricCard';
import { FabricDetail } from './FabricDetail';
import { FabricForm } from './FabricForm';
import { Plus, Search, Filter, Palette, X } from 'lucide-react';

export function FabricGallery() {
  const { user } = useAuth();
  const [fabrics, setFabrics] = useState<Fabric[]>([]);
  const [filteredFabrics, setFilteredFabrics] = useState<Fabric[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedFabric, setSelectedFabric] = useState<Fabric | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [editingFabric, setEditingFabric] = useState<Fabric | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState<'all' | 'samples' | 'purchased'>('all');
  const [selectedColor, setSelectedColor] = useState<string | null>(null);
  const [availableColors, setAvailableColors] = useState<string[]>([]);

  useEffect(() => {
    loadFabrics();
  }, [user]);

  useEffect(() => {
    filterFabrics();
    extractAvailableColors();
  }, [fabrics, searchQuery, filterType, selectedColor]);

  const extractAvailableColors = () => {
    const colorsSet = new Set<string>();
    fabrics.forEach(fabric => {
      if (fabric.dominant_colors) {
        fabric.dominant_colors.forEach(color => colorsSet.add(color));
      }
    });
    setAvailableColors(Array.from(colorsSet).sort());
  };

  const loadFabrics = async () => {
    if (!user) return;

    setLoading(true);
    const { data, error } = await supabase
      .from('fabrics')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error loading fabrics:', error);
    } else if (data) {
      setFabrics(data);
    }
    setLoading(false);
  };

  const colorRelationships: { [key: string]: string[] } = {
    'blue': ['blue', 'navy', 'midnight', 'azure', 'cerulean', 'cobalt', 'sapphire', 'teal', 'turquoise', 'cyan'],
    'navy': ['navy', 'midnight', 'dark blue'],
    'teal': ['teal', 'turquoise', 'cyan', 'aqua'],
    'green': ['green', 'lime', 'olive', 'forest', 'mint', 'sage', 'emerald', 'teal'],
    'yellow': ['yellow', 'gold', 'lemon', 'mustard', 'amber'],
    'orange': ['orange', 'coral', 'peach', 'tangerine', 'rust'],
    'red': ['red', 'crimson', 'scarlet', 'burgundy', 'maroon', 'rose', 'pink'],
    'pink': ['pink', 'rose', 'magenta', 'fuchsia', 'coral'],
    'purple': ['purple', 'violet', 'lavender', 'plum', 'magenta', 'mauve'],
    'brown': ['brown', 'tan', 'beige', 'taupe', 'chocolate', 'coffee', 'rust'],
    'gray': ['gray', 'grey', 'silver', 'charcoal', 'slate'],
    'white': ['white', 'cream', 'ivory', 'pearl'],
    'black': ['black', 'charcoal', 'ebony'],
    'neutral': ['beige', 'brown', 'gray', 'grey', 'black', 'tan', 'sand', 'ivory', 'champagne', 'off white', 'cream', 'taupe', 'khaki', 'stone', 'linen', 'ecru', 'wheat', 'bone', 'charcoal', 'slate', 'silver', 'white']
  };

  const matchesColorSearch = (fabricColor: string | null, query: string): boolean => {
    if (!fabricColor) return false;
    const lowerColor = fabricColor.toLowerCase();
    const lowerQuery = query.toLowerCase();

    if (lowerColor.includes(lowerQuery)) return true;

    for (const [searchTerm, relatedColors] of Object.entries(colorRelationships)) {
      if (lowerQuery === searchTerm || lowerQuery.includes(searchTerm)) {
        if (relatedColors.some(related => lowerColor.includes(related))) {
          return true;
        }
      }
    }

    return false;
  };

  const filterFabrics = () => {
    let filtered = fabrics;

    if (filterType === 'samples') {
      filtered = filtered.filter((f) => f.is_sample);
    } else if (filterType === 'purchased') {
      filtered = filtered.filter((f) => !f.is_sample);
    }

    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(
        (f) =>
          f.print_name?.toLowerCase().includes(query) ||
          f.manufacturer?.toLowerCase().includes(query) ||
          f.designer?.toLowerCase().includes(query) ||
          matchesColorSearch(f.color, query) ||
          f.purpose?.some(p => p.toLowerCase().includes(query)) ||
          f.dominant_colors?.some(c => c.toLowerCase().includes(query) || matchesColorSearch(c, query))
      );
    }

    if (selectedColor) {
      filtered = filtered.filter(
        (f) => f.dominant_colors?.includes(selectedColor)
      );
    }

    setFilteredFabrics(filtered);
  };

  const handleFormSuccess = () => {
    setShowForm(false);
    setEditingFabric(null);
    loadFabrics();
  };

  const handleEdit = () => {
    setEditingFabric(selectedFabric);
    setSelectedFabric(null);
  };

  const handleDelete = () => {
    setSelectedFabric(null);
    loadFabrics();
  };

  const totalQuantity = fabrics.reduce((sum, f) => {
    if (f.quantity_unit === 'yards') return sum + f.quantity;
    return sum;
  }, 0);

  const scrapCount = fabrics.filter(f => f.quantity_unit === 'scraps').length;

  const formatTotalYardage = (yards: number): string => {
    const whole = Math.floor(yards);
    const fractional = yards - whole;

    if (fractional === 0) return `${whole}`;

    const fractions: { [key: number]: string } = {
      0.125: '⅛', 0.25: '¼', 0.333: '⅓', 0.375: '⅜',
      0.5: '½', 0.625: '⅝', 0.666: '⅔', 0.75: '¾', 0.875: '⅞'
    };

    for (const [dec, frac] of Object.entries(fractions)) {
      if (Math.abs(fractional - parseFloat(dec)) < 0.02) {
        return whole > 0 ? `${whole} ${frac}` : frac;
      }
    }

    return yards.toFixed(2);
  };

  return (
    <div>
      <div className="mb-6">
        <div className="flex items-center justify-between mb-4">
          <p className="text-sm text-gray-600">
            {fabrics.length} {fabrics.length === 1 ? 'fabric' : 'fabrics'}
            {totalQuantity > 0 && ` • ${formatTotalYardage(totalQuantity)} yards`}
            {scrapCount > 0 && ` and ${scrapCount} ${scrapCount === 1 ? 'piece' : 'pieces'}`}
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by name, manufacturer, designer, or color..."
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-chartreuse-500 focus:border-transparent"
              />
            </div>

            <div className="flex gap-2">
              <div className="flex items-center gap-2 px-3 py-2 bg-gray-100 rounded-lg">
                <Filter className="w-5 h-5 text-gray-600" />
                <select
                  value={filterType}
                  onChange={(e) => setFilterType(e.target.value as typeof filterType)}
                  className="bg-transparent text-sm font-medium text-gray-700 focus:outline-none"
                >
                  <option value="all">All</option>
                  <option value="purchased">Purchased</option>
                  <option value="samples">Samples</option>
                </select>
              </div>

              <button
                onClick={() => setShowForm(true)}
                className="flex items-center gap-2 px-4 py-2 bg-navy-700 text-white rounded-lg hover:bg-navy-800 transition-colors font-medium"
              >
                <Plus className="w-5 h-5" />
                <span className="hidden sm:inline">Add Fabric</span>
              </button>
            </div>
        </div>

        {availableColors.length > 0 && (
          <div className="bg-white px-6 py-4 border-b border-gray-200">
            <div className="flex items-start gap-3">
              <Palette className="w-5 h-5 text-gray-600 mt-1 flex-shrink-0" />
              <div className="flex-1">
                <h3 className="text-sm font-medium text-gray-700 mb-2">
                  Filter by Color
                </h3>
                <div className="flex flex-wrap gap-2">
                  {availableColors.slice(0, 20).map((color) => (
                    <button
                      key={color}
                      onClick={() => setSelectedColor(selectedColor === color ? null : color)}
                      className={`group relative flex items-center gap-2 px-3 py-2 rounded-lg border-2 transition-all ${
                        selectedColor === color
                          ? 'border-chartreuse-500 bg-chartreuse-50'
                          : 'border-gray-200 hover:border-gray-300 bg-white'
                      }`}
                      title={color}
                    >
                      <div
                        className="w-6 h-6 rounded border border-gray-300 shadow-sm"
                        style={{ backgroundColor: color }}
                      />
                      <span className="text-xs font-mono text-gray-600">{color}</span>
                      {selectedColor === color && (
                        <X className="w-3 h-3 text-chartreuse-600" />
                      )}
                    </button>
                  ))}
                </div>
                {selectedColor && (
                  <button
                    onClick={() => setSelectedColor(null)}
                    className="mt-2 text-sm text-gray-600 hover:text-gray-800 flex items-center gap-1"
                  >
                    <X className="w-4 h-4" />
                    Clear color filter
                  </button>
                )}
              </div>
            </div>
          </div>
        )}
      </div>

      {loading ? (
          <div className="flex items-center justify-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-chartreuse-600"></div>
          </div>
        ) : filteredFabrics.length === 0 ? (
          <div className="text-center py-12">
            <Package className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-800 mb-2">
              {searchQuery || filterType !== 'all' || selectedColor ? 'No fabrics found' : 'No fabrics yet'}
            </h3>
            <p className="text-gray-600 mb-6">
              {searchQuery || filterType !== 'all' || selectedColor
                ? 'Try adjusting your search or filters'
                : 'Start building your fabric stash by adding your first fabric'}
            </p>
            {!searchQuery && filterType === 'all' && !selectedColor && (
              <button
                onClick={() => setShowForm(true)}
                className="inline-flex items-center gap-2 px-6 py-3 bg-navy-700 text-white rounded-lg hover:bg-navy-800 transition-colors font-medium"
              >
                <Plus className="w-5 h-5" />
                Add Your First Fabric
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredFabrics.map((fabric) => (
              <FabricCard
                key={fabric.id}
                fabric={fabric}
                onClick={() => setSelectedFabric(fabric)}
              />
            ))}
          </div>
        )}

      {showForm && (
        <FabricForm onSuccess={handleFormSuccess} onCancel={() => setShowForm(false)} />
      )}

      {editingFabric && (
        <FabricForm
          fabric={editingFabric}
          onSuccess={handleFormSuccess}
          onCancel={() => setEditingFabric(null)}
        />
      )}

      {selectedFabric && (
        <FabricDetail
          fabric={selectedFabric}
          onClose={() => setSelectedFabric(null)}
          onDelete={handleDelete}
          onEdit={handleEdit}
        />
      )}
    </div>
  );
}

function Package({ className }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M16.5 9.4 7.55 4.24" />
      <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
      <polyline points="3.29 7 12 12 20.71 7" />
      <line x1="12" x2="12" y1="22" y2="12" />
    </svg>
  );
}
