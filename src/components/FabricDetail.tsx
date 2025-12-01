import { useState, useEffect } from 'react';
import { Fabric, PurchaseLink, supabase } from '../lib/supabase';
import { X, Package, Calendar, Store, Scissors, Tag, Palette, FileText, Trash2, ExternalLink, Upload, Image as ImageIcon, Edit, DollarSign } from 'lucide-react';

type FabricDetailProps = {
  fabric: Fabric;
  onClose: () => void;
  onDelete: () => void;
  onEdit: () => void;
};

export function FabricDetail({ fabric, onClose, onDelete, onEdit }: FabricDetailProps) {
  const [purchaseLinks, setPurchaseLinks] = useState<PurchaseLink[]>([]);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [showImageUpload, setShowImageUpload] = useState(false);
  const [newImageFile, setNewImageFile] = useState<File | null>(null);
  const [newImagePreview, setNewImagePreview] = useState<string | null>(null);
  const [uploadingImage, setUploadingImage] = useState(false);

  useEffect(() => {
    loadPurchaseLinks();
  }, [fabric.id]);

  const loadPurchaseLinks = async () => {
    const { data } = await supabase
      .from('purchase_links')
      .select('*')
      .eq('fabric_id', fabric.id);

    if (data) {
      setPurchaseLinks(data);
    }
  };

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
      const fileName = `${fabric.user_id}/${Date.now()}.${fileExt}`;

      const { error: uploadError } = await supabase.storage
        .from('fabric-images')
        .upload(fileName, newImageFile);

      if (uploadError) throw uploadError;

      const { data } = supabase.storage
        .from('fabric-images')
        .getPublicUrl(fileName);

      const newImageUrl = data.publicUrl;

      if (fabric.image_url) {
        const oldPath = fabric.image_url.split('/fabric-images/')[1];
        if (oldPath) {
          await supabase.storage.from('fabric-images').remove([oldPath]);
        }
      }

      const { error: updateError } = await supabase
        .from('fabrics')
        .update({ image_url: newImageUrl })
        .eq('id', fabric.id);

      if (updateError) throw updateError;

      fabric.image_url = newImageUrl;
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
      if (fabric.image_url) {
        const path = fabric.image_url.split('/fabric-images/')[1];
        if (path) {
          await supabase.storage.from('fabric-images').remove([path]);
        }
      }

      const { error } = await supabase
        .from('fabrics')
        .delete()
        .eq('id', fabric.id);

      if (error) throw error;

      onDelete();
    } catch (err) {
      console.error('Error deleting fabric:', err);
      setDeleting(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between z-10">
          <h2 className="text-2xl font-bold text-gray-800">
            {fabric.print_name || 'Fabric Details'}
          </h2>
          <div className="flex gap-2">
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 transition-colors"
            >
              <X className="w-6 h-6" />
            </button>
          </div>
        </div>

        <div className="p-6">
          {fabric.image_url ? (
            <div className="mb-6 rounded-lg overflow-hidden bg-gray-100 relative group">
              <img
                src={fabric.image_url}
                alt={fabric.print_name || 'Fabric'}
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
              <Package className="w-16 h-16 text-gray-300 mb-4" />
              <button
                onClick={() => setShowImageUpload(true)}
                className="bg-navy-700 text-white px-4 py-2 rounded-lg hover:bg-navy-800 transition-colors flex items-center gap-2"
              >
                <Upload className="w-4 h-4" />
                Add Photo
              </button>
            </div>
          )}

          {fabric.purpose && fabric.purpose.length > 0 && (
            <div className="mb-4">
              <p className="text-sm text-gray-500 mb-2">Purpose</p>
              <div className="flex flex-wrap gap-2">
                {fabric.purpose.map((purpose) => (
                  <span
                    key={purpose}
                    className="px-3 py-1 bg-chartreuse-100 text-chartreuse-800 rounded-full text-sm font-medium"
                  >
                    {purpose}
                  </span>
                ))}
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {fabric.manufacturer && (
              <div className="flex items-start gap-3">
                <Package className="w-5 h-5 text-gray-400 mt-0.5" />
                <div>
                  <p className="text-sm text-gray-500">Manufacturer</p>
                  <p className="text-gray-800 font-medium">{fabric.manufacturer}</p>
                </div>
              </div>
            )}

            {fabric.designer && (
              <div className="flex items-start gap-3">
                <Scissors className="w-5 h-5 text-gray-400 mt-0.5" />
                <div>
                  <p className="text-sm text-gray-500">Designer</p>
                  <p className="text-gray-800 font-medium">{fabric.designer}</p>
                </div>
              </div>
            )}

            {fabric.sku && (
              <div className="flex items-start gap-3">
                <Tag className="w-5 h-5 text-gray-400 mt-0.5" />
                <div>
                  <p className="text-sm text-gray-500">SKU</p>
                  <p className="text-gray-800 font-medium">{fabric.sku}</p>
                </div>
              </div>
            )}

            {fabric.collection_name && (
              <div className="flex items-start gap-3">
                <Package className="w-5 h-5 text-gray-400 mt-0.5" />
                <div>
                  <p className="text-sm text-gray-500">Collection</p>
                  <p className="text-gray-800 font-medium">{fabric.collection_name}</p>
                </div>
              </div>
            )}

            {fabric.color && (
              <div className="flex items-start gap-3">
                <Palette className="w-5 h-5 text-gray-400 mt-0.5" />
                <div>
                  <p className="text-sm text-gray-500">Color</p>
                  <p className="text-gray-800 font-medium">{fabric.color}</p>
                </div>
              </div>
            )}

            <div className="flex items-start gap-3">
              <FileText className="w-5 h-5 text-gray-400 mt-0.5" />
              <div>
                <p className="text-sm text-gray-500">Quantity</p>
                <p className="text-gray-800 font-medium">
                  {(() => {
                    if (fabric.quantity === 0 && fabric.quantity_unit !== 'yards' && fabric.quantity_unit !== 'meters' && fabric.quantity_unit !== 'fat quarters') {
                      return fabric.quantity_unit;
                    }

                    const fractions: { [key: number]: string } = {
                      0.125: '⅛', 0.25: '¼', 0.333: '⅓', 0.375: '⅜',
                      0.5: '½', 0.625: '⅝', 0.666: '⅔', 0.75: '¾', 0.875: '⅞'
                    };

                    const whole = Math.floor(fabric.quantity);
                    const fractional = fabric.quantity - whole;

                    if (fractional === 0) {
                      return `${whole} ${fabric.quantity_unit}`;
                    }

                    for (const [dec, frac] of Object.entries(fractions)) {
                      if (Math.abs(fractional - parseFloat(dec)) < 0.02) {
                        const fractionStr = whole > 0 ? `${whole} ${frac}` : frac;
                        return `${fractionStr} ${fabric.quantity_unit}`;
                      }
                    }

                    return `${fabric.quantity.toFixed(2)} ${fabric.quantity_unit}`;
                  })()}
                </p>
              </div>
            </div>

            {fabric.fabric_content && (
              <div className="flex items-start gap-3">
                <FileText className="w-5 h-5 text-gray-400 mt-0.5" />
                <div>
                  <p className="text-sm text-gray-500">Fabric Content</p>
                  <p className="text-gray-800 font-medium">{fabric.fabric_content}</p>
                </div>
              </div>
            )}

            {fabric.fabric_width && (
              <div className="flex items-start gap-3">
                <Scissors className="w-5 h-5 text-gray-400 mt-0.5" />
                <div>
                  <p className="text-sm text-gray-500">Fabric Width</p>
                  <p className="text-gray-800 font-medium">{fabric.fabric_width}</p>
                </div>
              </div>
            )}

            {fabric.fabric_weight && (
              <div className="flex items-start gap-3">
                <Package className="w-5 h-5 text-gray-400 mt-0.5" />
                <div>
                  <p className="text-sm text-gray-500">Fabric Weight</p>
                  <p className="text-gray-800 font-medium">{fabric.fabric_weight}</p>
                </div>
              </div>
            )}

            {fabric.fabric_type && (
              <div className="flex items-start gap-3">
                <FileText className="w-5 h-5 text-gray-400 mt-0.5" />
                <div>
                  <p className="text-sm text-gray-500">Fabric Type</p>
                  <p className="text-gray-800 font-medium">{fabric.fabric_type}</p>
                </div>
              </div>
            )}

            {fabric.purchase_date && (
              <div className="flex items-start gap-3">
                <Calendar className="w-5 h-5 text-gray-400 mt-0.5" />
                <div>
                  <p className="text-sm text-gray-500">Purchase Date</p>
                  <p className="text-gray-800 font-medium">
                    {new Date(fabric.purchase_date).toLocaleDateString()}
                  </p>
                </div>
              </div>
            )}

            {fabric.purchase_price !== null && fabric.purchase_price !== undefined && (
              <div className="flex items-start gap-3">
                <DollarSign className="w-5 h-5 text-gray-400 mt-0.5" />
                <div>
                  <p className="text-sm text-gray-500">Purchase Price</p>
                  <p className="text-gray-800 font-medium">
                    ${fabric.purchase_price.toFixed(2)}
                    {fabric.purchase_price_unit && ` ${fabric.purchase_price_unit}`}
                  </p>
                </div>
              </div>
            )}

            {fabric.shop_name && (
              <div className="flex items-start gap-3">
                <Store className="w-5 h-5 text-gray-400 mt-0.5" />
                <div>
                  <p className="text-sm text-gray-500">Shop</p>
                  <p className="text-gray-800 font-medium">{fabric.shop_name}</p>
                </div>
              </div>
            )}

            {fabric.is_sample && (
              <div className="md:col-span-2">
                <span className="inline-flex items-center px-3 py-1 bg-mint-500 text-white rounded-full text-sm font-medium">
                  Manufacturer Sample
                </span>
              </div>
            )}
          </div>

          {fabric.care_instructions && (
            <div className="mt-6 p-4 bg-blue-50 rounded-lg">
              <h3 className="font-medium text-gray-800 mb-2">Care Instructions</h3>
              <p className="text-gray-700 whitespace-pre-wrap">{fabric.care_instructions}</p>
            </div>
          )}

          {fabric.notes && (
            <div className="mt-6 p-4 bg-gray-50 rounded-lg">
              <h3 className="font-medium text-gray-800 mb-2">Notes</h3>
              <p className="text-gray-700 whitespace-pre-wrap">{fabric.notes}</p>
            </div>
          )}

          {purchaseLinks.length > 0 && (
            <div className="mt-6">
              <h3 className="font-medium text-gray-800 mb-3">Where to Buy More</h3>
              <div className="space-y-2">
                {purchaseLinks.map((link) => (
                  <a
                    key={link.id}
                    href={link.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between p-3 bg-white border border-gray-200 rounded-lg hover:border-chartreuse-500 transition-colors"
                  >
                    <div>
                      <p className="font-medium text-gray-800">{link.shop_name}</p>
                      {link.price && (
                        <p className="text-sm text-gray-600">${link.price.toFixed(2)}</p>
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      {link.in_stock ? (
                        <span className="text-xs text-green-600 font-medium">In Stock</span>
                      ) : (
                        <span className="text-xs text-red-600 font-medium">Out of Stock</span>
                      )}
                      <ExternalLink className="w-4 h-4 text-gray-400" />
                    </div>
                  </a>
                ))}
              </div>
            </div>
          )}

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
            <h3 className="text-lg font-bold text-gray-800 mb-2">Delete Fabric?</h3>
            <p className="text-gray-600 mb-6">
              This will permanently delete this fabric from your stash. This action cannot be undone.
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
                {fabric.image_url ? 'Change Photo' : 'Add Photo'}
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
