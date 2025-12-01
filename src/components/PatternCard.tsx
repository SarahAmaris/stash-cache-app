import { Pattern } from '../lib/supabase';
import { FileText, CheckCircle, Clock } from 'lucide-react';

type PatternCardProps = {
  pattern: Pattern;
  onClick: () => void;
};

export function PatternCard({ pattern, onClick }: PatternCardProps) {
  const getStatusIcon = () => {
    switch (pattern.status) {
      case 'completed':
        return <CheckCircle className="w-4 h-4 text-green-600" />;
      case 'in_progress':
        return <Clock className="w-4 h-4 text-blue-600" />;
      default:
        return null;
    }
  };

  const getStatusLabel = () => {
    switch (pattern.status) {
      case 'completed':
        return 'Completed';
      case 'in_progress':
        return 'In Progress';
      default:
        return 'Not Started';
    }
  };

  return (
    <div
      onClick={onClick}
      className="bg-white rounded-lg shadow-md overflow-hidden cursor-pointer hover:shadow-xl transition-shadow group"
    >
      <div className="aspect-[3/4] bg-gray-100 overflow-hidden">
        {pattern.image_url ? (
          <img
            src={pattern.image_url}
            alt={pattern.pattern_name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <FileText className="w-16 h-16 text-gray-300" />
          </div>
        )}
      </div>
      <div className="p-4">
        <h3 className="font-semibold text-gray-800 mb-1 line-clamp-1">
          {pattern.pattern_name}
        </h3>
        {pattern.designer && (
          <p className="text-sm text-gray-600 mb-2 line-clamp-1">{pattern.designer}</p>
        )}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            {getStatusIcon()}
            <span className="text-sm text-gray-600">{getStatusLabel()}</span>
          </div>
          {pattern.has_fabric && (
            <span className="text-xs bg-mint-500 text-white px-2 py-1 rounded-full">
              Fabric Ready
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
