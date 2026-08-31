'use client';

import React from 'react';
import Link from 'next/link';
import { Bell, CheckCheck, HeartHandshake, X } from 'lucide-react';
import { useAuth } from '@/lib/auth-context';
import { formatRelativeTime } from '@/lib/utils';

export function NotificationCenter({ onClose }: { onClose: () => void }) {
  const { user, notifications, markNotificationRead, markAllNotificationsRead } = useAuth();

  const myNotifs = notifications.filter(n => n.user_id === user?.id);

  return (
    <div className="w-[calc(100vw-1.5rem)] max-w-sm sm:w-96 bg-white dark:bg-zinc-900 rounded-2xl shadow-2xl border border-zinc-200 dark:border-zinc-800 overflow-hidden z-50 animate-in fade-in zoom-in-95 duration-150">
      
      {/* Header */}
      <div className="p-3.5 bg-zinc-50 dark:bg-zinc-800/80 border-b border-zinc-200 dark:border-zinc-800 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Bell className="h-4 w-4 text-red-600 dark:text-red-400" />
          <h4 className="text-xs font-extrabold text-zinc-900 dark:text-zinc-100">
            Community Notifications
          </h4>
        </div>

        <div className="flex items-center gap-1">
          {myNotifs.some(n => !n.is_read) && (
            <button
              onClick={markAllNotificationsRead}
              className="text-[11px] font-bold text-red-600 hover:text-red-700 dark:text-red-400 flex items-center gap-1 px-2 py-1 rounded-lg hover:bg-red-50 dark:hover:bg-red-950/40 transition-colors"
            >
              <CheckCheck className="h-3.5 w-3.5" />
              Mark all read
            </button>
          )}
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Notifications List */}
      <div className="max-h-80 overflow-y-auto divide-y divide-zinc-100 dark:divide-zinc-800">
        {myNotifs.length === 0 ? (
          <div className="p-8 text-center text-xs text-zinc-500">
            <Bell className="h-8 w-8 mx-auto text-zinc-300 dark:text-zinc-600 mb-2" />
            No new notifications
          </div>
        ) : (
          myNotifs.map((notif) => (
            <div
              key={notif.id}
              onClick={() => markNotificationRead(notif.id)}
              className={`p-3 text-xs transition-colors flex items-start gap-2.5 ${
                !notif.is_read 
                  ? 'bg-red-50/50 dark:bg-red-950/20 font-semibold' 
                  : 'hover:bg-zinc-50 dark:hover:bg-zinc-800/40'
              }`}
            >
              <div className="p-2 rounded-xl bg-red-100 dark:bg-red-950 text-red-600 dark:text-red-400 shrink-0 mt-0.5">
                <HeartHandshake className="h-4 w-4" />
              </div>

              <div className="flex-1 min-w-0">
                <Link 
                  href={notif.link || '#'} 
                  onClick={onClose}
                  className="block font-bold text-zinc-900 dark:text-zinc-100 hover:text-red-600 truncate"
                >
                  {notif.title}
                </Link>
                <p className="text-zinc-600 dark:text-zinc-300 text-[11px] leading-relaxed mt-0.5 line-clamp-2">
                  {notif.message}
                </p>
                <span className="text-[10px] text-zinc-400 block mt-1">
                  {formatRelativeTime(notif.created_at)}
                </span>
              </div>
            </div>
          ))
        )}
      </div>

    </div>
  );
}
