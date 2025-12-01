import { useState, useEffect } from 'react';
import { Project, Pattern, PanelPrecut, Fabric, Notion, supabase } from '../lib/supabase';
import { X, Layers, Edit, Trash2, FileText, Package, Scissors, CheckCircle, AlertCircle, ShoppingCart, AlertTriangle } from 'lucide-react';
import { checkProjectReadiness, ProjectReadiness } from '../utils/requirementsChecker';

type ProjectDetailProps = {
  project: Project;
  onClose: () => void;
  onDelete: () => void;
  onEdit: () => void;
};

export function ProjectDetail({ project, onClose, onDelete, onEdit }: ProjectDetailProps) {
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [pattern, setPattern] = useState<Pattern | null>(null);
  const [panelsPrecuts, setPanelsPrecuts] = useState<PanelPrecut[]>([]);
  const [fabrics, setFabrics] = useState<Fabric[]>([]);
  const [notions, setNotions] = useState<Notion[]>([]);
  const [readiness, setReadiness] = useState<ProjectReadiness | null>(null);

  useEffect(() => {
    loadProjectDetails();
  }, [project]);

  const loadProjectDetails = async () => {
    if (project.pattern_id) {
      const { data } = await supabase
        .from('patterns')
        .select('*')
        .eq('id', project.pattern_id)
        .single();
      if (data) setPattern(data);
    }

    const { data: panelLinks } = await supabase
      .from('project_panels_precuts')
      .select('panel_precut_id')
      .eq('project_id', project.id);

    if (panelLinks && panelLinks.length > 0) {
      const { data: panelsData } = await supabase
        .from('panels_precuts')
        .select('*')
        .in('id', panelLinks.map(p => p.panel_precut_id));
      if (panelsData) setPanelsPrecuts(panelsData);
    }

    const { data: fabricLinks } = await supabase
      .from('project_fabrics')
      .select('fabric_id')
      .eq('project_id', project.id);

    if (fabricLinks && fabricLinks.length > 0) {
      const { data: fabricsData } = await supabase
        .from('fabrics')
        .select('*')
        .in('id', fabricLinks.map(f => f.fabric_id));
      if (fabricsData) setFabrics(fabricsData);
    }

    const { data: notionLinks } = await supabase
      .from('project_notions')
      .select('notion_id')
      .eq('project_id', project.id);

    if (notionLinks && notionLinks.length > 0) {
      const { data: notionsData } = await supabase
        .from('notions')
        .select('*')
        .in('id', notionLinks.map(n => n.notion_id));
      if (notionsData) setNotions(notionsData);
    }
  };

  useEffect(() => {
    if (pattern || fabrics.length > 0 || notions.length > 0 || panelsPrecuts.length > 0) {
      const result = checkProjectReadiness(pattern, fabrics, notions, panelsPrecuts);
      setReadiness(result);
    }
  }, [pattern, fabrics, notions, panelsPrecuts]);

  const handleDelete = async () => {
    setDeleting(true);
    try {
      if (project.image_url) {
        const path = project.image_url.split('/fabric-images/')[1];
        if (path) {
          await supabase.storage.from('fabric-images').remove([path]);
        }
      }

      const { error } = await supabase
        .from('projects')
        .delete()
        .eq('id', project.id);

      if (error) throw error;

      onDelete();
    } catch (err) {
      console.error('Error deleting project:', err);
    } finally {
      setDeleting(false);
    }
  };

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

  const getItemDisplay = (item: PanelPrecut | Fabric | Notion, type: string) => {
    if (type === 'panel') {
      const panel = item as PanelPrecut;
      return panel.item_type === 'panel' ? (panel.name || 'Untitled Panel') : (panel.category || 'Precut');
    } else if (type === 'fabric') {
      const fabric = item as Fabric;
      return [fabric.print_name, fabric.color].filter(Boolean).join(' - ') || 'Untitled Fabric';
    } else {
      const notion = item as Notion;
      return notion.product_name || notion.notion_type || 'Untitled Notion';
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg max-w-6xl w-full max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <h2 className="text-2xl font-bold text-navy-900">{project.name}</h2>
            <span className={`text-xs px-3 py-1 rounded-full ${statusColors[project.status]}`}>
              {statusLabels[project.status]}
            </span>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="p-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-1">
              {project.image_url ? (
                <img
                  src={project.image_url}
                  alt={project.name}
                  className="w-full h-auto rounded-lg shadow-lg"
                />
              ) : (
                <div className="w-full aspect-square bg-gray-100 rounded-lg flex items-center justify-center">
                  <Layers className="w-24 h-24 text-gray-300" />
                </div>
              )}

              {project.description && (
                <div className="mt-4">
                  <h3 className="text-sm font-semibold text-gray-500 uppercase mb-2">Description</h3>
                  <p className="text-gray-700">{project.description}</p>
                </div>
              )}

              {project.notes && (
                <div className="mt-4">
                  <h3 className="text-sm font-semibold text-gray-500 uppercase mb-2">Notes</h3>
                  <p className="text-gray-700 whitespace-pre-wrap">{project.notes}</p>
                </div>
              )}
            </div>

            <div className="lg:col-span-2 space-y-6">
              {pattern && (
                <div>
                  <h3 className="text-sm font-semibold text-gray-500 uppercase mb-3 flex items-center gap-2">
                    <FileText className="w-4 h-4" />
                    Pattern
                  </h3>
                  <div className="bg-gray-50 rounded-lg p-4">
                    <div className="flex items-start gap-4">
                      {pattern.image_url && (
                        <img
                          src={pattern.image_url}
                          alt={pattern.name}
                          className="w-20 h-20 object-cover rounded"
                        />
                      )}
                      <div>
                        <p className="font-semibold text-gray-900">{pattern.name}</p>
                        {pattern.designer && (
                          <p className="text-sm text-gray-600">by {pattern.designer}</p>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {readiness && pattern && (
                <div>
                  <h3 className="text-sm font-semibold text-gray-500 uppercase mb-3 flex items-center gap-2">
                    <ShoppingCart className="w-4 h-4" />
                    Materials Status
                  </h3>
                  <div className="bg-white border-2 rounded-lg overflow-hidden">
                    <div className={`px-4 py-3 flex items-center gap-3 ${
                      readiness.isReady
                        ? 'bg-green-50 border-b-2 border-green-200'
                        : 'bg-amber-50 border-b-2 border-amber-200'
                    }`}>
                      {readiness.isReady ? (
                        <>
                          <CheckCircle className="w-5 h-5 text-green-600" />
                          <span className="font-semibold text-green-800">
                            Ready to Start!
                          </span>
                          <span className="text-sm text-green-700">
                            All materials are available
                          </span>
                        </>
                      ) : (
                        <>
                          <AlertCircle className="w-5 h-5 text-amber-600" />
                          <span className="font-semibold text-amber-800">
                            Missing Materials
                          </span>
                          <span className="text-sm text-amber-700">
                            {readiness.missingMaterials.length} item(s) needed
                          </span>
                        </>
                      )}
                    </div>

                    {readiness.warnings.length > 0 && (
                      <div className="px-4 py-3 bg-yellow-50 border-b border-yellow-200">
                        {readiness.warnings.map((warning, idx) => (
                          <div key={idx} className="flex items-start gap-2 text-sm text-yellow-800">
                            <AlertTriangle className="w-4 h-4 mt-0.5 flex-shrink-0" />
                            <span>{warning}</span>
                          </div>
                        ))}
                      </div>
                    )}

                    {readiness.missingMaterials.length > 0 && (
                      <div className="px-4 py-3">
                        <h4 className="text-sm font-semibold text-gray-700 mb-2">
                          Shopping List
                        </h4>
                        <div className="space-y-2">
                          {readiness.missingMaterials.map((item, idx) => (
                            <div key={idx} className="flex items-start gap-3 p-2 bg-red-50 rounded border border-red-200">
                              <AlertCircle className="w-4 h-4 text-red-600 mt-0.5 flex-shrink-0" />
                              <div className="flex-1">
                                <p className="text-sm font-medium text-gray-900">
                                  {item.description}
                                </p>
                                <div className="flex gap-4 mt-1 text-xs text-gray-600">
                                  <span>Required: <strong>{item.required}</strong></span>
                                  <span>Available: <strong>{item.available}</strong></span>
                                </div>
                                {item.details && (
                                  <p className="text-xs text-gray-500 mt-1">{item.details}</p>
                                )}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {readiness.availableMaterials.length > 0 && (
                      <div className="px-4 py-3 border-t border-gray-200">
                        <h4 className="text-sm font-semibold text-gray-700 mb-2">
                          Available Materials
                        </h4>
                        <div className="space-y-2">
                          {readiness.availableMaterials.map((item, idx) => (
                            <div key={idx} className="flex items-start gap-3 p-2 bg-green-50 rounded border border-green-200">
                              <CheckCircle className="w-4 h-4 text-green-600 mt-0.5 flex-shrink-0" />
                              <div className="flex-1">
                                <p className="text-sm font-medium text-gray-900">
                                  {item.description}
                                </p>
                                <div className="flex gap-4 mt-1 text-xs text-gray-600">
                                  <span>Required: <strong>{item.required}</strong></span>
                                  <span>Available: <strong>{item.available}</strong></span>
                                </div>
                                {item.details && (
                                  <p className="text-xs text-gray-500 mt-1">{item.details}</p>
                                )}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {panelsPrecuts.length > 0 && (
                <div>
                  <h3 className="text-sm font-semibold text-gray-500 uppercase mb-3 flex items-center gap-2">
                    <Package className="w-4 h-4" />
                    Panels & Precuts ({panelsPrecuts.length})
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {panelsPrecuts.map((item) => (
                      <div key={item.id} className="bg-gray-50 rounded-lg p-3 flex items-center gap-3">
                        {item.image_url && (
                          <img
                            src={item.image_url}
                            alt={getItemDisplay(item, 'panel')}
                            className="w-12 h-12 object-cover rounded"
                          />
                        )}
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-gray-900 truncate">
                            {getItemDisplay(item, 'panel')}
                          </p>
                          {item.collection_name && (
                            <p className="text-xs text-gray-600 truncate">{item.collection_name}</p>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {fabrics.length > 0 && (
                <div>
                  <h3 className="text-sm font-semibold text-gray-500 uppercase mb-3 flex items-center gap-2">
                    <Scissors className="w-4 h-4" />
                    Fabrics ({fabrics.length})
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {fabrics.map((fabric) => (
                      <div key={fabric.id} className="bg-gray-50 rounded-lg p-3 flex items-center gap-3">
                        {fabric.image_url && (
                          <img
                            src={fabric.image_url}
                            alt={getItemDisplay(fabric, 'fabric')}
                            className="w-12 h-12 object-cover rounded"
                          />
                        )}
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-gray-900 truncate">
                            {getItemDisplay(fabric, 'fabric')}
                          </p>
                          {fabric.quantity && (
                            <p className="text-xs text-gray-600">
                              {fabric.quantity} {fabric.quantity_unit}
                            </p>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {notions.length > 0 && (
                <div>
                  <h3 className="text-sm font-semibold text-gray-500 uppercase mb-3 flex items-center gap-2">
                    <Package className="w-4 h-4" />
                    Notions ({notions.length})
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {notions.map((notion) => (
                      <div key={notion.id} className="bg-gray-50 rounded-lg p-3 flex items-center gap-3">
                        {notion.image_url && (
                          <img
                            src={notion.image_url}
                            alt={getItemDisplay(notion, 'notion')}
                            className="w-12 h-12 object-cover rounded"
                          />
                        )}
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-gray-900 truncate">
                            {getItemDisplay(notion, 'notion')}
                          </p>
                          <p className="text-xs text-gray-600 capitalize">{notion.notion_type}</p>
                        </div>
                      </div>
                    ))}
                  </div>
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
              Edit Project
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
            <h3 className="text-xl font-bold text-gray-900 mb-2">Delete Project?</h3>
            <p className="text-gray-600 mb-6">
              Are you sure you want to delete this project? This action cannot be undone. Your fabrics, patterns, and other items will not be deleted.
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
