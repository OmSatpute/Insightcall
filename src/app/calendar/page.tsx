"use client";
import React, { useState, useMemo, useEffect } from 'react';
import Link from 'next/link';
import { Calendar as CalendarIcon, PlusCircle, FileText } from 'lucide-react';
import { StatusBadge } from '@/components/dashboard/StatusBadge';
import { useSession } from 'next-auth/react';
import { twMerge } from 'tailwind-merge';

function getDayClass({ date, view }: { date: Date; view: string }, calls: any[], selectedDate: string | null) {
  if (view !== 'month') return '';
  const dateStr = date.toISOString().slice(0, 10);
  const isToday = dateStr === new Date().toISOString().slice(0, 10);
  const isSelected = selectedDate === dateStr;
  const hasCall = calls.some((c) => {
    const callDate = c.scheduledFor ? new Date(c.scheduledFor) : new Date(c.createdAt);
    return callDate.toISOString().slice(0, 10) === dateStr;
  });
  return twMerge(
    'rounded-lg transition-colors flex flex-col items-center justify-center aspect-square font-medium',
    isToday && 'border-2 border-blue-500',
    isSelected && 'bg-blue-600 text-white',
    hasCall && !isSelected && 'bg-blue-100 dark:bg-blue-900/20 border-blue-400',
    !isSelected && 'hover:bg-muted/40',
  );
}

function getTileContent({ date, view }: { date: Date; view: string }, calls: any[]) {
  if (view === 'month') {
    const dateStr = date.toISOString().slice(0, 10);
    const hasCall = calls.some((c) => {
      const callDate = c.scheduledFor ? new Date(c.scheduledFor) : new Date(c.createdAt);
      return callDate.toISOString().slice(0, 10) === dateStr;
    });
    if (hasCall) {
      return <span className="block w-2 h-2 mt-1 mx-auto rounded-full bg-blue-500" />;
    }
  }
  return null;
}

export default function CalendarPage() {
  const { data: session } = useSession();
  const [calls, setCalls] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [showSchedule, setShowSchedule] = useState(false);
  const [members, setMembers] = useState<any[]>([]);
  const [teams, setTeams] = useState<any[]>([]);
  const [role, setRole] = useState<string | null>(null);
  // Schedule form state
  const [schedTitle, setSchedTitle] = useState("");
  const [schedDesc, setSchedDesc] = useState("");
  const [schedDate, setSchedDate] = useState("");
  const [schedAssignees, setSchedAssignees] = useState<string[]>([]);
  const [schedLoading, setSchedLoading] = useState(false);
  const [schedError, setSchedError] = useState("");
  const [schedSuccess, setSchedSuccess] = useState("");
  const [calendarDate, setCalendarDate] = useState<Date>(new Date());

  useEffect(() => {
    async function fetchCalls() {
      setLoading(true);
      setError("");
      try {
        const res = await fetch("/api/call");
        if (!res.ok) {
          const data = await res.json();
          setError(data.error || "Failed to load calls");
        } else {
          const data = await res.json();
          setCalls(data.calls);
        }
      } catch (err) {
        setError("Failed to load calls");
      } finally {
        setLoading(false);
      }
    }
    fetchCalls();
  }, []);

  useEffect(() => {
    async function fetchOrgData() {
      // Get members and role
      const res = await fetch('/api/organization/me');
      if (res.ok) {
        const data = await res.json();
        setRole(data.organization?.members?.find((m: any) => m.user.id === session?.user?.id)?.role || null);
        setMembers(data.organization?.members?.map((m: any) => m.user) || []);
      }
      // Get teams
      const tRes = await fetch('/api/organization/teams');
      if (tRes.ok) {
        const tData = await tRes.json();
        setTeams(tData.teams || []);
      }
    }
    if (session?.user?.id) fetchOrgData();
  }, [session?.user?.id]);

  const callsForSelected = selectedDate
    ? Array.from(new Map(
        calls
          .filter((c) => {
            const callDate = c.scheduledFor ? new Date(c.scheduledFor) : new Date(c.createdAt);
            return callDate.toISOString().slice(0, 10) === selectedDate;
          })
          .map(c => [c.id, c])
      ).values())
    : [];

  async function handleSchedule(e: React.FormEvent) {
    e.preventDefault();
    setSchedLoading(true);
    setSchedError("");
    setSchedSuccess("");
    try {
      // Parse schedDate (YYYY-MM-DDTHH:mm) into date and time
      let date = "";
      let time = "";
      if (schedDate) {
        const [d, t] = schedDate.split("T");
        date = d;
        time = t || "";
      }
      const res = await fetch('/api/call/schedule', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: schedTitle,
          description: schedDesc,
          date,
          time,
          assignees: schedAssignees,
        }),
      });
      if (!res.ok) {
        const data = await res.json();
        setSchedError(data.error || 'Failed to schedule call');
      } else {
        setSchedSuccess('Call scheduled!');
        setShowSchedule(false);
        setSchedTitle(""); setSchedDesc(""); setSchedDate(""); setSchedAssignees([]);
        // Refresh calls
        const res = await fetch("/api/call");
        if (res.ok) {
          const data = await res.json();
          setCalls(data.calls);
        }
      }
    } catch (err) {
      setSchedError('Failed to schedule call');
    } finally {
      setSchedLoading(false);
    }
  }

  function handleCalendarChange(value: any, _event: any) {
    let date: Date | null = null;
    if (Array.isArray(value)) date = value[0] || null;
    else date = value as Date;
    if (date) {
      setCalendarDate(date);
      // Use local date string (YYYY-MM-DD) instead of toISOString()
      const yyyy = date.getFullYear();
      const mm = String(date.getMonth() + 1).padStart(2, '0');
      const dd = String(date.getDate()).padStart(2, '0');
      setSelectedDate(`${yyyy}-${mm}-${dd}`);
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-blue-100 dark:from-gray-950 dark:via-gray-900 dark:to-blue-950 py-8 px-2 md:px-8">
      <div className="max-w-6xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-4xl font-extrabold flex items-center gap-3 text-blue-700 dark:text-blue-300 drop-shadow-sm">
            <CalendarIcon className="w-9 h-9" />
            Calendar
          </h1>
          {(role === 'ADMIN' || role === 'OWNER') && (
            <button
              className="flex items-center gap-2 px-5 py-3 bg-blue-600 text-white rounded-full shadow-lg hover:bg-blue-700 transition-colors font-bold text-lg"
              onClick={() => setShowSchedule(true)}
            >
              <PlusCircle className="w-6 h-6" /> Schedule Call
            </button>
          )}
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-10 items-start">
          {/* Custom Calendar */}
          <div className="bg-white dark:bg-gray-900 rounded-3xl shadow-2xl p-8 flex flex-col items-center w-full">
            <CustomCalendar
              value={calendarDate}
              onChange={handleCalendarChange}
              calls={calls}
              selectedDate={selectedDate}
            />
          </div>
          {/* Day Details */}
          <div className="bg-gradient-to-br from-blue-50 via-white to-blue-100 dark:from-blue-950 dark:via-gray-900 dark:to-blue-900 rounded-3xl shadow-2xl p-8 w-full min-h-[400px] flex flex-col">
            <div className="font-bold text-2xl mb-4 flex items-center gap-2 text-blue-700 dark:text-blue-300">
              <FileText className="w-6 h-6" /> Calls on {selectedDate || '...'}</div>
            {callsForSelected.length === 0 ? (
              <div className="text-muted-foreground text-lg mt-8">No calls scheduled for this day.</div>
            ) : (
              <ul className="space-y-6">
                {callsForSelected.map((call) => (
                  <li key={call.id} className="flex flex-col md:flex-row md:items-center md:justify-between gap-3 bg-white dark:bg-gray-800 rounded-xl shadow p-4 border border-blue-100 dark:border-blue-900">
                    <div>
                      <div className="font-semibold text-lg flex items-center gap-2">
                        <FileText className="w-5 h-5 text-blue-500" />
                        <Link href={`/calls/${call.id}`} className="hover:underline">
                          {call.title || "Untitled Call"}
                        </Link>
                      </div>
                      <div className="text-xs text-muted-foreground">
                        {new Date(call.scheduledFor || call.createdAt).toLocaleTimeString()}
                      </div>
                      <div className="text-xs">Status: <StatusBadge status={call.status} /></div>
                    </div>
                    <Link href={`/calls/${call.id}`} className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-semibold text-center min-w-[100px]">View</Link>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
        {/* Schedule Call Modal */}
        {showSchedule && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
            <form onSubmit={handleSchedule} className="bg-white dark:bg-gray-900 rounded-2xl border border-border shadow-lg p-8 w-full max-w-lg flex flex-col gap-4">
              <div className="text-lg font-bold mb-2">Schedule a Call</div>
              <input
                className="px-3 py-2 rounded border border-border bg-background"
                placeholder="Call title"
                value={schedTitle}
                onChange={e => setSchedTitle(e.target.value)}
                required
              />
              <textarea
                className="px-3 py-2 rounded border border-border bg-background min-h-[80px] max-h-[200px] overflow-y-auto"
                placeholder="Description (optional)"
                value={schedDesc}
                onChange={e => setSchedDesc(e.target.value)}
              />
              {/* Simplified date/time picker */}
              <input
                type="datetime-local"
                className="px-3 py-2 rounded border border-border bg-background"
                value={schedDate}
                onChange={e => setSchedDate(e.target.value)}
                required
              />
              <div>
                <div className="font-semibold mb-1">Assign to Members</div>
                <div className="flex flex-wrap gap-2 mb-2">
                  {members.map((m) => (
                    <label key={m.id} className="flex items-center gap-1 text-sm">
                      <input
                        type="checkbox"
                        value={m.id}
                        checked={schedAssignees.includes(m.id)}
                        onChange={e => {
                          if (e.target.checked) setSchedAssignees([...schedAssignees, m.id]);
                          else setSchedAssignees(schedAssignees.filter((id) => id !== m.id));
                        }}
                      />
                      {m.name || m.email}
                    </label>
                  ))}
                </div>
                <div className="font-semibold mb-1 mt-2">Or Assign to Teams</div>
                <div className="flex flex-wrap gap-2">
                  {teams.map((t) => (
                    <label key={t.id} className="flex items-center gap-1 text-sm">
                      <input
                        type="checkbox"
                        value={t.id}
                        checked={schedAssignees.includes(t.id)}
                        onChange={e => {
                          if (e.target.checked) setSchedAssignees([...schedAssignees, t.id]);
                          else setSchedAssignees(schedAssignees.filter((id) => id !== t.id));
                        }}
                      />
                      {t.name}
                    </label>
                  ))}
                </div>
              </div>
              {schedError && <div className="text-red-600 text-sm">{schedError}</div>}
              {schedSuccess && <div className="text-green-600 text-sm">{schedSuccess}</div>}
              <div className="flex gap-2 justify-end">
                <button
                  type="button"
                  className="px-4 py-2 bg-muted text-foreground rounded-lg border border-border"
                  onClick={() => setShowSchedule(false)}
                  disabled={schedLoading}
                >Cancel</button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg font-semibold disabled:opacity-60"
                  disabled={schedLoading}
                >{schedLoading ? 'Scheduling...' : 'Schedule Call'}</button>
              </div>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}

// CustomCalendar component (replace the old calendar UI)
type CustomCalendarProps = {
  value: Date;
  onChange: (...args: any[]) => void;
  calls: any[];
  selectedDate: string | null;
};
function CustomCalendar({ value, onChange, calls, selectedDate }: CustomCalendarProps) {
  // Calendar logic
  const [currentMonth, setCurrentMonth] = useState(new Date(value));

  // Get first day of month
  const firstDayOfMonth = useMemo(() => {
    const d = new Date(currentMonth);
    d.setDate(1);
    return d;
  }, [currentMonth]);

  // Get last day of month
  const lastDayOfMonth = useMemo(() => {
    const d = new Date(currentMonth);
    d.setMonth(d.getMonth() + 1);
    d.setDate(0);
    return d;
  }, [currentMonth]);

  // Days in month
  const daysInMonth = lastDayOfMonth.getDate();

  // Weekday of first day (0=Sun)
  const startWeekday = firstDayOfMonth.getDay();

  // Today
  const today = new Date();
  const isToday = (date: Date) =>
    date.getDate() === today.getDate() &&
    date.getMonth() === today.getMonth() &&
    date.getFullYear() === today.getFullYear();

  // Selected
  const isSelected = (date: Date) => {
    if (!selectedDate) return false;
    const yyyy = date.getFullYear();
    const mm = String(date.getMonth() + 1).padStart(2, '0');
    const dd = String(date.getDate()).padStart(2, '0');
    const localDateStr = `${yyyy}-${mm}-${dd}`;
    return selectedDate === localDateStr;
  };

  // Calls on a given day
  const hasCalls = (date: Date) => {
    return calls.some((call) => {
      const callDate = call.scheduledFor ? new Date(call.scheduledFor) : new Date(call.createdAt);
      return (
        callDate.getDate() === date.getDate() &&
        callDate.getMonth() === date.getMonth() &&
        callDate.getFullYear() === date.getFullYear()
      );
    });
  };

  // Calendar grid: 6 rows of 7 days
  const calendarDays: (Date | null)[] = [];
  for (let i = 0; i < startWeekday; i++) calendarDays.push(null);
  for (let d = 1; d <= daysInMonth; d++) {
    calendarDays.push(new Date(currentMonth.getFullYear(), currentMonth.getMonth(), d));
  }
  while (calendarDays.length % 7 !== 0) calendarDays.push(null);

  // Month/year navigation
  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  return (
    <div className="w-full flex flex-col gap-4">
      <div className="flex items-center justify-between mb-2">
        <button
          className="p-2 rounded-full hover:bg-blue-100 dark:hover:bg-blue-900"
          onClick={() => setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1, 1))}
          aria-label="Previous month"
        >
          &lt;
        </button>
        <div className="font-bold text-lg text-blue-700 dark:text-blue-200">
          {monthNames[currentMonth.getMonth()]} {currentMonth.getFullYear()}
        </div>
        <button
          className="p-2 rounded-full hover:bg-blue-100 dark:hover:bg-blue-900"
          onClick={() => setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 1))}
          aria-label="Next month"
        >
          &gt;
        </button>
      </div>
      <div className="grid grid-cols-7 gap-1 text-center text-xs font-semibold text-blue-600 dark:text-blue-300 mb-1">
        <div>Sun</div><div>Mon</div><div>Tue</div><div>Wed</div><div>Thu</div><div>Fri</div><div>Sat</div>
      </div>
      <div className="grid grid-cols-7 gap-2">
        {calendarDays.map((date, idx) => (
          <div key={idx} className="aspect-square">
            {date ? (
              <button
                className={[
                  'w-full h-full flex flex-col items-center justify-center rounded-xl transition-all relative',
                  isSelected(date)
                    ? 'bg-blue-700 text-white font-extrabold shadow-xl ring-4 ring-blue-400 dark:ring-blue-700 z-10'
                    : isToday(date)
                      ? 'bg-white dark:bg-gray-800 text-blue-700 dark:text-blue-200 font-bold ring-2 ring-blue-500 dark:ring-blue-400 z-10 shadow-md'
                      : 'bg-white dark:bg-gray-800 text-blue-900 dark:text-blue-100 hover:bg-blue-100 dark:hover:bg-blue-900',
                  hasCalls(date) ? 'relative' : '',
                ].join(' ')}
                onClick={() => onChange(date)}
                aria-label={`Select ${date.toDateString()}`}
              >
                <span>{date.getDate()}</span>
                {hasCalls(date) && (
                  <span className="absolute bottom-1 right-1 w-2 h-2 rounded-full bg-blue-500"></span>
                )}
              </button>
            ) : (
              <div></div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
} 