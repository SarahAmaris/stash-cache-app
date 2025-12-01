import { useState, useEffect } from 'react';
import { supabase, Fabric } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { Upload, X, Palette } from 'lucide-react';
import { extractDominantColors, getColorName } from '../utils/colorExtraction';

type FabricFormProps = {
  onSuccess: () => void;
  onCancel: () => void;
  fabric?: Fabric;
};

export function FabricForm({ onSuccess, onCancel, fabric }: FabricFormProps) {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(fabric?.image_url || null);
  const [extractedColors, setExtractedColors] = useState<string[]>(fabric?.dominant_colors || []);
  const [extractingColors, setExtractingColors] = useState(false);

  const [formData, setFormData] = useState({
    manufacturer: fabric?.manufacturer || '',
    designer: fabric?.designer || '',
    sku: fabric?.sku || '',
    collection_name: fabric?.collection_name || '',
    print_name: fabric?.print_name || '',
    color: fabric?.color || '',
    fabric_content: fabric?.fabric_content || '',
    quantity: fabric?.quantity?.toString() || '',
    quantity_unit: fabric?.quantity_unit || 'yards',
    purchase_date: fabric?.purchase_date || '',
    purchase_price: fabric?.purchase_price?.toString() || '',
    purchase_price_unit: fabric?.purchase_price_unit || 'per yard',
    shop_name: fabric?.shop_name || '',
    is_sample: fabric?.is_sample || false,
    care_instructions: fabric?.care_instructions || '',
    notes: fabric?.notes || '',
  });

  const [selectedPurposes, setSelectedPurposes] = useState<string[]>(fabric?.purpose || []);
  const [fabricWidth, setFabricWidth] = useState<string>(fabric?.fabric_width || '');
  const [fabricWeight, setFabricWeight] = useState<string>(fabric?.fabric_weight || '');
  const [fabricType, setFabricType] = useState<string>(fabric?.fabric_type || '');

  const purposeOptions = ['Garment', 'Quilting', 'Projects', 'Bag Making'];

  const fabricWeightOptions = {
    Light: ['Batiste', 'Chiffon', 'Cotton Lawn', 'Cotton Voile', 'Gauze', 'Knits', 'Rayon', 'Shot Cotton', 'Silk', 'Tencel', 'Viscose', 'Yarn-Dyed Woven'],
    Medium: ['Broadcloth', 'Chambray', 'Corduroy', 'Jersey Knits', 'Linen', 'Oxford', 'Poplin', 'Quilting Cotton', 'Satin', 'Shirting', 'Twill', 'Yarn-Dyed Woven'],
    Heavy: ['Brocade', 'Canvas', 'Denim', 'Duck Cloth', 'Jaquard', 'Leather', 'Ponte', 'Sweatshirt Jersey Knit', 'Wool', 'Yarn-dyed Woven']
  };

  const togglePurpose = (purpose: string) => {
    setSelectedPurposes(prev =>
      prev.includes(purpose)
        ? prev.filter(p => p !== purpose)
        : [...prev, purpose]
    );
  };

  const handleImageChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setImageFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);

      setExtractingColors(true);
      try {
        const colors = await extractDominantColors(file, 8);
        setExtractedColors(colors);
      } catch (err) {
        console.error('Error extracting colors:', err);
      } finally {
        setExtractingColors(false);
      }
    }
  };

  const extractColorsFromExistingImage = async () => {
    if (!imagePreview) return;

    setExtractingColors(true);
    try {
      const response = await fetch(imagePreview);
      const blob = await response.blob();
      const file = new File([blob], 'image.jpg', { type: blob.type });
      const colors = await extractDominantColors(file, 8);
      setExtractedColors(colors);
    } catch (err) {
      console.error('Error extracting colors:', err);
      alert('Failed to extract colors from image. Please try uploading the image again.');
    } finally {
      setExtractingColors(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && e.target instanceof HTMLInputElement) {
      e.preventDefault();
      const form = e.currentTarget as HTMLFormElement;
      const inputs = Array.from(form.querySelectorAll('input, select, textarea, button'));
      const currentIndex = inputs.indexOf(e.target);
      const nextElement = inputs[currentIndex + 1] as HTMLElement;
      if (nextElement && nextElement.tagName !== 'BUTTON') {
        nextElement.focus();
      }
    }
  };

  const parseFractionInput = (input: string): number => {
    input = input.trim();

    const fractionMap: { [key: string]: number } = {
      '⅛': 0.125, '¼': 0.25, '⅓': 0.333, '⅜': 0.375,
      '½': 0.5, '⅝': 0.625, '⅔': 0.666, '¾': 0.75, '⅞': 0.875
    };

    for (const [symbol, value] of Object.entries(fractionMap)) {
      if (input.includes(symbol)) {
        const parts = input.split(symbol);
        const whole = parts[0].trim() ? parseFloat(parts[0]) : 0;
        return whole + value;
      }
    }

    const mixedMatch = input.match(/^(\d+)\s+(\d+)\/(\d+)$/);
    if (mixedMatch) {
      const whole = parseInt(mixedMatch[1]);
      const numerator = parseInt(mixedMatch[2]);
      const denominator = parseInt(mixedMatch[3]);
      return whole + numerator / denominator;
    }

    const fractionMatch = input.match(/^(\d+)\/(\d+)$/);
    if (fractionMatch) {
      const numerator = parseInt(fractionMatch[1]);
      const denominator = parseInt(fractionMatch[2]);
      return numerator / denominator;
    }

    return parseFloat(input) || 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    setLoading(true);
    setError('');

    try {
      let imageUrl = fabric?.image_url || null;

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
        image_url: imageUrl,
        purpose: selectedPurposes.length > 0 ? selectedPurposes : null,
        manufacturer: formData.manufacturer || null,
        designer: formData.designer || null,
        sku: formData.sku || null,
        collection_name: formData.collection_name || null,
        print_name: formData.print_name || null,
        color: formData.color || null,
        fabric_content: formData.fabric_content || null,
        quantity: formData.quantity_unit === 'scraps' ? 0 : parseFractionInput(formData.quantity),
        quantity_unit: formData.quantity_unit === 'scraps' ? formData.quantity : formData.quantity_unit,
        fabric_width: fabricWidth || null,
        fabric_weight: fabricWeight || null,
        fabric_type: fabricType || null,
        purchase_date: formData.purchase_date || null,
        purchase_price: formData.purchase_price ? parseFloat(formData.purchase_price) : null,
        purchase_price_unit: formData.purchase_price_unit || null,
        shop_name: formData.shop_name || null,
        is_sample: formData.is_sample,
        care_instructions: formData.care_instructions || null,
        notes: formData.notes || null,
        dominant_colors: extractedColors.length > 0 ? extractedColors.map(hex => getColorName(hex)) : null,
      };

      let error;
      if (fabric) {
        const result = await supabase
          .from('fabrics')
          .update(dataToSave)
          .eq('id', fabric.id);
        error = result.error;
      } else {
        const result = await supabase
          .from('fabrics')
          .insert({
            ...dataToSave,
            user_id: user.id,
          });
        error = result.error;
      }

      if (error) throw error;

      onSuccess();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
          <h2 className="text-2xl font-bold text-gray-800">{fabric ? 'Edit Fabric' : 'Add New Fabric'}</h2>
          <button
            onClick={onCancel}
            className="text-gray-500 hover:text-gray-700 transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        <form onSubmit={handleSubmit} onKeyDown={handleKeyDown} className="p-6 space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Fabric Photo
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
                  {extractedColors.length === 0 && (
                    <div className="mt-4">
                      <button
                        type="button"
                        onClick={extractColorsFromExistingImage}
                        disabled={extractingColors}
                        className="px-4 py-2 bg-navy-600 text-white rounded-lg hover:bg-navy-700 transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 mx-auto"
                      >
                        <Palette className="w-4 h-4" />
                        {extractingColors ? 'Extracting Colors...' : 'Extract Colors from Image'}
                      </button>
                    </div>
                  )}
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
                    <label className="cursor-pointer px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors font-medium">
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
                  <p className="text-sm text-gray-500 mt-3">PNG, JPG up to 10MB</p>
                </div>
              )}
            </div>
          </div>

          {extractedColors.length > 0 && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <Palette className="w-4 h-4 inline mr-2" />
                Extracted Colors
              </label>
              <div className="flex flex-wrap gap-2">
                {extractedColors.map((color, index) => (
                  <div
                    key={index}
                    className="flex items-center gap-2 bg-gray-50 rounded-lg p-2"
                  >
                    <div
                      className="w-10 h-10 rounded border border-gray-300"
                      style={{ backgroundColor: color }}
                      title={color}
                    />
                    <span className="text-xs font-mono text-gray-600">{color}</span>
                  </div>
                ))}
              </div>
              <p className="text-xs text-gray-500 mt-2">
                These colors were automatically extracted from your image and will be used for color-based search.
              </p>
            </div>
          )}

          {extractingColors && (
            <div className="text-center py-2">
              <p className="text-sm text-gray-600">Extracting colors from image...</p>
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-3">
              Purpose
            </label>
            <div className="flex flex-wrap gap-2">
              {purposeOptions.map(purpose => (
                <button
                  key={purpose}
                  type="button"
                  onClick={() => togglePurpose(purpose)}
                  className={`px-4 py-2 rounded-lg font-medium transition-all ${
                    selectedPurposes.includes(purpose)
                      ? 'bg-chartreuse-500 text-white shadow-md'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  {purpose}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Manufacturer
              </label>
              <input
                type="text"
                value={formData.manufacturer}
                onChange={(e) => setFormData({ ...formData, manufacturer: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-chartreuse-500 focus:border-transparent"
                placeholder="e.g., Moda, Riley Blake"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Designer
              </label>
              <input
                type="text"
                value={formData.designer}
                onChange={(e) => setFormData({ ...formData, designer: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-chartreuse-500 focus:border-transparent"
                placeholder="e.g., Anna Maria Horner"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                SKU
              </label>
              <input
                type="text"
                value={formData.sku}
                onChange={(e) => setFormData({ ...formData, sku: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-chartreuse-500 focus:border-transparent"
                placeholder="Product code"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Collection Name
              </label>
              <input
                type="text"
                value={formData.collection_name}
                onChange={(e) => setFormData({ ...formData, collection_name: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-chartreuse-500 focus:border-transparent"
                placeholder="e.g., Spring 2024"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Print Name
              </label>
              <input
                type="text"
                value={formData.print_name}
                onChange={(e) => setFormData({ ...formData, print_name: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-chartreuse-500 focus:border-transparent"
                placeholder="Official print name"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Color
              </label>
              <input
                type="text"
                value={formData.color}
                onChange={(e) => setFormData({ ...formData, color: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-chartreuse-500 focus:border-transparent"
                placeholder="e.g., Navy, Rose"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Fabric Content
              </label>
              <input
                type="text"
                value={formData.fabric_content}
                onChange={(e) => setFormData({ ...formData, fabric_content: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-chartreuse-500 focus:border-transparent"
                placeholder="e.g., 100% Cotton"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Fabric Width
              </label>
              <select
                value={fabricWidth}
                onChange={(e) => setFabricWidth(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-chartreuse-500 focus:border-transparent"
              >
                <option value="">Select fabric width</option>
                <option value="42&quot;/44&quot;">42"/44"</option>
                <option value="56&quot;/58&quot;">56"/58"</option>
                <option value="108&quot;">108"</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Fabric Weight
              </label>
              <select
                value={fabricWeight}
                onChange={(e) => {
                  setFabricWeight(e.target.value);
                  setFabricType('');
                }}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-chartreuse-500 focus:border-transparent"
              >
                <option value="">Select fabric weight</option>
                <option value="Light">Light</option>
                <option value="Medium">Medium</option>
                <option value="Heavy">Heavy</option>
              </select>
            </div>

            {fabricWeight && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Fabric Type
                </label>
                <select
                  value={fabricType}
                  onChange={(e) => setFabricType(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-chartreuse-500 focus:border-transparent"
                >
                  <option value="">Select fabric type</option>
                  {fabricWeightOptions[fabricWeight as keyof typeof fabricWeightOptions]?.map(type => (
                    <option key={type} value={type}>{type}</option>
                  ))}
                </select>
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                {formData.quantity_unit === 'scraps' ? 'Dimensions *' : 'Quantity *'}
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={formData.quantity}
                  onChange={(e) => setFormData({ ...formData, quantity: e.target.value })}
                  className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-chartreuse-500 focus:border-transparent"
                  placeholder={formData.quantity_unit === 'scraps' ? '8" x 14"' : 'e.g., 1.5, 1 1/2, or 1 ½'}
                  required
                />
                <select
                  value={formData.quantity_unit}
                  onChange={(e) => setFormData({ ...formData, quantity_unit: e.target.value })}
                  className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-chartreuse-500 focus:border-transparent"
                >
                  <option value="yards">Yards</option>
                  <option value="meters">Meters</option>
                  <option value="fat quarters">Fat Quarters</option>
                  <option value="scraps">Scraps</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Purchase Date
              </label>
              <input
                type="date"
                value={formData.purchase_date}
                onChange={(e) => setFormData({ ...formData, purchase_date: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-chartreuse-500 focus:border-transparent"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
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
                    className="w-full pl-8 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-chartreuse-500 focus:border-transparent"
                    placeholder="0.00"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Price Unit
                </label>
                <select
                  value={formData.purchase_price_unit}
                  onChange={(e) => setFormData({ ...formData, purchase_price_unit: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-chartreuse-500 focus:border-transparent"
                >
                  <option value="per yard">Per Yard</option>
                  <option value="per half yard">Per Half Yard</option>
                  <option value="per meter">Per Meter</option>
                  <option value="per fat quarter">Per Fat Quarter</option>
                  <option value="total">Total Price</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Shop Name
              </label>
              <input
                type="text"
                value={formData.shop_name}
                onChange={(e) => setFormData({ ...formData, shop_name: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-chartreuse-500 focus:border-transparent"
                placeholder="Where you bought it"
              />
            </div>

            <div className="flex items-center">
              <input
                type="checkbox"
                id="is_sample"
                checked={formData.is_sample}
                onChange={(e) => setFormData({ ...formData, is_sample: e.target.checked })}
                className="w-4 h-4 text-chartreuse-600 border-gray-300 rounded focus:ring-chartreuse-500"
              />
              <label htmlFor="is_sample" className="ml-2 text-sm font-medium text-gray-700">
                Manufacturer Sample
              </label>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Care Instructions
            </label>
            <textarea
              value={formData.care_instructions}
              onChange={(e) => setFormData({ ...formData, care_instructions: e.target.value })}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-chartreuse-500 focus:border-transparent"
              rows={2}
              placeholder="Washing and care details"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Notes
            </label>
            <textarea
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-chartreuse-500 focus:border-transparent"
              rows={3}
              placeholder="Any additional notes"
            />
          </div>

          {error && (
            <div className="bg-red-50 text-red-600 px-4 py-3 rounded-lg text-sm">
              {error}
            </div>
          )}

          <div className="flex gap-4">
            <button
              type="button"
              onClick={onCancel}
              className="flex-1 px-6 py-3 border border-gray-300 text-gray-700 rounded-lg font-medium hover:bg-gray-50 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 px-6 py-3 bg-navy-700 text-white rounded-lg font-medium hover:bg-navy-800 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'Saving...' : (fabric ? 'Update' : 'Add Fabric')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
