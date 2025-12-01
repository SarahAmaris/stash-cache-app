import { Project } from '../lib/supabase';
import { Layers } from 'lucide-react';

type ProjectCardProps = {
  project: Project;
  onClick: () => void;
};

export function ProjectCard({ project, onClick }: ProjectCardProps) {
  const statusColors = {
    planning: 'bg-blue-100 text-blue-800',
    in_progress: 'bg-chartreuse-100 text-chartreuse-800',
    completed: 'bg-green-100 text-green-800',
    on_hold: 'bg-gray-100 text-gray-800',
  };

  const statusLabels = {
    planning: 'Planning',
    in_progress: 'In Progress',
    completed: 'Completed',
    on_hold: 'On Hold',
  };

  return (
    <div
      onClick={onClick}
      className="bg-white rounded-lg shadow-md overflow-hidden cursor-pointer hover:shadow-xl transition-shadow group"
    >
      <div className="aspect-square bg-gray-100 overflow-hidden">
        {project.image_url ? (
          <img
            src={project.image_url}
            alt={project.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <Layers className="w-16 h-16 text-gray-300" />
          </div>
        )}
      </div>
      <div className="p-4">
        <div className="flex items-start justify-between gap-2 mb-2">
          <div className="flex-1 min-w-0">
            <h3 className="font-semibold text-gray-800 text-sm line-clamp-2 mb-1">
              {project.name}
            </h3>
            {project.description && (
              <p className="text-xs text-gray-600 line-clamp-2">
                {project.description}
              </p>
            )}
          </div>
        </div>
        <div className="flex justify-end mt-2">
          <span className={`text-xs px-2 py-1 rounded-full ${statusColors[project.status]}`}>
            {statusLabels[project.status]}
          </span>
        </div>
      </div>
    </div>
  );
}
