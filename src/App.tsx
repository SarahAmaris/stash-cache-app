import { useState } from 'react';
import { useAuth } from './contexts/AuthContext';
import { AuthForm } from './components/AuthForm';
import { FabricGallery } from './components/FabricGallery';
import { PatternGallery } from './components/PatternGallery';
import { PanelPrecutGallery } from './components/PanelPrecutGallery';
import { NotionGallery } from './components/NotionGallery';
import { ProjectGallery } from './components/ProjectGallery';
import { Scissors, FileText, Grid3x3, Bookmark, Layers, LogOut } from 'lucide-react';
import { supabase } from './lib/supabase';

type View = 'fabrics' | 'patterns' | 'panels' | 'notions' | 'projects';

function App() {
  const { user, loading } = useAuth();
  const [currentView, setCurrentView] = useState<View>('fabrics');

  const handleSignOut = async () => {
    await supabase.auth.signOut();
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-mint-50 via-white to-chartreuse-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-chartreuse-600"></div>
      </div>
    );
  }

  if (!user) {
    return <AuthForm />;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-mint-50 via-white to-chartreuse-50">
      <nav className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-8">
              <h1 className="text-2xl font-bold text-navy-900">StashCache</h1>
              <div className="flex gap-2">
                <button
                  onClick={() => setCurrentView('fabrics')}
                  className={`px-4 py-2 rounded-lg transition-colors flex items-center gap-2 ${
                    currentView === 'fabrics'
                      ? 'bg-chartreuse-600 text-navy-900'
                      : 'text-gray-600 hover:bg-mint-500 hover:text-white'
                  }`}
                >
                  <Scissors className="w-4 h-4" />
                  Fabrics
                </button>
                <button
                  onClick={() => setCurrentView('panels')}
                  className={`px-4 py-2 rounded-lg transition-colors flex items-center gap-2 ${
                    currentView === 'panels'
                      ? 'bg-chartreuse-600 text-navy-900'
                      : 'text-gray-600 hover:bg-mint-500 hover:text-white'
                  }`}
                >
                  <Grid3x3 className="w-4 h-4" />
                  Panels & Precuts
                </button>
                <button
                  onClick={() => setCurrentView('notions')}
                  className={`px-4 py-2 rounded-lg transition-colors flex items-center gap-2 ${
                    currentView === 'notions'
                      ? 'bg-chartreuse-600 text-navy-900'
                      : 'text-gray-600 hover:bg-mint-500 hover:text-white'
                  }`}
                >
                  <Bookmark className="w-4 h-4" />
                  Notions
                </button>
                <button
                  onClick={() => setCurrentView('patterns')}
                  className={`px-4 py-2 rounded-lg transition-colors flex items-center gap-2 ${
                    currentView === 'patterns'
                      ? 'bg-chartreuse-600 text-navy-900'
                      : 'text-gray-600 hover:bg-mint-500 hover:text-white'
                  }`}
                >
                  <FileText className="w-4 h-4" />
                  Patterns
                </button>
                <button
                  onClick={() => setCurrentView('projects')}
                  className={`px-4 py-2 rounded-lg transition-colors flex items-center gap-2 ${
                    currentView === 'projects'
                      ? 'bg-chartreuse-600 text-navy-900'
                      : 'text-gray-600 hover:bg-mint-500 hover:text-white'
                  }`}
                >
                  <Layers className="w-4 h-4" />
                  Projects
                </button>
              </div>
            </div>
            <button
              onClick={handleSignOut}
              className="text-navy-700 hover:text-navy-900 transition-colors flex items-center gap-2"
            >
              <LogOut className="w-4 h-4" />
              Sign Out
            </button>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {currentView === 'fabrics' && <FabricGallery />}
        {currentView === 'panels' && <PanelPrecutGallery />}
        {currentView === 'notions' && <NotionGallery />}
        {currentView === 'patterns' && <PatternGallery />}
        {currentView === 'projects' && <ProjectGallery />}
      </main>
    </div>
  );
}

export default App;
