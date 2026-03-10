import { useMemo } from 'react';
import type { Book, ReadingSession } from '../types';
import { 
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, 
  AreaChart, Area, CartesianGrid 
} from 'recharts';
import { 
  startOfYear, endOfYear, eachMonthOfInterval, 
  format, isSameMonth, parseISO, isSameYear 
} from 'date-fns';
import { Activity, Clock, BookOpen, CalendarDays } from 'lucide-react';

interface StatsProps {
  books: Book[];
  sessions: ReadingSession[];
}

export function Stats({ books, sessions }: StatsProps) {
  const currentYear = new Date().getFullYear();
  
  // Year Summary
  const { yearBooks, yearPages, yearMinutes } = useMemo(() => {
    const yearStart = startOfYear(new Date());
    
    // Books completed this year
    const yB = books.filter(b => b.status === 'READ' && b.dateCompleted && isSameYear(parseISO(b.dateCompleted), yearStart));
    
    // Sessions this year
    const yS = sessions.filter(s => isSameYear(parseISO(s.date), yearStart));
    
    const yP = yS.reduce((sum, s) => sum + s.pagesRead, 0);
    const yM = yS.reduce((sum, s) => sum + s.durationMinutes, 0);

    return { yearBooks: yB, yearPages: yP, yearMinutes: yM };
  }, [books, sessions]);

  // Monthly Data for Charts
  const monthlyData = useMemo(() => {
    const months = eachMonthOfInterval({
      start: startOfYear(new Date()),
      end: endOfYear(new Date())
    });

    return months.map(month => {
      const monthSessions = sessions.filter(s => isSameMonth(parseISO(s.date), month));
      const pagesRead = monthSessions.reduce((sum, s) => sum + s.pagesRead, 0);
      const durationMinutes = monthSessions.reduce((sum, s) => sum + s.durationMinutes, 0);
      
      return {
        name: format(month, 'MMM'),
        pages: pagesRead,
        hours: Math.round((durationMinutes / 60) * 10) / 10
      };
    });
  }, [sessions]);

  return (
    <div className="max-w-5xl mx-auto space-y-10 animate-in fade-in duration-500 pb-10">
      <header>
        <h1 className="text-3xl font-bold tracking-tight text-[var(--color-foreground)] mb-2">Reading Analytics</h1>
        <p className="text-[var(--color-muted-foreground)]">Your reading journey in {currentYear}.</p>
      </header>

      {/* Hero Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-[var(--color-primary)] text-[var(--color-primary-foreground)] p-6 rounded-2xl flex flex-col justify-between h-32">
          <BookOpen className="w-5 h-5 opacity-80" />
          <div>
            <p className="text-3xl font-bold">{yearBooks.length}</p>
            <p className="text-sm font-medium opacity-80">Books Finished</p>
          </div>
        </div>
        
        <div className="bg-[var(--color-card)] border border-[var(--color-border)] p-6 rounded-2xl flex flex-col justify-between h-32">
          <Activity className="w-5 h-5 text-[var(--color-muted-foreground)]" />
          <div>
            <p className="text-3xl font-bold text-[var(--color-foreground)]">{yearPages}</p>
            <p className="text-sm font-medium text-[var(--color-muted-foreground)]">Pages Read</p>
          </div>
        </div>

        <div className="bg-[var(--color-card)] border border-[var(--color-border)] p-6 rounded-2xl flex flex-col justify-between h-32">
          <Clock className="w-5 h-5 text-[var(--color-muted-foreground)]" />
          <div>
            <p className="text-3xl font-bold text-[var(--color-foreground)]">
              {Math.round(yearMinutes / 60)}<span className="text-lg text-[var(--color-muted-foreground)] ml-1">h</span>
              {yearMinutes % 60}<span className="text-lg text-[var(--color-muted-foreground)] ml-1">m</span>
            </p>
            <p className="text-sm font-medium text-[var(--color-muted-foreground)]">Total Duration</p>
          </div>
        </div>

        <div className="bg-[var(--color-card)] border border-[var(--color-border)] p-6 rounded-2xl flex flex-col justify-between h-32">
          <CalendarDays className="w-5 h-5 text-[var(--color-muted-foreground)]" />
          <div>
             <p className="text-3xl font-bold text-[var(--color-foreground)]">
               {sessions.length > 0 ? Math.round(yearMinutes/sessions.length) : 0}
               <span className="text-lg text-[var(--color-muted-foreground)] ml-1">m</span>
             </p>
             <p className="text-sm font-medium text-[var(--color-muted-foreground)]">Avg. Session</p>
          </div>
        </div>
      </div>

      {/* Charts section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Pages Chart */}
        <div className="bg-[var(--color-card)] border border-[var(--color-border)] rounded-2xl p-6">
          <h3 className="text-lg font-bold text-[var(--color-foreground)] mb-6">Pages Read per Month</h3>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthlyData} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--color-border)" />
                <XAxis 
                  dataKey="name" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fill: 'var(--color-muted-foreground)', fontSize: 12 }}
                  dy={10}
                />
                <YAxis 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fill: 'var(--color-muted-foreground)', fontSize: 12 }}
                />
                <Tooltip 
                  cursor={{ fill: 'var(--color-secondary)' }}
                  contentStyle={{ 
                    backgroundColor: 'var(--color-card)', 
                    borderColor: 'var(--color-border)',
                    borderRadius: '8px',
                    boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'
                  }}
                  itemStyle={{ color: 'var(--color-foreground)' }}
                />
                <Bar 
                  dataKey="pages" 
                  fill="var(--color-primary)" 
                  radius={[4, 4, 0, 0]} 
                  maxBarSize={40}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Duration Chart */}
        <div className="bg-[var(--color-card)] border border-[var(--color-border)] rounded-2xl p-6">
          <h3 className="text-lg font-bold text-[var(--color-foreground)] mb-6">Reading Hours</h3>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={monthlyData} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorHours" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="var(--color-primary)" stopOpacity={0.1}/>
                    <stop offset="95%" stopColor="var(--color-primary)" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--color-border)" />
                <XAxis 
                  dataKey="name" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fill: 'var(--color-muted-foreground)', fontSize: 12 }}
                  dy={10}
                />
                <YAxis 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fill: 'var(--color-muted-foreground)', fontSize: 12 }}
                />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: 'var(--color-card)', 
                    borderColor: 'var(--color-border)',
                    borderRadius: '8px',
                    boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'
                  }}
                />
                <Area 
                  type="monotone" 
                  dataKey="hours" 
                  stroke="var(--color-primary)" 
                  strokeWidth={2}
                  fillOpacity={1} 
                  fill="url(#colorHours)" 
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
