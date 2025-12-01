import { PanelPrecut } from '../lib/supabase';
import { Package } from 'lucide-react';

type PanelPrecutCardProps = {
  item: PanelPrecut;
  onClick: () => void;
};

export function PanelPrecutCard({ item, onClick }: PanelPrecutCardProps) {
  const displayName = item.item_type === 'panel'
    ? (item.name || 'Untitled Panel')
    : (item.category ? item.category.charAt(0).toUpperCase() + item.category.slice(1) : 'Precut');

  const quantityDisplay = item.item_type === 'precut' && item.packs_quantity
    ? `${item.packs_quantity} ${item.packs_quantity === 1 ? 'pack' : 'packs'}`
    : null;

  return (
    <div
      onClick={onClick}
      className="bg-white rounded-lg shadow-md overflow-hidden cursor-pointer hover:shadow-xl transition-shadow group"
    >
      <div className="aspect-square bg-gray-100 overflow-hidden">
        {item.image_url ? (
          <img
            src={item.image_url}
            alt={displayName}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <Package className="w-16 h-16 text-gray-300" />
          </div>
        )}
      </div>
      <div className="p-4">
        <div className="flex items-start justify-between gap-2 mb-2">
          <div className="flex-1 min-w-0">
            <h3 className="font-semibold text-gray-800 text-sm line-clamp-1 mb-1">
              {displayName}
            </h3>
            {item.collection_name && (
              <p className="text-xs text-gray-600 line-clamp-1">
                <span className="font-medium">Collection:</span> {item.collection_name}
              </p>
            )}
            {item.color && (
              <p className="text-xs text-gray-600 line-clamp-1">
                <span className="font-medium">Color:</span> {item.color}
              </p>
            )}
            {item.manufacturer && (
              <p className="text-xs text-gray-600 line-clamp-1">
                <span className="font-medium">Manufacturer:</span> {item.manufacturer}
              </p>
            )}
          </div>
          {quantityDisplay && (
            <div className="flex flex-col items-end gap-1 flex-shrink-0">
              <span className="text-sm font-bold text-navy-700 whitespace-nowrap">
                {quantityDisplay}
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
