import { useState } from 'react';
import { supabase, Notion } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { Upload, X } from 'lucide-react';

type NotionFormProps = {
  onSuccess: () => void;
  onCancel: () => void;
  notion?: Notion;
};

export function NotionForm({ onSuccess, onCancel, notion }: NotionFormProps) {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(notion?.image_url || null);

  const [formData, setFormData] = useState({
    notion_type: notion?.notion_type || '',
    category: notion?.category || '',
    subcategory: notion?.subcategory || '',
    brand: notion?.brand || '',
    product_name: notion?.product_name || '',
    color: notion?.color || '',
    size: notion?.size || '',
    quantity: notion?.quantity?.toString() || '1',
    quantity_unit: notion?.quantity_unit || 'pieces',
    sku: notion?.sku || '',
    purchase_date: notion?.purchase_date || '',
    purchase_price: notion?.purchase_price?.toString() || '',
    shop_name: notion?.shop_name || '',
    notes: notion?.notes || '',
  });

  const categories = [
    'Adhesives',
    'Bag Hardware',
    'Batting',
    'Elastics',
    'Embroidery Supplies',
    'Fabric & Textile Care',
    'Fasteners',
    'Fusible Web',
    'Interfacing',
    'Iron & Ironing Accessories',
    'Labels',
    'Marking',
    'Paper Piecing',
    'Pins & Clips',
    'Rulers & Accessories',
    'Scissors & Cutting',
    'Sewing Machine Supplies',
    'Thread',
    'Trim & Cording',
    'Zippers & Zipper Components',
    'Other'
  ];

  const subcategoryOptions: Record<string, string[]> = {
    'Adhesives': [
      'Basting Spray',
      'Double-Sided Tape',
      'Fabric Glue',
      'Specialty Tape',
      'Other'
    ],
    'Bag Hardware': [
      'Bag Feet',
      'Bag Handles',
      'Bag Stays',
      'Buckles & Closures',
      'Bag Stays & Frames',
      'Grommets & Rivets',
      'Key Fobs',
      'Purse Frames',
      'Rings',
      'Straps & Strapping',
      'Strap Anchors & Connectors',
      'Swivel Hooks',
      'Webbing',
      'Other'
    ],
    'Elastics': [
      'Braided Elastic',
      'Corded Elastic',
      'Flat Elastic',
      'Foldover Elastic',
      'Knit Elastic',
      'PJ & Underwear Elastic',
      'Waistband Elastic',
      'Other'
    ],
    'Fabric & Textile Care': [
      'Starches & Sprays',
      'Coatings and Treatments',
      'Fabric Wash & Stain Removers',
      'Other'
    ],
    'Fasteners': [
      'Hook & Eye',
      'Snaps',
      'Velcro',
      'Other'
    ],
    'Iron & Ironing Accessories': [
      'Clappers & Seam Pressing Tools',
      'Irons & Iron Rests',
      'Pressing Mats',
      'Storage',
      'Other'
    ],
    'Labels': [
      'Quilt Labels',
      'Woven Labels',
      'Other'
    ],
    'Marking': [
      'Chalk',
      'Hera Markers & Tracing Wheels',
      'Markers',
      'Pens',
      'Pencils, Lead, & Erasers'
    ],
    'Paper Piecing': [
      'English Paper Piecing (EPP)',
      'Foundation Paper Piecing',
      'Glue, Sticks, & Refills'
    ],
    'Pins & Clips': [
      'Clips',
      'Pins',
      'Pincushions',
      'Safety Pins',
      'Sewtites',
      'Other'
    ],
    'Rulers & Accessories': [
      'Acrylic Templates',
      'Measuring Tapes',
      'Rulers',
      'Ruler Add-ons',
      'Specialty Rulers',
      'Storage',
      'Other'
    ],
    'Scissors & Cutting': [
      'Craft Knives & Box Openers',
      'Cutting Mats',
      'Replacement Blades',
      'Rotary Cutters',
      'Scissors & Snips',
      'Sharpening Tools',
      'Other'
    ],
    'Sewing Machine Supplies': [
      'Bobbins',
      'Cleaning Tools',
      'Foot Controls',
      'Lights: Add-ons & Extra Bulbs',
      'Needles',
      'Oil',
      'Sewing Feet',
      'Other'
    ],
    'Thread': [
      'Sewing Machine Thread',
      'Hand Sewing & Hand Quilting Thread',
      'Elastic Thread',
      'Specialty Thread',
      'Other'
    ],
    'Trim & Cording': [
      'Cording',
      'Decorative Edging',
      'Ribbon',
      'Other'
    ],
    'Zippers & Zipper Components': [
      'Zipper Assembly Stand',
      'Zipper Pulls',
      'Zipper Charms',
      'Zippers',
      'Other'
    ]
  };

  const getSubcategoriesForCategory = (category: string): string[] => {
    return subcategoryOptions[category] || [];
  };

  const quantityUnits = [
    'pieces',
    'spools',
    'yards',
    'meters',
    'sets',
    'packages'
  ];

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setImageFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    setLoading(true);
    setError('');

    try {
      let imageUrl = notion?.image_url || null;

      if (imageFile) {
        const fileExt = imageFile.name.split('.').pop();
        const fileName = `${user.id}/${Date.now()}.${fileExt}`;

        const { error: uploadError } = await supabase.storage
          .from('fabric-images')
          .upload(fileName, imageFile);

        if (uploadError) throw uploadError;

        const { data } = supabase.storage
          .from('fabric-images')
          .getPublicUrl(fileName);

        imageUrl = data.publicUrl;
      }

      const dataToSave = {
        user_id: user.id,
        image_url: imageUrl,
        notion_type: formData.category,
        category: formData.category,
        subcategory: formData.subcategory || null,
        brand: formData.brand || null,
        product_name: formData.product_name || null,
        color: formData.color || null,
        size: formData.size || null,
        quantity: parseFloat(formData.quantity) || 1,
        quantity_unit: formData.quantity_unit,
        sku: formData.sku || null,
        purchase_date: formData.purchase_date || null,
        purchase_price: formData.purchase_price ? parseFloat(formData.purchase_price) : null,
        shop_name: formData.shop_name || null,
        notes: formData.notes || null,
      };

      if (notion) {
        const { error: updateError } = await supabase
          .from('notions')
          .update(dataToSave)
          .eq('id', notion.id);

        if (updateError) throw updateError;
      } else {
        const { error: insertError } = await supabase
          .from('notions')
          .insert([dataToSave]);

        if (insertError) throw insertError;
      }

      onSuccess();
    } catch (err) {
      console.error('Error saving notion:', err);
      setError(err instanceof Error ? err.message : 'Failed to save notion');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
          <h2 className="text-2xl font-bold text-navy-900">
            {notion ? 'Edit Notion' : 'Add Notion'}
          </h2>
          <button
            onClick={onCancel}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
              {error}
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Photo
            </label>
            <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-chartreuse-500 transition-colors">
              {imagePreview ? (
                <div className="relative">
                  <img
                    src={imagePreview}
                    alt="Preview"
                    className="max-h-64 mx-auto rounded-lg"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      setImageFile(null);
                      setImagePreview(null);
                    }}
                    className="absolute top-2 right-2 bg-red-500 text-white p-2 rounded-full hover:bg-red-600 transition-colors"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <div>
                  <Upload className="w-12 h-12 mx-auto text-gray-400 mb-4" />
                  <div className="flex flex-col sm:flex-row gap-3 justify-center items-center">
                    <label className="cursor-pointer px-4 py-2 bg-chartreuse-500 text-white rounded-lg hover:bg-chartreuse-600 transition-colors font-medium">
                      Choose from Library
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleImageChange}
                        className="hidden"
                      />
                    </label>
                    <label className="cursor-pointer px-4 py-2 bg-navy-600 text-white rounded-lg hover:bg-navy-700 transition-colors font-medium">
                      Take Photo
                      <input
                        type="file"
                        accept="image/*"
                        capture="environment"
                        onChange={handleImageChange}
                        className="hidden"
                      />
                    </label>
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Category *
              </label>
              <select
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value, subcategory: '' })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-chartreuse-500 focus:border-transparent"
                required
              >
                <option value="">Select a category</option>
                {categories.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
            </div>

            {formData.category && getSubcategoriesForCategory(formData.category).length > 0 && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Subcategory
                </label>
                <select
                  value={formData.subcategory}
                  onChange={(e) => setFormData({ ...formData, subcategory: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-chartreuse-500 focus:border-transparent"
                >
                  <option value="">Select a subcategory (optional)</option>
                  {getSubcategoriesForCategory(formData.category).map((subcategory) => (
                    <option key={subcategory} value={subcategory}>
                      {subcategory}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Product Name
              </label>
              <input
                type="text"
                value={formData.product_name}
                onChange={(e) => setFormData({ ...formData, product_name: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-chartreuse-500 focus:border-transparent"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Brand
              </label>
              <input
                type="text"
                value={formData.brand}
                onChange={(e) => setFormData({ ...formData, brand: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-chartreuse-500 focus:border-transparent"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Color
              </label>
              <input
                type="text"
                value={formData.color}
                onChange={(e) => setFormData({ ...formData, color: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-chartreuse-500 focus:border-transparent"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Size
              </label>
              <input
                type="text"
                placeholder="e.g., All Purpose, #5, 1 inch"
                value={formData.size}
                onChange={(e) => setFormData({ ...formData, size: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-chartreuse-500 focus:border-transparent"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                SKU
              </label>
              <input
                type="text"
                value={formData.sku}
                onChange={(e) => setFormData({ ...formData, sku: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-chartreuse-500 focus:border-transparent"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Quantity *
              </label>
              <input
                type="number"
                step="0.1"
                value={formData.quantity}
                onChange={(e) => setFormData({ ...formData, quantity: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-chartreuse-500 focus:border-transparent"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Unit *
              </label>
              <select
                value={formData.quantity_unit}
                onChange={(e) => setFormData({ ...formData, quantity_unit: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-chartreuse-500 focus:border-transparent"
                required
              >
                {quantityUnits.map((unit) => (
                  <option key={unit} value={unit}>
                    {unit.charAt(0).toUpperCase() + unit.slice(1)}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Purchase Date
              </label>
              <input
                type="date"
                value={formData.purchase_date}
                onChange={(e) => setFormData({ ...formData, purchase_date: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-chartreuse-500 focus:border-transparent"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Purchase Price
              </label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500">$</span>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  value={formData.purchase_price}
                  onChange={(e) => setFormData({ ...formData, purchase_price: e.target.value })}
                  className="w-full pl-8 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-chartreuse-500 focus:border-transparent"
                  placeholder="0.00"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Shop Name
              </label>
              <input
                type="text"
                value={formData.shop_name}
                onChange={(e) => setFormData({ ...formData, shop_name: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-chartreuse-500 focus:border-transparent"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Notes
            </label>
            <textarea
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              rows={3}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-chartreuse-500 focus:border-transparent"
            />
          </div>

          <div className="flex gap-3 pt-4">
            <button
              type="button"
              onClick={onCancel}
              className="flex-1 px-6 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
              disabled={loading}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 px-6 py-2 bg-chartreuse-500 text-navy-800 rounded-lg hover:bg-chartreuse-600 transition-colors font-medium disabled:opacity-50"
              disabled={loading}
            >
              {loading ? 'Saving...' : notion ? 'Update' : 'Add Notion'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
