import { Fabric } from '../lib/supabase';
import { Package } from 'lucide-react';

type FabricCardProps = {
  fabric: Fabric;
  onClick: () => void;
};

const formatQuantity = (quantity: number, unit: string): string => {
  if (unit === 'scraps') return unit;

  if (quantity === 0 && unit.includes('"')) {
    return unit;
  }

  const fractions: { [key: number]: string } = {
    0.125: '⅛', 0.25: '¼', 0.333: '⅓', 0.375: '⅜',
    0.5: '½', 0.625: '⅝', 0.666: '⅔', 0.75: '¾', 0.875: '⅞'
  };

  const whole = Math.floor(quantity);
  const fractional = quantity - whole;

  if (fractional === 0) {
    if (unit === 'yards') return quantity === 1 ? `${whole} yard` : `${whole} yards`;
    if (unit === 'meters') return quantity === 1 ? `${whole} meter` : `${whole} meters`;
    return `${whole} ${unit}`;
  }

  for (const [dec, frac] of Object.entries(fractions)) {
    if (Math.abs(fractional - parseFloat(dec)) < 0.02) {
      const fractionStr = whole > 0 ? `${whole} ${frac}` : frac;
      if (unit === 'yards') return `${fractionStr} ${quantity < 2 ? 'yard' : 'yards'}`;
      if (unit === 'meters') return `${fractionStr} ${quantity < 2 ? 'meter' : 'meters'}`;
      return `${fractionStr} ${unit}`;
    }
  }

  return `${quantity.toFixed(2)} ${unit}`;
};

export function FabricCard({ fabric, onClick }: FabricCardProps) {
  const printWithColor = [fabric.print_name, fabric.color].filter(Boolean).join(' - ');

  return (
    <div
      onClick={onClick}
      className="bg-white rounded-lg shadow-md overflow-hidden cursor-pointer hover:shadow-xl transition-shadow group"
    >
      <div className="aspect-square bg-gray-100 overflow-hidden">
        {fabric.image_url ? (
          <img
            src={fabric.image_url}
            alt={fabric.print_name || 'Fabric'}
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
              {printWithColor || 'Untitled Fabric'}
            </h3>
            {fabric.collection_name && (
              <p className="text-xs text-gray-600 line-clamp-1">
                <span className="font-medium">Collection:</span> {fabric.collection_name}
              </p>
            )}
            {fabric.designer && (
              <p className="text-xs text-gray-600 line-clamp-1">
                <span className="font-medium">Designer:</span> {fabric.designer}
              </p>
            )}
            {fabric.manufacturer && (
              <p className="text-xs text-gray-600 line-clamp-1">
                <span className="font-medium">Manufactured by:</span> {fabric.manufacturer}
              </p>
            )}
          </div>
          <div className="flex flex-col items-end gap-1 flex-shrink-0">
            <span className="text-sm font-bold text-navy-700 whitespace-nowrap">
              {formatQuantity(fabric.quantity, fabric.quantity_unit)}
            </span>
          </div>
        </div>
        {fabric.is_sample && (
          <div className="flex justify-end mt-2">
            <span className="text-xs bg-mint-500 text-white px-2 py-0.5 rounded-full whitespace-nowrap">
              Mfr Sample
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
