import { useState } from 'react';
import { Notion, supabase } from '../lib/supabase';
import { X, Package, Calendar, Store, Tag, Trash2, Edit, DollarSign } from 'lucide-react';

type NotionDetailProps = {
  notion: Notion;
  onClose: () => void;
  onDelete: () => void;
  onEdit: () => void;
};

export function NotionDetail({ notion, onClose, onDelete, onEdit }: NotionDetailProps) {
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const handleDelete = async () => {
    setDeleting(true);
    try {
      if (notion.image_url) {
        const path = notion.image_url.split('/fabric-images/')[1];
        if (path) {
          await supabase.storage.from('fabric-images').remove([path]);
        }
      }

      const { error } = await supabase
        .from('notions')
        .delete()
        .eq('id', notion.id);

      if (error) throw error;

      onDelete();
    } catch (err) {
      console.error('Error deleting notion:', err);
    } finally {
      setDeleting(false);
    }
  };

  const formatDate = (dateString: string | null) => {
    if (!dateString) return null;
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const formatQuantity = (quantity: number, unit: string): string => {
    const whole = Math.floor(quantity);
    if (quantity === whole) {
      if (quantity === 1) return `1 ${unit.replace(/s$/, '')}`;
      return `${whole} ${unit}`;
    }
    return `${quantity.toFixed(1)} ${unit}`;
  };

  const displayName = notion.product_name || notion.category || notion.notion_type || 'Untitled Notion';

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
          <h2 className="text-2xl font-bold text-navy-900">{displayName}</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              {notion.image_url ? (
                <img
                  src={notion.image_url}
                  alt={displayName}
                  className="w-full h-auto rounded-lg shadow-lg"
                />
              ) : (
                <div className="w-full aspect-square bg-gray-100 rounded-lg flex items-center justify-center">
                  <Package className="w-24 h-24 text-gray-300" />
                </div>
              )}
            </div>

            <div className="space-y-4">
              <div>
                <h3 className="text-sm font-semibold text-gray-500 uppercase mb-2">Details</h3>
                <div className="space-y-2">
                  <div className="flex items-start gap-2">
                    <Tag className="w-5 h-5 text-gray-400 mt-0.5" />
                    <div>
                      <p className="text-sm text-gray-500">Category</p>
                      <p className="font-medium text-gray-900">{notion.category}</p>
                      {notion.subcategory && (
                        <p className="text-sm text-gray-600 mt-1">{notion.subcategory}</p>
                      )}
                    </div>
                  </div>

                  {notion.quantity && (
                    <div className="flex items-start gap-2">
                      <Package className="w-5 h-5 text-gray-400 mt-0.5" />
                      <div>
                        <p className="text-sm text-gray-500">Quantity</p>
                        <p className="font-medium text-gray-900">{formatQuantity(notion.quantity, notion.quantity_unit)}</p>
                      </div>
                    </div>
                  )}

                  {notion.color && (
                    <div>
                      <p className="text-sm text-gray-500">Color</p>
                      <p className="font-medium text-gray-900">{notion.color}</p>
                    </div>
                  )}

                  {notion.size && (
                    <div>
                      <p className="text-sm text-gray-500">Size</p>
                      <p className="font-medium text-gray-900">{notion.size}</p>
                    </div>
                  )}

                  {notion.brand && (
                    <div>
                      <p className="text-sm text-gray-500">Brand</p>
                      <p className="font-medium text-gray-900">{notion.brand}</p>
                    </div>
                  )}

                  {notion.sku && (
                    <div>
                      <p className="text-sm text-gray-500">SKU</p>
                      <p className="font-medium text-gray-900">{notion.sku}</p>
                    </div>
                  )}
                </div>
              </div>

              {(notion.purchase_date || notion.purchase_price !== null || notion.shop_name) && (
                <div>
                  <h3 className="text-sm font-semibold text-gray-500 uppercase mb-2">Purchase Info</h3>
                  <div className="space-y-2">
                    {notion.purchase_date && (
                      <div className="flex items-center gap-2">
                        <Calendar className="w-5 h-5 text-gray-400" />
                        <span className="text-gray-700">{formatDate(notion.purchase_date)}</span>
                      </div>
                    )}
                    {notion.purchase_price !== null && notion.purchase_price !== undefined && (
                      <div className="flex items-center gap-2">
                        <DollarSign className="w-5 h-5 text-gray-400" />
                        <span className="text-gray-700">${notion.purchase_price.toFixed(2)}</span>
                      </div>
                    )}
                    {notion.shop_name && (
                      <div className="flex items-center gap-2">
                        <Store className="w-5 h-5 text-gray-400" />
                        <span className="text-gray-700">{notion.shop_name}</span>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {notion.notes && (
                <div>
                  <h3 className="text-sm font-semibold text-gray-500 uppercase mb-2">Notes</h3>
                  <p className="text-gray-700 whitespace-pre-wrap">{notion.notes}</p>
                </div>
              )}
            </div>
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
        <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center p-4 z-[60]">
          <div className="bg-white rounded-lg max-w-md w-full p-6">
            <h3 className="text-xl font-bold text-gray-900 mb-2">Delete Notion?</h3>
            <p className="text-gray-600 mb-6">
              Are you sure you want to delete this notion? This action cannot be undone.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setShowDeleteConfirm(false)}
                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                disabled={deleting}
              >
                Cancel
              </button>
              <button
                onClick={handleDelete}
                className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors disabled:opacity-50"
                disabled={deleting}
              >
                {deleting ? 'Deleting...' : 'Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
