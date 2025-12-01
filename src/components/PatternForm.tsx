import { useState, useEffect } from 'react';
import { supabase, Pattern } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { Upload, X, Plus } from 'lucide-react';

type PatternFormProps = {
  onClose: () => void;
  onSuccess: () => void;
  pattern?: Pattern;
};

export function PatternForm({ onClose, onSuccess, pattern }: PatternFormProps) {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    pattern_name: pattern?.pattern_name || '',
    designer: pattern?.designer || '',
    category: pattern?.category || '',
    pattern_type: pattern?.pattern_type || '',
    garment_type: pattern?.garment_type || '',
    purchase_location: pattern?.purchase_location || '',
    purchase_price: pattern?.purchase_price?.toString() || '',
    purchase_date: pattern?.purchase_date || '',
    has_fabric: pattern?.has_fabric || false,
    status: pattern?.status || 'not_started',
    notes: pattern?.notes || '',
    tutorial_url: pattern?.tutorial_url || '',
    pattern_corrections: pattern?.pattern_corrections || '',
    quilt_size: pattern?.quilt_size || '',
    requires_precuts: pattern?.requires_precuts || false,
    precut_type: pattern?.precut_type || '',
    precut_quantity: pattern?.precut_quantity?.toString() || '',
    skill_level: pattern?.skill_level || '',
  });

  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(pattern?.image_url || null);
  const [hasMultipleSizes, setHasMultipleSizes] = useState(false);
  const [sizedRequirements, setSizedRequirements] = useState<Array<{
    sizeName: string;
    finishedSize: string;
    fabrics: Array<{ label: string; yardage: string }>;
    notions: Array<{ item: string; quantity: string }>;
  }>>([]);
  const [fabricRequirements, setFabricRequirements] = useState<Array<{ label: string; yardage: string }>>([]);
  const [notionsRequirements, setNotionsRequirements] = useState<Array<{ item: string; quantity: string }>>([]);
  const [selectedWeights, setSelectedWeights] = useState<string[]>([]);
  const [selectedFabrics, setSelectedFabrics] = useState<Record<string, string[]>>({
    Light: [],
    Medium: [],
    Heavy: []
  });
  const [selectedSizes, setSelectedSizes] = useState<string[]>([]);
  const [fabricWidth, setFabricWidth] = useState<string>('');

  const fabricWeightOptions = {
    Light: ['Batiste', 'Chiffon', 'Cotton Lawn', 'Cotton Voile', 'Gauze', 'Knits', 'Rayon', 'Shot Cotton', 'Silk', 'Tencel', 'Viscose', 'Yarn-Dyed Woven'],
    Medium: ['Broadcloth', 'Chambray', 'Corduroy', 'Jersey Knits', 'Linen', 'Oxford', 'Poplin', 'Quilting Cotton', 'Satin', 'Shirting', 'Twill', 'Yarn-Dyed Woven'],
    Heavy: ['Brocade', 'Canvas', 'Denim', 'Duck Cloth', 'Jaquard', 'Leather', 'Ponte', 'Sweatshirt Jersey Knit', 'Wool', 'Yarn-dyed Woven']
  };

  const sizeOptions = ['XXS', 'XS', 'S', 'M', 'L', 'XL', 'XXL', '3XL', '4XL', '00', '0', '2', '4', '6', '8', '10', '12', '14', '16', '18', '20'];

  useEffect(() => {
    if (pattern) {
      if (pattern.suggested_fabrics) {
        try {
          const parsed = JSON.parse(pattern.suggested_fabrics);
          setSelectedWeights(Object.keys(parsed));
          setSelectedFabrics(parsed);
        } catch (e) {
          console.error('Error parsing suggested fabrics:', e);
        }
      }

      if (pattern.garment_size) {
        setSelectedSizes(pattern.garment_size.split(','));
      }

      if (pattern.fabric_width) {
        setFabricWidth(pattern.fabric_width);
      }

      if (pattern.fabric_requirements) {
        if (pattern.fabric_requirements.includes('[SIZE:')) {
          const sizes = pattern.fabric_requirements.split('[SIZE:').filter(s => s.trim());
          const parsed = sizes.map(sizeBlock => {
            const [sizeHeader, ...rest] = sizeBlock.split(']');
            const [sizeName, finishedSize] = sizeHeader.includes('|')
              ? sizeHeader.split('|').map(s => s.trim())
              : [sizeHeader.trim(), ''];
            const content = rest.join(']').trim();
            const [fabricsPart, notionsPart] = content.split('[NOTIONS]');

            const fabrics = fabricsPart ? fabricsPart.trim().split('\n').filter(l => l.trim()).map(line => {
              const [label, yardage] = line.split(': ');
              return { label: label || '', yardage: yardage || '' };
            }) : [];

            const notions = notionsPart ? notionsPart.trim().split('\n').filter(l => l.trim()).map(line => {
              const [item, quantity] = line.split(': ');
              return { item: item || '', quantity: quantity || '' };
            }) : [];

            return { sizeName, finishedSize, fabrics, notions };
          });
          setSizedRequirements(parsed);
          setHasMultipleSizes(true);
        } else {
          const fabrics = pattern.fabric_requirements.split('\n').map(line => {
            const [label, yardage] = line.split(': ');
            return { label: label || '', yardage: yardage || '' };
          });
          setFabricRequirements(fabrics);

          if (pattern.notions_requirements) {
            const notions = pattern.notions_requirements.split('\n').map(line => {
              const [item, quantity] = line.split(': ');
              return { item: item || '', quantity: quantity || '' };
            });
            setNotionsRequirements(notions);
          }
        }
      }
    }
  }, [pattern]);

  useEffect(() => {
    if (formData.category !== 'quilt' && formData.category !== 'bag') {
      setHasMultipleSizes(false);
      setSizedRequirements([]);
    }
  }, [formData.category]);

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

  const addFabricRequirement = () => {
    setFabricRequirements([...fabricRequirements, { label: '', yardage: '' }]);
  };

  const removeFabricRequirement = (index: number) => {
    setFabricRequirements(fabricRequirements.filter((_, i) => i !== index));
  };

  const updateFabricRequirement = (index: number, field: 'label' | 'yardage', value: string) => {
    const updated = [...fabricRequirements];
    updated[index][field] = value;
    setFabricRequirements(updated);
  };

  const addNotionRequirement = () => {
    setNotionsRequirements([...notionsRequirements, { item: '', quantity: '' }]);
  };

  const removeNotionRequirement = (index: number) => {
    setNotionsRequirements(notionsRequirements.filter((_, i) => i !== index));
  };

  const updateNotionRequirement = (index: number, field: 'item' | 'quantity', value: string) => {
    const updated = [...notionsRequirements];
    updated[index][field] = value;
    setNotionsRequirements(updated);
  };

  const addSizeSection = () => {
    setSizedRequirements([...sizedRequirements, { sizeName: '', finishedSize: '', fabrics: [], notions: [] }]);
  };

  const removeSizeSection = (sizeIndex: number) => {
    setSizedRequirements(sizedRequirements.filter((_, i) => i !== sizeIndex));
  };

  const updateSizeName = (sizeIndex: number, name: string) => {
    const updated = [...sizedRequirements];
    updated[sizeIndex].sizeName = name;
    setSizedRequirements(updated);
  };

  const updateFinishedSize = (sizeIndex: number, size: string) => {
    const updated = [...sizedRequirements];
    updated[sizeIndex].finishedSize = size;
    setSizedRequirements(updated);
  };

  const addSizedFabric = (sizeIndex: number) => {
    const updated = [...sizedRequirements];
    updated[sizeIndex].fabrics.push({ label: '', yardage: '' });
    setSizedRequirements(updated);
  };

  const removeSizedFabric = (sizeIndex: number, fabricIndex: number) => {
    const updated = [...sizedRequirements];
    updated[sizeIndex].fabrics = updated[sizeIndex].fabrics.filter((_, i) => i !== fabricIndex);
    setSizedRequirements(updated);
  };

  const updateSizedFabric = (sizeIndex: number, fabricIndex: number, field: 'label' | 'yardage', value: string) => {
    const updated = [...sizedRequirements];
    updated[sizeIndex].fabrics[fabricIndex][field] = value;
    setSizedRequirements(updated);
  };

  const addSizedNotion = (sizeIndex: number) => {
    const updated = [...sizedRequirements];
    updated[sizeIndex].notions.push({ item: '', quantity: '' });
    setSizedRequirements(updated);
  };

  const removeSizedNotion = (sizeIndex: number, notionIndex: number) => {
    const updated = [...sizedRequirements];
    updated[sizeIndex].notions = updated[sizeIndex].notions.filter((_, i) => i !== notionIndex);
    setSizedRequirements(updated);
  };

  const updateSizedNotion = (sizeIndex: number, notionIndex: number, field: 'item' | 'quantity', value: string) => {
    const updated = [...sizedRequirements];
    updated[sizeIndex].notions[notionIndex][field] = value;
    setSizedRequirements(updated);
  };

  const toggleWeight = (weight: string) => {
    if (selectedWeights.includes(weight)) {
      setSelectedWeights(selectedWeights.filter(w => w !== weight));
      setSelectedFabrics({ ...selectedFabrics, [weight]: [] });
    } else {
      setSelectedWeights([...selectedWeights, weight]);
    }
  };

  const toggleFabric = (weight: string, fabric: string) => {
    const currentFabrics = selectedFabrics[weight] || [];
    if (currentFabrics.includes(fabric)) {
      setSelectedFabrics({
        ...selectedFabrics,
        [weight]: currentFabrics.filter(f => f !== fabric)
      });
    } else {
      setSelectedFabrics({
        ...selectedFabrics,
        [weight]: [...currentFabrics, fabric]
      });
    }
  };

  const toggleSize = (size: string) => {
    if (selectedSizes.includes(size)) {
      setSelectedSizes(selectedSizes.filter(s => s !== size));
    } else {
      setSelectedSizes([...selectedSizes, size]);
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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    setLoading(true);
    try {
      let imageUrl = pattern?.image_url || null;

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

      let suggestedFabricsText = null;
      if (formData.category === 'garment' && selectedWeights.length > 0) {
        const fabricsToSave: Record<string, string[]> = {};
        selectedWeights.forEach(weight => {
          if (selectedFabrics[weight] && selectedFabrics[weight].length > 0) {
            fabricsToSave[weight] = selectedFabrics[weight];
          }
        });
        if (Object.keys(fabricsToSave).length > 0) {
          suggestedFabricsText = JSON.stringify(fabricsToSave);
        }
      }

      let fabricRequirementsText = null;
      let notionsRequirementsText = null;

      if (hasMultipleSizes && sizedRequirements.length > 0) {
        fabricRequirementsText = sizedRequirements
          .filter(size => size.sizeName.trim())
          .map(size => {
            const sizeHeader = size.finishedSize.trim()
              ? `${size.sizeName}|${size.finishedSize}`
              : size.sizeName;
            const fabricsPart = size.fabrics
              .filter(f => f.label || f.yardage)
              .map(f => `${f.label}: ${f.yardage}`)
              .join('\n');
            const notionsPart = size.notions
              .filter(n => n.item || n.quantity)
              .map(n => `${n.item}: ${n.quantity}`)
              .join('\n');

            let sizeBlock = `[SIZE:${sizeHeader}]\n${fabricsPart}`;
            if (notionsPart) {
              sizeBlock += `\n[NOTIONS]\n${notionsPart}`;
            }
            return sizeBlock;
          })
          .join('\n\n');
      } else {
        fabricRequirementsText = fabricRequirements
          .filter(req => req.label || req.yardage)
          .map(req => `${req.label}: ${req.yardage}`)
          .join('\n');

        notionsRequirementsText = notionsRequirements
          .filter(req => req.item || req.quantity)
          .map(req => `${req.item}: ${req.quantity}`)
          .join('\n');
      }

      const dataToSave = {
        pattern_name: formData.pattern_name,
        designer: formData.designer || null,
        category: formData.category || null,
        pattern_type: formData.pattern_type || null,
        garment_type: formData.category === 'garment' ? (formData.garment_type || null) : null,
        garment_size: formData.category === 'garment' && selectedSizes.length > 0 ? selectedSizes.join(',') : null,
        fabric_width: formData.category === 'garment' ? (fabricWidth || null) : null,
        purchase_location: formData.purchase_location || null,
        purchase_price: formData.purchase_price ? parseFloat(formData.purchase_price) : null,
        purchase_date: formData.purchase_date || null,
        has_fabric: formData.has_fabric,
        suggested_fabrics: formData.category === 'garment' ? suggestedFabricsText : null,
        fabric_requirements: fabricRequirementsText || null,
        notions_requirements: hasMultipleSizes ? null : (notionsRequirementsText || null),
        status: formData.status,
        notes: formData.notes || null,
        tutorial_url: formData.tutorial_url || null,
        pattern_corrections: formData.pattern_corrections || null,
        quilt_size: formData.category === 'quilt' ? (formData.quilt_size || null) : null,
        requires_precuts: formData.category === 'quilt' ? formData.requires_precuts : false,
        precut_type: formData.category === 'quilt' && formData.requires_precuts ? (formData.precut_type || null) : null,
        precut_quantity: formData.category === 'quilt' && formData.requires_precuts ? (formData.precut_quantity ? parseInt(formData.precut_quantity) : null) : null,
        skill_level: formData.skill_level || null,
        image_url: imageUrl,
      };

      let error;
      if (pattern) {
        const result = await supabase
          .from('patterns')
          .update(dataToSave)
          .eq('id', pattern.id);
        error = result.error;
      } else {
        const result = await supabase
          .from('patterns')
          .insert({
            ...dataToSave,
            user_id: user.id,
          });
        error = result.error;
      }

      if (error) throw error;

      onSuccess();
    } catch (err) {
      console.error(`Error ${pattern ? 'updating' : 'adding'} pattern:`, err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between z-10">
          <h2 className="text-2xl font-bold text-gray-800">{pattern ? 'Edit Pattern' : 'Add New Pattern'}</h2>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700 transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        <form onSubmit={handleSubmit} onKeyDown={handleKeyDown} className="p-6">
          <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 mb-6 text-center hover:border-chartreuse-500 transition-colors">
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

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Pattern Name *
              </label>
              <input
                type="text"
                value={formData.pattern_name}
                onChange={(e) => setFormData({ ...formData, pattern_name: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-chartreuse-500 focus:border-transparent"
                placeholder="e.g., Simplicity 8014"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Designer/Brand
              </label>
              <input
                type="text"
                value={formData.designer}
                onChange={(e) => setFormData({ ...formData, designer: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-chartreuse-500 focus:border-transparent"
                placeholder="e.g., Simplicity, McCalls, Indie Designer"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Project Category
              </label>
              <select
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-chartreuse-500 focus:border-transparent"
              >
                <option value="">Select category</option>
                <option value="quilt">Quilt</option>
                <option value="garment">Garment</option>
                <option value="bag">Bag</option>
                <option value="project">Project</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Pattern Type
              </label>
              <select
                value={formData.pattern_type}
                onChange={(e) => setFormData({ ...formData, pattern_type: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-chartreuse-500 focus:border-transparent"
              >
                <option value="">Select type</option>
                <option value="paper">Paper Pattern</option>
                <option value="pdf">PDF Pattern</option>
              </select>
            </div>

            {formData.category === 'garment' && (
              <>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Garment Type
                  </label>
                  <select
                    value={formData.garment_type}
                    onChange={(e) => setFormData({ ...formData, garment_type: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-chartreuse-500 focus:border-transparent"
                  >
                    <option value="">Select garment type</option>
                    <option value="pants">Pants</option>
                    <option value="skirt">Skirt</option>
                    <option value="dress">Dress</option>
                    <option value="top">Top</option>
                    <option value="outerwear">Outerwear</option>
                    <option value="underwear">Underwear</option>
                    <option value="swim">Swim</option>
                    <option value="accessories">Accessories</option>
                  </select>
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

                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-3">
                    Size
                  </label>
                  <div className="grid grid-cols-4 md:grid-cols-7 gap-3">
                    {sizeOptions.map(size => (
                      <label key={size} className="flex items-center gap-2 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={selectedSizes.includes(size)}
                          onChange={() => toggleSize(size)}
                          className="w-4 h-4 text-chartreuse-600 border-gray-300 rounded focus:ring-chartreuse-500"
                        />
                        <span className="text-sm text-gray-700">{size}</span>
                      </label>
                    ))}
                  </div>
                </div>

                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-3">
                    Suggested Fabrics
                  </label>
                  <div className="space-y-4">
                    <div className="flex gap-4">
                      {['Light', 'Medium', 'Heavy'].map(weight => (
                        <label key={weight} className="flex items-center gap-2 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={selectedWeights.includes(weight)}
                            onChange={() => toggleWeight(weight)}
                            className="w-4 h-4 text-chartreuse-600 border-gray-300 rounded focus:ring-chartreuse-500"
                          />
                          <span className="text-sm font-medium text-gray-700">{weight}</span>
                        </label>
                      ))}
                    </div>

                    {selectedWeights.map(weight => (
                      <div key={weight} className="border border-gray-200 rounded-lg p-4 bg-gray-50">
                        <div className="text-sm font-semibold text-gray-700 mb-3">{weight} Weight Fabrics</div>
                        <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                          {fabricWeightOptions[weight as keyof typeof fabricWeightOptions].map(fabric => (
                            <label key={fabric} className="flex items-center gap-2 cursor-pointer text-sm">
                              <input
                                type="checkbox"
                                checked={(selectedFabrics[weight] || []).includes(fabric)}
                                onChange={() => toggleFabric(weight, fabric)}
                                className="w-4 h-4 text-chartreuse-600 border-gray-300 rounded focus:ring-chartreuse-500"
                              />
                              <span className="text-gray-700">{fabric}</span>
                            </label>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </>
            )}

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Purchase Location
              </label>
              <input
                type="text"
                value={formData.purchase_location}
                onChange={(e) => setFormData({ ...formData, purchase_location: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-chartreuse-500 focus:border-transparent"
                placeholder="e.g., Joann's, Etsy, Pattern Shop"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Purchase Price
              </label>
              <div className="relative">
                <span className="absolute left-4 top-2 text-gray-500">$</span>
                <input
                  type="number"
                  step="0.01"
                  value={formData.purchase_price}
                  onChange={(e) => setFormData({ ...formData, purchase_price: e.target.value })}
                  className="w-full pl-8 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-chartreuse-500 focus:border-transparent"
                  placeholder="0.00"
                />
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

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Skill Level
              </label>
              <select
                value={formData.skill_level}
                onChange={(e) => setFormData({ ...formData, skill_level: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-chartreuse-500 focus:border-transparent"
              >
                <option value="">Select skill level</option>
                <option value="Beginner">Beginner</option>
                <option value="Novice">Novice</option>
                <option value="Intermediate">Intermediate</option>
                <option value="Advanced">Advanced</option>
                <option value="Master">Master</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Project Status
              </label>
              <select
                value={formData.status}
                onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-chartreuse-500 focus:border-transparent"
              >
                <option value="not_started">Not Started</option>
                <option value="in_progress">In Progress</option>
                <option value="completed">Completed</option>
              </select>
            </div>

            <div>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.has_fabric}
                  onChange={(e) => setFormData({ ...formData, has_fabric: e.target.checked })}
                  className="w-5 h-5 text-chartreuse-600 border-gray-300 rounded focus:ring-chartreuse-500"
                />
                <span className="text-sm font-medium text-gray-700">
                  I already have fabric for this pattern
                </span>
              </label>
            </div>

            {formData.category === 'quilt' && (
              <>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Quilt Size
                  </label>
                  <input
                    type="text"
                    value={formData.quilt_size}
                    onChange={(e) => setFormData({ ...formData, quilt_size: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-chartreuse-500 focus:border-transparent"
                    placeholder="e.g., Twin, Queen, 60x72"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Does the Pattern Require Precuts?
                  </label>
                  <div className="flex gap-4">
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="radio"
                        name="requires_precuts"
                        checked={!formData.requires_precuts}
                        onChange={() => setFormData({ ...formData, requires_precuts: false, precut_type: '', precut_quantity: '' })}
                        className="w-4 h-4 text-chartreuse-600 border-gray-300 focus:ring-chartreuse-500"
                      />
                      <span className="text-sm text-gray-700">No</span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="radio"
                        name="requires_precuts"
                        checked={formData.requires_precuts}
                        onChange={() => setFormData({ ...formData, requires_precuts: true })}
                        className="w-4 h-4 text-chartreuse-600 border-gray-300 focus:ring-chartreuse-500"
                      />
                      <span className="text-sm text-gray-700">Yes</span>
                    </label>
                  </div>

                  {formData.requires_precuts && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Precut Type
                        </label>
                        <select
                          value={formData.precut_type}
                          onChange={(e) => setFormData({ ...formData, precut_type: e.target.value })}
                          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-chartreuse-500 focus:border-transparent"
                        >
                          <option value="">Select precut type</option>
                          <option value="Fat Quarter Bundle">Fat Quarter Bundle</option>
                          <option value='Charm Pack (5" squares)'>Charm Pack (5&quot; squares)</option>
                          <option value='Mini Charm Pack (2.5" squares)'>Mini Charm Pack (2.5&quot; squares)</option>
                          <option value='Jelly Roll (2.5" strips)'>Jelly Roll (2.5&quot; strips)</option>
                          <option value='Honey Bun (1.5" strips)'>Honey Bun (1.5&quot; strips)</option>
                          <option value='Layer Cake (10" squares)'>Layer Cake (10&quot; squares)</option>
                          <option value='Turnovers (6" half square triangles)'>Turnovers (6&quot; half square triangles)</option>
                          <option value='Dessert Roll (5" strips)'>Dessert Roll (5&quot; strips)</option>
                          <option value='Bali Pops (2.5" strips)'>Bali Pops (2.5&quot; strips)</option>
                          <option value="Other Precut">Other Precut</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Quantity
                        </label>
                        <input
                          type="number"
                          min="1"
                          value={formData.precut_quantity}
                          onChange={(e) => setFormData({ ...formData, precut_quantity: e.target.value })}
                          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-chartreuse-500 focus:border-transparent"
                          placeholder="Number of bundles/packs/rolls"
                        />
                      </div>
                    </div>
                  )}
                </div>
              </>
            )}

            {(formData.category === 'bag' || formData.category === 'quilt') && (
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Does the Pattern Offer Multiple Sizes?
                </label>
                <div className="flex gap-4">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      name="multiple_sizes"
                      checked={!hasMultipleSizes}
                      onChange={() => {
                        setHasMultipleSizes(false);
                        setSizedRequirements([]);
                      }}
                      className="w-4 h-4 text-chartreuse-600 border-gray-300 focus:ring-chartreuse-500"
                    />
                    <span className="text-sm text-gray-700">No</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      name="multiple_sizes"
                      checked={hasMultipleSizes}
                      onChange={() => setHasMultipleSizes(true)}
                      className="w-4 h-4 text-chartreuse-600 border-gray-300 focus:ring-chartreuse-500"
                    />
                    <span className="text-sm text-gray-700">Yes</span>
                  </label>
                </div>
              </div>
            )}

            {hasMultipleSizes ? (
              <div className="md:col-span-2 space-y-6">
                <label className="block text-sm font-medium text-gray-700">
                  Fabric and Notions by Size
                </label>
                {sizedRequirements.map((sizeReq, sizeIndex) => (
                  <div key={sizeIndex} className="border border-gray-200 rounded-lg p-4 space-y-4">
                    <div className="flex items-center gap-3">
                      <input
                        type="text"
                        value={sizeReq.sizeName}
                        onChange={(e) => updateSizeName(sizeIndex, e.target.value)}
                        className="w-40 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-chartreuse-500 focus:border-transparent font-semibold"
                        placeholder="e.g., Small"
                      />
                      <input
                        type="text"
                        value={sizeReq.finishedSize}
                        onChange={(e) => updateFinishedSize(sizeIndex, e.target.value)}
                        className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-chartreuse-500 focus:border-transparent"
                        placeholder='Finished Size (e.g., 5½" x 4½")'
                      />
                      <button
                        type="button"
                        onClick={() => removeSizeSection(sizeIndex)}
                        className="text-red-500 hover:text-red-700 transition-colors"
                      >
                        <X className="w-5 h-5" />
                      </button>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-600 mb-2">
                        Fabric Requirements
                      </label>
                      <div className="space-y-2">
                        {sizeReq.fabrics.map((fabric, fabricIndex) => (
                          <div key={fabricIndex} className="flex gap-2 items-center">
                            <input
                              type="text"
                              value={fabric.label}
                              onChange={(e) => updateSizedFabric(sizeIndex, fabricIndex, 'label', e.target.value)}
                              className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-chartreuse-500 focus:border-transparent text-sm"
                              placeholder="e.g., Main, Lining, Accent"
                            />
                            <input
                              type="text"
                              value={fabric.yardage}
                              onChange={(e) => updateSizedFabric(sizeIndex, fabricIndex, 'yardage', e.target.value)}
                              className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-chartreuse-500 focus:border-transparent text-sm"
                              placeholder="e.g., ½ yd, 1 yd"
                            />
                            <button
                              type="button"
                              onClick={() => removeSizedFabric(sizeIndex, fabricIndex)}
                              className="text-red-500 hover:text-red-700 transition-colors"
                            >
                              <X className="w-4 h-4" />
                            </button>
                          </div>
                        ))}
                        <div className="flex justify-end">
                          <button
                            type="button"
                            onClick={() => addSizedFabric(sizeIndex)}
                            className="flex items-center gap-1 text-xs text-chartreuse-700 hover:text-chartreuse-800 font-medium"
                          >
                            <Plus className="w-3 h-3" />
                            Add Fabric
                          </button>
                        </div>
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-600 mb-2">
                        Notions Requirements
                      </label>
                      <div className="space-y-2">
                        {sizeReq.notions.map((notion, notionIndex) => (
                          <div key={notionIndex} className="flex gap-2 items-center">
                            <input
                              type="text"
                              value={notion.item}
                              onChange={(e) => updateSizedNotion(sizeIndex, notionIndex, 'item', e.target.value)}
                              className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-chartreuse-500 focus:border-transparent text-sm"
                              placeholder="e.g., Zipper, Thread"
                            />
                            <input
                              type="text"
                              value={notion.quantity}
                              onChange={(e) => updateSizedNotion(sizeIndex, notionIndex, 'quantity', e.target.value)}
                              className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-chartreuse-500 focus:border-transparent text-sm"
                              placeholder="e.g., 1, 14 inches"
                            />
                            <button
                              type="button"
                              onClick={() => removeSizedNotion(sizeIndex, notionIndex)}
                              className="text-red-500 hover:text-red-700 transition-colors"
                            >
                              <X className="w-4 h-4" />
                            </button>
                          </div>
                        ))}
                        <div className="flex justify-end">
                          <button
                            type="button"
                            onClick={() => addSizedNotion(sizeIndex)}
                            className="flex items-center gap-1 text-xs text-chartreuse-700 hover:text-chartreuse-800 font-medium"
                          >
                            <Plus className="w-3 h-3" />
                            Add Notion
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={addSizeSection}
                    className="flex items-center gap-1 text-sm text-chartreuse-700 hover:text-chartreuse-800 font-medium"
                  >
                    <Plus className="w-4 h-4" />
                    Add Size
                  </button>
                </div>
              </div>
            ) : (
              <>
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Fabric Requirements
                  </label>
                  <div className="space-y-3">
                    {fabricRequirements.map((req, index) => (
                      <div key={index} className="flex gap-3 items-center">
                        <input
                          type="text"
                          value={req.label}
                          onChange={(e) => updateFabricRequirement(index, 'label', e.target.value)}
                          className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-chartreuse-500 focus:border-transparent"
                          placeholder="e.g., Background, Binding, Main"
                        />
                        <input
                          type="text"
                          value={req.yardage}
                          onChange={(e) => updateFabricRequirement(index, 'yardage', e.target.value)}
                          className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-chartreuse-500 focus:border-transparent"
                          placeholder="e.g., ⅛ yd, 2 ½ yds, 4 yds"
                        />
                        <button
                          type="button"
                          onClick={() => removeFabricRequirement(index)}
                          className="text-red-500 hover:text-red-700 transition-colors"
                        >
                          <X className="w-5 h-5" />
                        </button>
                      </div>
                    ))}
                    <div className="flex justify-end">
                      <button
                        type="button"
                        onClick={addFabricRequirement}
                        className="flex items-center gap-1 text-sm text-chartreuse-700 hover:text-chartreuse-800 font-medium"
                      >
                        <Plus className="w-4 h-4" />
                        Add Fabric
                      </button>
                    </div>
                  </div>
                </div>

                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Notions Requirements
                  </label>
                  <div className="space-y-3">
                    {notionsRequirements.map((req, index) => (
                      <div key={index} className="flex gap-3 items-center">
                        <input
                          type="text"
                          value={req.item}
                          onChange={(e) => updateNotionRequirement(index, 'item', e.target.value)}
                          className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-chartreuse-500 focus:border-transparent"
                          placeholder="e.g., Thread, Zipper, Buttons"
                        />
                        <input
                          type="text"
                          value={req.quantity}
                          onChange={(e) => updateNotionRequirement(index, 'quantity', e.target.value)}
                          className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-chartreuse-500 focus:border-transparent"
                          placeholder="e.g., 1 spool, 22 inches, 4"
                        />
                        <button
                          type="button"
                          onClick={() => removeNotionRequirement(index)}
                          className="text-red-500 hover:text-red-700 transition-colors"
                        >
                          <X className="w-5 h-5" />
                        </button>
                      </div>
                    ))}
                    <div className="flex justify-end">
                      <button
                        type="button"
                        onClick={addNotionRequirement}
                        className="flex items-center gap-1 text-sm text-chartreuse-700 hover:text-chartreuse-800 font-medium"
                      >
                        <Plus className="w-4 h-4" />
                        Add Notion
                      </button>
                    </div>
                  </div>
                </div>
              </>
            )}

            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Tutorial Video URL
              </label>
              <input
                type="url"
                value={formData.tutorial_url}
                onChange={(e) => setFormData({ ...formData, tutorial_url: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-chartreuse-500 focus:border-transparent"
                placeholder="https://youtube.com/..."
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Notes
              </label>
              <textarea
                value={formData.notes}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-chartreuse-500 focus:border-transparent"
                placeholder="Any notes about difficulty, modifications, or your experience making this pattern..."
                rows={4}
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Pattern Corrections
              </label>
              <textarea
                value={formData.pattern_corrections}
                onChange={(e) => setFormData({ ...formData, pattern_corrections: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-chartreuse-500 focus:border-transparent"
                placeholder="Add a link to pattern corrections or type the corrections here..."
                rows={3}
              />
            </div>
          </div>

          <div className="flex gap-4 mt-6">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 px-6 py-3 bg-navy-700 text-white rounded-lg hover:bg-navy-800 transition-colors disabled:opacity-50"
            >
              {loading ? (pattern ? 'Saving...' : 'Adding Pattern...') : (pattern ? 'Update' : 'Add Pattern')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
