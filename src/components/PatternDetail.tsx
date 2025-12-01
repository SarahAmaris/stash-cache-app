import { useState } from 'react';
import { Pattern, supabase } from '../lib/supabase';
import { X, FileText, Calendar, Store, DollarSign, Package, Scissors, Tag, CheckCircle, Clock, ExternalLink, Trash2, Upload, Image as ImageIcon, Edit, Award } from 'lucide-react';

type PatternDetailProps = {
  pattern: Pattern;
  onClose: () => void;
  onDelete: () => void;
  onEdit: () => void;
};

export function PatternDetail({ pattern, onClose, onDelete, onEdit }: PatternDetailProps) {
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [showImageUpload, setShowImageUpload] = useState(false);
  const [newImageFile, setNewImageFile] = useState<File | null>(null);
  const [newImagePreview, setNewImagePreview] = useState<string | null>(null);
  const [uploadingImage, setUploadingImage] = useState(false);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setNewImageFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setNewImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleImageUpload = async () => {
    if (!newImageFile) return;

    setUploadingImage(true);
    try {
      const fileExt = newImageFile.name.split('.').pop();
      const fileName = `${pattern.user_id}/${Date.now()}.${fileExt}`;

      const { error: uploadError } = await supabase.storage
        .from('fabric-images')
        .upload(fileName, newImageFile);

      if (uploadError) throw uploadError;

      const { data } = supabase.storage
        .from('fabric-images')
        .getPublicUrl(fileName);

      const newImageUrl = data.publicUrl;

      if (pattern.image_url) {
        const oldPath = pattern.image_url.split('/fabric-images/')[1];
        if (oldPath) {
          await supabase.storage.from('fabric-images').remove([oldPath]);
        }
      }

      const { error: updateError } = await supabase
        .from('patterns')
        .update({ image_url: newImageUrl })
        .eq('id', pattern.id);

      if (updateError) throw updateError;

      pattern.image_url = newImageUrl;
      setShowImageUpload(false);
      setNewImageFile(null);
      setNewImagePreview(null);
    } catch (err) {
      console.error('Error uploading image:', err);
    } finally {
      setUploadingImage(false);
    }
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      if (pattern.image_url) {
        const path = pattern.image_url.split('/fabric-images/')[1];
        if (path) {
          await supabase.storage.from('fabric-images').remove([path]);
        }
      }

      const { error } = await supabase
        .from('patterns')
        .delete()
        .eq('id', pattern.id);

      if (error) throw error;

      onDelete();
    } catch (err) {
      console.error('Error deleting pattern:', err);
      setDeleting(false);
    }
  };

  const getStatusDisplay = () => {
    switch (pattern.status) {
      case 'completed':
        return { icon: CheckCircle, text: 'Completed', color: 'text-green-600' };
      case 'in_progress':
        return { icon: Clock, text: 'In Progress', color: 'text-blue-600' };
      default:
        return { icon: Package, text: 'Not Started', color: 'text-gray-600' };
    }
  };

  const statusDisplay = getStatusDisplay();
  const StatusIcon = statusDisplay.icon;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between z-10">
          <h2 className="text-2xl font-bold text-gray-800">
            {pattern.pattern_name}
          </h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="p-6">
          {pattern.image_url ? (
            <div className="mb-6 rounded-lg overflow-hidden bg-gray-100 relative group">
              <img
                src={pattern.image_url}
                alt={pattern.pattern_name}
                className="w-full max-h-96 object-contain"
              />
              <button
                onClick={() => setShowImageUpload(true)}
                className="absolute top-4 right-4 bg-white text-gray-700 px-4 py-2 rounded-lg shadow-lg opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-2 hover:bg-gray-50"
              >
                <ImageIcon className="w-4 h-4" />
                Change Photo
              </button>
            </div>
          ) : (
            <div className="mb-6 rounded-lg bg-gray-100 p-12 flex flex-col items-center justify-center">
              <FileText className="w-16 h-16 text-gray-300 mb-4" />
              <button
                onClick={() => setShowImageUpload(true)}
                className="bg-navy-700 text-white px-4 py-2 rounded-lg hover:bg-navy-800 transition-colors flex items-center gap-2"
              >
                <Upload className="w-4 h-4" />
                Add Photo
              </button>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="flex items-start gap-3">
              <StatusIcon className={`w-5 h-5 mt-0.5 ${statusDisplay.color}`} />
              <div>
                <div className="text-sm font-medium text-gray-500">Status</div>
                <div className={`text-lg ${statusDisplay.color} font-semibold`}>
                  {statusDisplay.text}
                </div>
              </div>
            </div>

            {pattern.designer && (
              <div className="flex items-start gap-3">
                <Tag className="w-5 h-5 text-gray-400 mt-0.5" />
                <div>
                  <div className="text-sm font-medium text-gray-500">Designer/Brand</div>
                  <div className="text-lg text-gray-800">{pattern.designer}</div>
                </div>
              </div>
            )}

            {pattern.pattern_type && (
              <div className="flex items-start gap-3">
                <FileText className="w-5 h-5 text-gray-400 mt-0.5" />
                <div>
                  <div className="text-sm font-medium text-gray-500">Pattern Type</div>
                  <div className="text-lg text-gray-800 capitalize">
                    {pattern.pattern_type === 'pdf' ? 'PDF' : 'Paper'} Pattern
                  </div>
                </div>
              </div>
            )}

            {pattern.garment_type && (
              <div className="flex items-start gap-3">
                <FileText className="w-5 h-5 text-gray-400 mt-0.5" />
                <div>
                  <div className="text-sm font-medium text-gray-500">Garment Type</div>
                  <div className="text-lg text-gray-800 capitalize">
                    {pattern.garment_type}
                  </div>
                </div>
              </div>
            )}

            {pattern.garment_size && (
              <div className="flex items-start gap-3">
                <Tag className="w-5 h-5 text-gray-400 mt-0.5" />
                <div>
                  <div className="text-sm font-medium text-gray-500">Size</div>
                  <div className="text-lg text-gray-800">
                    {pattern.garment_size.split(',').join(', ')}
                  </div>
                </div>
              </div>
            )}

            {pattern.fabric_width && (
              <div className="flex items-start gap-3">
                <Scissors className="w-5 h-5 text-gray-400 mt-0.5" />
                <div>
                  <div className="text-sm font-medium text-gray-500">Fabric Width</div>
                  <div className="text-lg text-gray-800">
                    {pattern.fabric_width}
                  </div>
                </div>
              </div>
            )}

            {pattern.skill_level && (
              <div className="flex items-start gap-3">
                <Award className="w-5 h-5 text-gray-400 mt-0.5" />
                <div>
                  <div className="text-sm font-medium text-gray-500">Skill Level</div>
                  <div className="text-lg text-gray-800">
                    {pattern.skill_level}
                  </div>
                </div>
              </div>
            )}

            {pattern.purchase_location && (
              <div className="flex items-start gap-3">
                <Store className="w-5 h-5 text-gray-400 mt-0.5" />
                <div>
                  <div className="text-sm font-medium text-gray-500">Purchased From</div>
                  <div className="text-lg text-gray-800">{pattern.purchase_location}</div>
                </div>
              </div>
            )}

            {pattern.purchase_price && (
              <div className="flex items-start gap-3">
                <DollarSign className="w-5 h-5 text-gray-400 mt-0.5" />
                <div>
                  <div className="text-sm font-medium text-gray-500">Purchase Price</div>
                  <div className="text-lg text-gray-800">
                    ${pattern.purchase_price.toFixed(2)}
                  </div>
                </div>
              </div>
            )}

            {pattern.purchase_date && (
              <div className="flex items-start gap-3">
                <Calendar className="w-5 h-5 text-gray-400 mt-0.5" />
                <div>
                  <div className="text-sm font-medium text-gray-500">Purchase Date</div>
                  <div className="text-lg text-gray-800">
                    {new Date(pattern.purchase_date).toLocaleDateString()}
                  </div>
                </div>
              </div>
            )}

            {pattern.has_fabric && (
              <div className="flex items-start gap-3">
                <Package className="w-5 h-5 text-gray-400 mt-0.5" />
                <div>
                  <div className="text-sm font-medium text-gray-500">Fabric Status</div>
                  <div className="text-lg text-gray-800">
                    <span className="text-green-600 font-medium">Fabric Ready</span>
                  </div>
                </div>
              </div>
            )}

            {pattern.requires_precuts && (
              <div className="flex items-start gap-3">
                <Package className="w-5 h-5 text-gray-400 mt-0.5" />
                <div>
                  <div className="text-sm font-medium text-gray-500">Precuts Required</div>
                  <div className="text-lg text-gray-800">
                    {pattern.precut_type && pattern.precut_quantity ? (
                      <span>
                        {(() => {
                          const precutMap: Record<string, string> = {
                            'pack_10_inch': 'Layer Cake',
                            'pack_5_inch': 'Charm Pack',
                            'pack_2.5_inch': 'Mini Charm Pack',
                            'jelly_roll': 'Jelly Roll',
                            'honey_bun': 'Honey Bun',
                            'fat_quarter_bundle': 'Fat Quarter Bundle',
                            'turnovers': 'Turnovers',
                            'dessert_roll': 'Dessert Roll',
                          };
                          const displayName = precutMap[pattern.precut_type] || pattern.precut_type.split(' (')[0];
                          return `${displayName}: ${pattern.precut_quantity} ${pattern.precut_quantity === 1 ? 'Pack' : 'Packs'}`;
                        })()}
                      </span>
                    ) : (
                      <span>Yes</span>
                    )}
                  </div>
                </div>
              </div>
            )}

            {pattern.suggested_fabrics && (
              <div className="md:col-span-2 flex items-start gap-3">
                <Scissors className="w-5 h-5 text-gray-400 mt-0.5" />
                <div className="flex-1">
                  <div className="text-sm font-medium text-gray-500 mb-2">
                    Suggested Fabrics
                  </div>
                  <div className="space-y-3">
                    {(() => {
                      try {
                        const fabrics = JSON.parse(pattern.suggested_fabrics);
                        return Object.entries(fabrics).map(([weight, fabricList]) => (
                          <div key={weight} className="bg-gray-50 rounded-lg p-3">
                            <div className="text-sm font-semibold text-gray-700 mb-2">{weight} Weight</div>
                            <div className="text-sm text-gray-800">
                              {(fabricList as string[]).join(', ')}
                            </div>
                          </div>
                        ));
                      } catch (e) {
                        return <div className="text-sm text-gray-500">Unable to display suggested fabrics</div>;
                      }
                    })()}
                  </div>
                </div>
              </div>
            )}

            {pattern.fabric_requirements && (
              <div className="md:col-span-2 flex items-start gap-3">
                <Scissors className="w-5 h-5 text-gray-400 mt-0.5" />
                <div className="flex-1">
                  <div className="text-sm font-medium text-gray-500 mb-1">
                    Fabric Requirements
                  </div>
                  {pattern.fabric_requirements.includes('[SIZE:') ? (
                    <div className="space-y-4">
                      {pattern.fabric_requirements.split('[SIZE:').filter(s => s.trim()).map((sizeBlock, idx) => {
                        const [sizeHeader, ...rest] = sizeBlock.split(']');
                        const [sizeName, finishedSize] = sizeHeader.includes('|')
                          ? sizeHeader.split('|').map(s => s.trim())
                          : [sizeHeader.trim(), ''];
                        const content = rest.join(']').trim();
                        const [fabricsPart, notionsPart] = content.split('[NOTIONS]');

                        return (
                          <div key={idx} className="border border-gray-200 rounded-lg p-3 bg-gray-50">
                            <div className="flex items-baseline gap-2 mb-2">
                              <div className="font-semibold text-gray-700">{sizeName}</div>
                              {finishedSize && (
                                <div className="text-sm text-gray-600">({finishedSize})</div>
                              )}
                            </div>
                            {fabricsPart && (
                              <div className="mb-2">
                                <div className="text-xs font-medium text-gray-500 mb-1">Fabrics:</div>
                                <div className="text-sm text-gray-800 whitespace-pre-wrap">{fabricsPart.trim()}</div>
                              </div>
                            )}
                            {notionsPart && (
                              <div>
                                <div className="text-xs font-medium text-gray-500 mb-1">Notions:</div>
                                <div className="text-sm text-gray-800 whitespace-pre-wrap">{notionsPart.trim()}</div>
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="text-gray-800 whitespace-pre-wrap">
                      {pattern.fabric_requirements}
                    </div>
                  )}
                </div>
              </div>
            )}

            {pattern.notions_requirements && (
              <div className="md:col-span-2 flex items-start gap-3">
                <Package className="w-5 h-5 text-gray-400 mt-0.5" />
                <div className="flex-1">
                  <div className="text-sm font-medium text-gray-500 mb-1">
                    Notions Requirements
                  </div>
                  <div className="text-gray-800 whitespace-pre-wrap">
                    {pattern.notions_requirements}
                  </div>
                </div>
              </div>
            )}

            {pattern.tutorial_url && (
              <div className="md:col-span-2 flex items-start gap-3">
                <ExternalLink className="w-5 h-5 text-gray-400 mt-0.5" />
                <div className="flex-1">
                  <div className="text-sm font-medium text-gray-500 mb-1">Tutorial Video</div>
                  <a
                    href={pattern.tutorial_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-chartreuse-700 hover:text-chartreuse-800 underline flex items-center gap-1"
                  >
                    Watch Tutorial
                    <ExternalLink className="w-4 h-4" />
                  </a>
                </div>
              </div>
            )}

            {pattern.notes && (
              <div className="md:col-span-2 bg-gray-50 rounded-lg p-4">
                <div className="text-sm font-medium text-gray-500 mb-2">Notes</div>
                <div className="text-gray-800 whitespace-pre-wrap">{pattern.notes}</div>
              </div>
            )}

            {pattern.pattern_corrections && (
              <div className="md:col-span-2 bg-amber-50 border border-amber-200 rounded-lg p-4">
                <div className="text-sm font-medium text-amber-900 mb-2">Pattern Corrections</div>
                <div className="text-amber-900 whitespace-pre-wrap">{pattern.pattern_corrections}</div>
              </div>
            )}
          </div>

          <div className="mt-6 pt-6 border-t border-gray-200 flex gap-3">
            <button
              onClick={onEdit}
              className="flex-1 px-6 py-2 bg-chartreuse-500 text-navy-800 rounded-lg hover:bg-chartreuse-600 transition-colors flex items-center justify-center gap-2 font-medium"
            >
              <Edit className="w-4 h-4" />
              Edit
            </button>
            <button
              onClick={() => setShowDeleteConfirm(true)}
              className="px-6 py-2 bg-red-50 text-red-600 rounded-lg hover:bg-red-100 transition-colors flex items-center gap-2 font-medium"
            >
              <Trash2 className="w-4 h-4" />
              Delete
            </button>
          </div>
        </div>
      </div>

      {showDeleteConfirm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full">
            <h3 className="text-lg font-bold text-gray-800 mb-2">Delete Pattern?</h3>
            <p className="text-gray-600 mb-6">
              This will permanently delete this pattern from your collection. This action cannot be undone.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setShowDeleteConfirm(false)}
                disabled={deleting}
                className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                onClick={handleDelete}
                disabled={deleting}
                className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors disabled:opacity-50"
              >
                {deleting ? 'Deleting...' : 'Delete'}
              </button>
            </div>
          </div>
        </div>
      )}

      {showImageUpload && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-gray-800">
                {pattern.image_url ? 'Change Photo' : 'Add Photo'}
              </h3>
              <button
                onClick={() => {
                  setShowImageUpload(false);
                  setNewImageFile(null);
                  setNewImagePreview(null);
                }}
                className="text-gray-500 hover:text-gray-700 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-chartreuse-500 transition-colors mb-4">
              {newImagePreview ? (
                <div className="relative">
                  <img
                    src={newImagePreview}
                    alt="Preview"
                    className="max-h-64 mx-auto rounded-lg"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      setNewImageFile(null);
                      setNewImagePreview(null);
                    }}
                    className="absolute top-2 right-2 bg-red-500 text-white p-2 rounded-full hover:bg-red-600 transition-colors"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <div>
                  <Upload className="w-12 h-12 mx-auto text-gray-400 mb-2" />
                  <label className="cursor-pointer">
                    <span className="text-chartreuse-700 hover:text-chartreuse-800 font-medium">
                      Upload a photo
                    </span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageChange}
                      className="hidden"
                    />
                  </label>
                  <p className="text-sm text-gray-500 mt-1">PNG, JPG up to 10MB</p>
                </div>
              )}
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => {
                  setShowImageUpload(false);
                  setNewImageFile(null);
                  setNewImagePreview(null);
                }}
                disabled={uploadingImage}
                className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                onClick={handleImageUpload}
                disabled={!newImageFile || uploadingImage}
                className="flex-1 px-4 py-2 bg-navy-700 text-white rounded-lg hover:bg-navy-800 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {uploadingImage ? 'Uploading...' : 'Save Photo'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
