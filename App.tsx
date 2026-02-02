
import React, { useState, useEffect } from 'react';
import { AuthScreen } from './components/Auth';
import { Layout } from './components/Layout';
import { MemoryTimeline } from './components/MemoryTimeline';
import { MemoryHistory } from './components/MemoryHistory';
import { User, Memory, ViewType } from './types';
import { db } from './services/db';

const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [memories, setMemories] = useState<Memory[]>([]);
  const [currentView, setCurrentView] = useState<ViewType>('vault');
  const [isInitialized, setIsInitialized] = useState(false);

  useEffect(() => {
    // Initial session check
    const session = db.getSession();
    if (session) {
      setUser(session);
      const userMemories = db.getUserMemories(session.id);
      setMemories(userMemories);
    }
    setIsInitialized(true);
  }, []);

  // Sync memories when user changes
  useEffect(() => {
    if (user) {
      const userMemories = db.getUserMemories(user.id);
      setMemories(userMemories);
    } else {
      setMemories([]);
    }
  }, [user]);

  const handleLogin = (newUser: User) => {
    setUser(newUser);
  };

  const handleLogout = () => {
    db.setSession(null);
    setUser(null);
  };

  const addMemory = (memory: Memory) => {
    if (!user) return;
    db.saveMemory(user.id, memory);
    setMemories(prev => [memory, ...prev]);
  };

  const deleteMemory = (id: string) => {
    if (!user) return;
    db.deleteMemory(user.id, id);
    setMemories(prev => prev.filter(m => m.id !== id));
  };

  const toggleFavorite = (id: string) => {
    if (!user) return;
    setMemories(prev => {
      const updated = prev.map(m => {
        if (m.id === id) {
          const newMemory = { ...m, isFavorite: !m.isFavorite };
          db.updateMemory(user.id, newMemory);
          return newMemory;
        }
        return m;
      });
      return updated;
    });
  };

  if (!isInitialized) {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center gap-4">
        <div className="w-12 h-12 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
        <p className="text-slate-500 font-serif italic">Decrypting Vault...</p>
      </div>
    );
  }

  if (!user) {
    return <AuthScreen onLogin={handleLogin} />;
  }

  const renderContent = () => {
    switch (currentView) {
      case 'vault':
        return (
          <MemoryTimeline 
            memories={memories} 
            onAddMemory={addMemory} 
            onDeleteMemory={deleteMemory}
            onToggleFavorite={toggleFavorite}
          />
        );
      case 'history':
        return (
          <MemoryHistory 
            memories={memories} 
            title="Archived History"
            onDelete={deleteMemory}
            onToggleFavorite={toggleFavorite}
            onViewDetails={(m) => {
              setCurrentView('vault');
            }}
          />
        );
      case 'favorites':
        const favorites = memories.filter(m => m.isFavorite);
        return (
          <MemoryHistory 
            memories={favorites} 
            title="Favorite Echoes"
            onDelete={deleteMemory}
            onToggleFavorite={toggleFavorite}
            onViewDetails={(m) => setCurrentView('vault')}
          />
        );
      default:
        return null;
    }
  };

  return (
    <Layout 
      user={user} 
      currentView={currentView}
      onViewChange={setCurrentView}
      onLogout={handleLogout}
      memories={memories}
    >
      {renderContent()}
    </Layout>
  );
};

export default App;
