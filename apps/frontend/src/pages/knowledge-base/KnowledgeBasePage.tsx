import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Search, BookOpen } from 'lucide-react';
import api from '@/lib/api';

export default function KnowledgeBasePage() {
  const [search, setSearch] = useState('');

  const { data: articles, isLoading } = useQuery({
    queryKey: ['articles', search],
    queryFn: () => api.get('/api/v1/knowledge-base', { params: { search } }).then((r) => r.data),
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Knowledge Base</h1>
        <p className="text-sm text-gray-500 mt-1">Browse and search help articles</p>
      </div>

      <div className="relative">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search articles…"
          className="w-full pl-12 pr-4 py-3 bg-white border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
        />
      </div>

      {isLoading ? (
        <div className="text-center py-12 text-gray-400">Loading…</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {articles?.map((a: any) => (
            <div key={a.id} className="bg-white rounded-2xl border border-gray-100 p-5 hover:shadow-sm transition-shadow cursor-pointer">
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 bg-indigo-50 rounded-lg flex items-center justify-center flex-shrink-0">
                  <BookOpen className="w-4 h-4 text-primary" />
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-gray-900">{a.title}</h3>
                  {a.category && <p className="text-xs text-gray-400 mt-1">{a.category}</p>}
                  <div className="flex flex-wrap gap-1 mt-2">
                    {a.tags?.map((tag: string) => (
                      <span key={tag} className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full">{tag}</span>
                    ))}
                  </div>
                  <p className="text-xs text-gray-400 mt-2">{a.views} views</p>
                </div>
              </div>
            </div>
          ))}
          {articles?.length === 0 && (
            <div className="col-span-full text-center py-12 text-gray-400">No articles found</div>
          )}
        </div>
      )}
    </div>
  );
}
