import { BarChart2 } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api';

export default function AnalyticsPage() {
  const { data } = useQuery({
    queryKey: ['analytics'],
    queryFn: () => api.get('/api/v1/analytics/dashboard').then((r: any) => r.data),
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Analytics</h1>
        <p className="text-sm text-gray-500 mt-1">Performance overview</p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {[
          { label: 'Total Tickets', value: data?.tickets?.total },
          { label: 'Resolution Rate', value: `${data?.resolutionRate ?? 0}%` },
          { label: 'Customers', value: data?.customers },
        ].map((s) => (
          <div key={s.label} className="bg-white rounded-2xl border border-gray-100 p-6 flex items-center gap-4">
            <BarChart2 className="w-8 h-8 text-primary" />
            <div>
              <p className="text-2xl font-bold text-gray-900">{s.value ?? '–'}</p>
              <p className="text-sm text-gray-500">{s.label}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
