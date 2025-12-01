import { useState, useEffect } from 'react';
import { supabase, Project, Pattern, PanelPrecut, Fabric, Notion } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { Upload, X, Plus, Trash2 } from 'lucide-react';

type ProjectFormProps = {
  onSuccess: () => void;
  onCancel: () => void;
  project?: Project;
};

export function ProjectForm({ onSuccess, onCancel, project }: ProjectFormProps) {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(project?.image_url || null);

  const [formData, setFormData] = useState({
    name: project?.name || '',
    description: project?.description || '',
    status: project?.status || 'planning' as 'planning' | 'in_progress' | 'completed' | 'on_hold',
    pattern_id: project?.pattern_id || '',
    notes: project?.notes || '',
  });

  const [patterns, setPatterns] = useState<Pattern[]>([]);
  const [panelsPrecuts, setPanelsPrecuts] = useState<PanelPrecut[]>([]);
  const [fabrics, setFabrics] = useState<Fabric[]>([]);
  const [notions, setNotions] = useState<Notion[]>([]);

  const [selectedPanelsPrecuts, setSelectedPanelsPrecuts] = useState<string[]>([]);
  const [selectedFabrics, setSelectedFabrics] = useState<string[]>([]);
  const [selectedNotions, setSelectedNotions] = useState<string[]>([]);

  useEffect(() => {
    loadUserItems();
    if (project) {
      loadProjectItems();
    }
  }, [user, project]);

  const loadUserItems = async () => {
    if (!user) return;

    const [patternsRes, panelsRes, fabricsRes, notionsRes] = await Promise.all([
      supabase.from('patterns').select('*').eq('user_id', user.id).order('pattern_name'),
      supabase.from('panels_precuts').select('*').eq('user_id', user.id).order('created_at', { ascending: false }),
      supabase.from('fabrics').select('*').eq('user_id', user.id).order('created_at', { ascending: false }),
      supabase.from('notions').select('*').eq('user_id', user.id).order('created_at', { ascending: false }),
    ]);

    if (patternsRes.data) setPatterns(patternsRes.data);
    if (panelsRes.data) setPanelsPrecuts(panelsRes.data);
    if (fabricsRes.data) setFabrics(fabricsRes.data);
    if (notionsRes.data) setNotions(notionsRes.data);
  };

  const loadProjectItems = async () => {
    if (!project) return;

    const [panelsRes, fabricsRes, notionsRes] = await Promise.all([
      supabase.from('project_panels_precuts').select('panel_precut_id').eq('project_id', project.id),
      supabase.from('project_fabrics').select('fabric_id').eq('project_id', project.id),
      supabase.from('project_notions').select('notion_id').eq('project_id', project.id),
    ]);

    if (panelsRes.data) setSelectedPanelsPrecuts(panelsRes.data.map(p => p.panel_precut_id));
    if (fabricsRes.data) setSelectedFabrics(fabricsRes.data.map(f => f.fabric_id));
    if (notionsRes.data) setSelectedNotions(notionsRes.data.map(n => n.notion_id));
  };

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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    setLoading(true);
    setError('');

    try {
      let imageUrl = project?.image_url || null;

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

      const projectData = {
        user_id: user.id,
        name: formData.name,
        description: formData.description || null,
        status: formData.status,
        image_url: imageUrl,
        pattern_id: formData.pattern_id || null,
        notes: formData.notes || null,
      };

      let projectId = project?.id;

      if (project) {
        const { error: updateError } = await supabase
          .from('projects')
          .update(projectData)
          .eq('id', project.id);

        if (updateError) throw updateError;
      } else {
        const { data: newProject, error: insertError } = await supabase
          .from('projects')
          .insert([projectData])
          .select()
          .single();

        if (insertError) throw insertError;
        projectId = newProject.id;
      }

      if (projectId) {
        await supabase.from('project_panels_precuts').delete().eq('project_id', projectId);
        await supabase.from('project_fabrics').delete().eq('project_id', projectId);
        await supabase.from('project_notions').delete().eq('project_id', projectId);

        if (selectedPanelsPrecuts.length > 0) {
          await supabase.from('project_panels_precuts').insert(
            selectedPanelsPrecuts.map(id => ({
              project_id: projectId,
              panel_precut_id: id,
            }))
          );
        }

        if (selectedFabrics.length > 0) {
          await supabase.from('project_fabrics').insert(
            selectedFabrics.map(id => ({
              project_id: projectId,
              fabric_id: id,
            }))
          );
        }

        if (selectedNotions.length > 0) {
          await supabase.from('project_notions').insert(
            selectedNotions.map(id => ({
              project_id: projectId,
              notion_id: id,
            }))
          );
        }
      }

      onSuccess();
    } catch (err) {
      console.error('Error saving project:', err);
      setError(err instanceof Error ? err.message : 'Failed to save project');
    } finally {
      setLoading(false);
    }
  };

  const toggleItem = (id: string, selected: string[], setSelected: (items: string[]) => void) => {
    if (selected.includes(id)) {
      setSelected(selected.filter(item => item !== id));
    } else {
      setSelected([...selected, id]);
    }
  };

  const getItemDisplay = (item: PanelPrecut | Fabric | Notion, type: string) => {
    if (type === 'panel') {
      const panel = item as PanelPrecut;
      return panel.item_type === 'panel' ? panel.name : panel.category;
    } else if (type === 'fabric') {
      const fabric = item as Fabric;
      return [fabric.print_name, fabric.color].filter(Boolean).join(' - ') || 'Untitled';
    } else {
      const notion = item as Notion;
      return notion.product_name || notion.notion_type;
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50 overflow-y-auto">
      <div className="bg-white rounded-lg max-w-6xl w-full my-8">
        <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between rounded-t-lg">
          <h2 className="text-2xl font-bold text-navy-900">
            {project ? 'Edit Project' : 'New Project'}
          </h2>
          <button
            onClick={onCancel}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6 max-h-[calc(100vh-200px)] overflow-y-auto">
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
              {error}
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Project Photo
            </label>
            <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-chartreuse-500 transition-colors">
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
                    <label className="cursor-pointer px-4 py-2 bg-navy-600 text-white rounded-lg hover:bg-navy-700 transition-colors font-medium">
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
                </div>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Project Name *
              </label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-chartreuse-500 focus:border-transparent"
                required
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Description
              </label>
              <textarea
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                rows={2}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-chartreuse-500 focus:border-transparent"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Status *
              </label>
              <select
                value={formData.status}
                onChange={(e) => setFormData({ ...formData, status: e.target.value as any })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-chartreuse-500 focus:border-transparent"
                required
              >
                <option value="planning">Planning</option>
                <option value="in_progress">In Progress</option>
                <option value="completed">Completed</option>
                <option value="on_hold">On Hold</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Pattern
              </label>
              <select
                value={formData.pattern_id}
                onChange={(e) => setFormData({ ...formData, pattern_id: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-chartreuse-500 focus:border-transparent"
              >
                <option value="">No pattern selected</option>
                {patterns.map((pattern) => (
                  <option key={pattern.id} value={pattern.id}>
                    {pattern.pattern_name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Panels & Precuts
            </label>
            <div className="border border-gray-300 rounded-lg p-4 max-h-48 overflow-y-auto space-y-2">
              {panelsPrecuts.length === 0 ? (
                <p className="text-sm text-gray-500">No panels or precuts available</p>
              ) : (
                panelsPrecuts.map((item) => (
                  <label key={item.id} className="flex items-center gap-2 cursor-pointer hover:bg-gray-50 p-2 rounded">
                    <input
                      type="checkbox"
                      checked={selectedPanelsPrecuts.includes(item.id)}
                      onChange={() => toggleItem(item.id, selectedPanelsPrecuts, setSelectedPanelsPrecuts)}
                      className="rounded border-gray-300 text-chartreuse-600 focus:ring-chartreuse-500"
                    />
                    <span className="text-sm text-gray-700">{getItemDisplay(item, 'panel')}</span>
                  </label>
                ))
              )}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Fabrics
            </label>
            <div className="border border-gray-300 rounded-lg p-4 max-h-48 overflow-y-auto space-y-2">
              {fabrics.length === 0 ? (
                <p className="text-sm text-gray-500">No fabrics available</p>
              ) : (
                fabrics.map((fabric) => (
                  <label key={fabric.id} className="flex items-center gap-2 cursor-pointer hover:bg-gray-50 p-2 rounded">
                    <input
                      type="checkbox"
                      checked={selectedFabrics.includes(fabric.id)}
                      onChange={() => toggleItem(fabric.id, selectedFabrics, setSelectedFabrics)}
                      className="rounded border-gray-300 text-chartreuse-600 focus:ring-chartreuse-500"
                    />
                    <span className="text-sm text-gray-700">{getItemDisplay(fabric, 'fabric')}</span>
                  </label>
                ))
              )}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Notions
            </label>
            <div className="border border-gray-300 rounded-lg p-4 max-h-48 overflow-y-auto space-y-2">
              {notions.length === 0 ? (
                <p className="text-sm text-gray-500">No notions available</p>
              ) : (
                notions.map((notion) => (
                  <label key={notion.id} className="flex items-center gap-2 cursor-pointer hover:bg-gray-50 p-2 rounded">
                    <input
                      type="checkbox"
                      checked={selectedNotions.includes(notion.id)}
                      onChange={() => toggleItem(notion.id, selectedNotions, setSelectedNotions)}
                      className="rounded border-gray-300 text-chartreuse-600 focus:ring-chartreuse-500"
                    />
                    <span className="text-sm text-gray-700">{getItemDisplay(notion, 'notion')}</span>
                  </label>
                ))
              )}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Notes
            </label>
            <textarea
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              rows={3}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-chartreuse-500 focus:border-transparent"
            />
          </div>

          <div className="flex gap-3 pt-4 sticky bottom-0 bg-white">
            <button
              type="button"
              onClick={onCancel}
              className="flex-1 px-6 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
              disabled={loading}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 px-6 py-2 bg-chartreuse-500 text-navy-800 rounded-lg hover:bg-chartreuse-600 transition-colors font-medium disabled:opacity-50"
              disabled={loading}
            >
              {loading ? 'Saving...' : project ? 'Update Project' : 'Create Project'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
