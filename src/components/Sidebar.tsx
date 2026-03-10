import { BookOpen, BarChart2, Library, Settings } from 'lucide-react';

interface SidebarProps {
  currentTab: string;
  onTabChange: (tab: string) => void;
}

export function Sidebar({ currentTab, onTabChange }: SidebarProps) {
  const navItems = [
    { id: 'reading', label: 'Currently Reading', icon: BookOpen },
    { id: 'library', label: 'My Library', icon: Library },
    { id: 'stats', label: 'Statistics', icon: BarChart2 },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  return (
    <aside className="w-64 h-screen border-r border-[var(--color-border)] bg-[var(--color-background)] flex flex-col fixed left-0 top-0">
      <div className="p-6">
        <h1 className="text-xl font-bold flex items-center gap-2">
          <BookOpen className="w-6 h-6" />
          <span>Tracker</span>
        </h1>
      </div>
      
      <nav className="flex-1 px-4 space-y-2">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = currentTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onTabChange(item.id)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors text-sm font-medium
                ${isActive 
                  ? 'bg-[var(--color-primary)] text-[var(--color-primary-foreground)]' 
                  : 'text-[var(--color-muted-foreground)] hover:bg-[var(--color-secondary)] hover:text-[var(--color-foreground)]'
                }`}
            >
              <Icon className="w-5 h-5" />
              {item.label}
            </button>
          );
        })}
      </nav>
      
      <div className="p-4 border-t border-[var(--color-border)]">
        <p className="text-xs text-[var(--color-muted-foreground)] text-center">
          Reading Tracker v1.0
        </p>
      </div>
    </aside>
  );
}
