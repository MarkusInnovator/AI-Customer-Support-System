import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useTickets, useCreateTicket } from '@/hooks/useTickets';
import { Plus, Ticket, ChevronRight } from 'lucide-react';
import { format } from 'date-fns';
import { clsx } from 'clsx';

const STATUS_COLORS: Record<string, string> = {
  OPEN: 'bg-amber-100 text-amber-700',
  IN_PROGRESS: 'bg-blue-100 text-blue-700',
  PENDING: 'bg-purple-100 text-purple-700',
  RESOLVED: 'bg-emerald-100 text-emerald-700',
  CLOSED: 'bg-gray-100 text-gray-600',
};

const PRIORITY_COLORS: Record<string, string> = {
  LOW: 'bg-gray-100 text-gray-600',
  MEDIUM: 'bg-blue-100 text-blue-700',
  HIGH: 'bg-orange-100 text-orange-700',
  CRITICAL: 'bg-red-100 text-red-700',
};

export default function TicketsPage() {
  const { data: tickets, isLoading } = useTickets();
  const createTicket = useCreateTicket();
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ subject: '', description: '' });

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    createTicket.mutate(form, { onSuccess: () => { setShowForm(false); setForm({ subject: '', description: '' }); } });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Tickets</h1>
          <p className="text-sm text-gray-500 mt-1">{tickets?.length ?? 0} total tickets</p>
        </div>
        <button
          onClick={() => setShowForm(true)}
          className="flex items-center gap-2 px-4 py-2 bg-primary text-white rounded-lg text-sm font-semibold hover:bg-primary-hover transition-colors"
        >
          <Plus className="w-4 h-4" /> New Ticket
        </button>
      </div>

      {/* Create Ticket Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <form onSubmit={handleCreate} className="bg-white rounded-2xl p-6 w-full max-w-md shadow-xl space-y-4">
            <h2 className="font-bold text-gray-900 text-lg">New Ticket</h2>
            <input
              required
              value={form.subject}
              onChange={(e) => setForm(f => ({ ...f, subject: e.target.value }))}
              placeholder="Subject"
              className="w-full px-4 py-2.5 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/30"
            />
            <textarea
              required
              value={form.description}
              onChange={(e) => setForm(f => ({ ...f, description: e.target.value }))}
              placeholder="Describe your issue…"
              rows={4}
              className="w-full px-4 py-2.5 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/30 resize-none"
            />
            <div className="flex gap-3 justify-end">
              <button type="button" onClick={() => setShowForm(false)} className="px-4 py-2 text-sm text-gray-600 hover:bg-gray-100 rounded-lg">Cancel</button>
              <button type="submit" disabled={createTicket.isPending} className="px-4 py-2 bg-primary text-white rounded-lg text-sm font-semibold disabled:opacity-60">
                {createTicket.isPending ? 'Creating…' : 'Create'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Tickets List */}
      <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
        {isLoading ? (
          <div className="p-12 text-center text-gray-400">Loading tickets…</div>
        ) : tickets?.length === 0 ? (
          <div className="p-12 text-center">
            <Ticket className="w-10 h-10 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-500">No tickets yet</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-50">
            {tickets?.map((t: any) => (
              <Link key={t.id} to={`/tickets/${t.id}`} className="flex items-center gap-4 px-6 py-4 hover:bg-gray-50 transition-colors">
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-900 truncate">{t.subject}</p>
                  <p className="text-xs text-gray-400 mt-0.5">{format(new Date(t.createdAt), 'MMM d, yyyy')}</p>
                </div>
                <span className={clsx('text-xs px-2.5 py-1 rounded-full font-medium', STATUS_COLORS[t.status])}>{t.status.replace('_', ' ')}</span>
                <span className={clsx('text-xs px-2.5 py-1 rounded-full font-medium', PRIORITY_COLORS[t.priority])}>{t.priority}</span>
                <ChevronRight className="w-4 h-4 text-gray-300 flex-shrink-0" />
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
