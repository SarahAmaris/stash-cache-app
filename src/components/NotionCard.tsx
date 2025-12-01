import { Notion } from '../lib/supabase';
import { Package } from 'lucide-react';

type NotionCardProps = {
  notion: Notion;
  onClick: () => void;
};

export function NotionCard({ notion, onClick }: NotionCardProps) {
  const displayName = notion.product_name || notion.category || notion.notion_type || 'Untitled Notion';

  const formatQuantity = (quantity: number, unit: string): string => {
    const whole = Math.floor(quantity);
    if (quantity === whole) {
      if (quantity === 1) return `1 ${unit.replace(/s$/, '')}`;
      return `${whole} ${unit}`;
    }
    return `${quantity.toFixed(1)} ${unit}`;
  };

  return (
    <div
      onClick={onClick}
      className="bg-white rounded-lg shadow-md overflow-hidden cursor-pointer hover:shadow-xl transition-shadow group"
    >
      <div className="aspect-square bg-gray-100 overflow-hidden">
        {notion.image_url ? (
          <img
            src={notion.image_url}
            alt={notion.product_name || notion.category}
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
            {notion.color && (
              <p className="text-xs text-gray-600 line-clamp-1">
                <span className="font-medium">Color:</span> {notion.color}
              </p>
            )}
            {notion.size && (
              <p className="text-xs text-gray-600 line-clamp-1">
                <span className="font-medium">Size:</span> {notion.size}
              </p>
            )}
            {notion.brand && (
              <p className="text-xs text-gray-600 line-clamp-1">
                <span className="font-medium">Brand:</span> {notion.brand}
              </p>
            )}
          </div>
          <div className="flex flex-col items-end gap-1 flex-shrink-0">
            <span className="text-sm font-bold text-navy-700 whitespace-nowrap">
              {formatQuantity(notion.quantity, notion.quantity_unit)}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
