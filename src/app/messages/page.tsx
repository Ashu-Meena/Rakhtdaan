'use client';

import React, { useState } from 'react';
import { MessageSquare, HeartHandshake } from 'lucide-react';
import { useAuth } from '@/lib/auth-context';
import { useLanguage } from '@/lib/language-context';
import { ChatWindow } from '@/components/messaging/ChatWindow';
import { EmptyState } from '@/components/ui/EmptyState';
import { Badge } from '@/components/ui/Badge';

export default function MessagesPage() {
  const { user, connections, acceptConnectionRequest } = useAuth();
  const { t } = useLanguage();
  const [selectedConnId, setSelectedConnId] = useState<string | null>(null);
  const [mobileView, setMobileView] = useState<'list' | 'chat'>('list');

  if (!user) {
    return (
      <div className="max-w-md mx-auto my-16 p-8 bg-white dark:bg-zinc-900 rounded-3xl text-center font-bold text-xs text-zinc-500">
        {t('noConversationsSub')}
      </div>
    );
  }

  const myConnections = connections.filter(c => c.requester_id === user.id || c.donor_id === user.id);
  const activeConn = myConnections.find(c => c.id === selectedConnId) || myConnections[0];

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-6 sm:py-10 space-y-6">
      
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
        <div className="space-y-1">
          <h1 className="text-2xl sm:text-3xl font-black text-zinc-900 dark:text-white flex items-center gap-2.5">
            <MessageSquare className="h-6 w-6 sm:h-8 sm:w-8 text-red-600 shrink-0" />
            {t('messagesTitle')}
          </h1>
          <p className="text-xs sm:text-sm text-zinc-500">
            {t('noConversationsSub')}
          </p>
        </div>

        {/* Mobile View Switcher */}
        {myConnections.length > 0 && (
          <div className="lg:hidden flex items-center gap-2 bg-zinc-100 dark:bg-zinc-800 p-1 rounded-xl text-xs font-black">
            <button
              onClick={() => setMobileView('list')}
              className={`px-3 py-1.5 rounded-lg transition-all ${
                mobileView === 'list' 
                  ? 'bg-white dark:bg-zinc-900 text-red-600 shadow-xs' 
                  : 'text-zinc-500'
              }`}
            >
              Conversations ({myConnections.length})
            </button>
            <button
              onClick={() => setMobileView('chat')}
              className={`px-3 py-1.5 rounded-lg transition-all ${
                mobileView === 'chat' 
                  ? 'bg-white dark:bg-zinc-900 text-red-600 shadow-xs' 
                  : 'text-zinc-500'
              }`}
            >
              Chat Window
            </button>
          </div>
        )}
      </div>

      {myConnections.length === 0 ? (
        <EmptyState
          icon={MessageSquare}
          title={t('noConversations')}
          description={t('noConversationsSub')}
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-6 items-start">
          
          {/* Connection List Sidebar */}
          <div className={`lg:col-span-4 bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800 p-3 sm:p-4 space-y-3 ${
            mobileView === 'chat' ? 'hidden lg:block' : 'block'
          }`}>
            <h3 className="font-extrabold text-xs uppercase tracking-wider text-zinc-400">
              {t('messagesNav')} ({myConnections.length})
            </h3>

            <div className="space-y-2">
              {myConnections.map((c) => {
                const partner = c.requester_id === user.id ? c.donor : c.requester;
                const isSelected = activeConn?.id === c.id;
                const isPendingMe = c.donor_id === user.id && c.status === 'PENDING';

                return (
                  <div
                    key={c.id}
                    onClick={() => {
                      setSelectedConnId(c.id);
                      setMobileView('chat');
                    }}
                    className={`p-3 rounded-xl border cursor-pointer transition-all ${
                      isSelected 
                        ? 'border-red-600 bg-red-50/50 dark:bg-red-950/20 shadow-xs' 
                        : 'border-zinc-100 dark:border-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-800/40'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-extrabold text-xs text-zinc-900 dark:text-zinc-100 truncate">
                        {partner?.full_name || 'Community Member'}
                      </span>
                      <Badge variant={c.status === 'ACCEPTED' ? 'success' : 'warning'} size="sm">
                        {c.status}
                      </Badge>
                    </div>

                    <p className="text-[11px] text-zinc-500 mt-1 truncate">
                      {partner?.city}, {partner?.state}
                    </p>

                    {isPendingMe && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          acceptConnectionRequest(c.id);
                        }}
                        className="mt-2 w-full py-1 bg-emerald-600 text-white font-bold text-xs rounded-lg flex items-center justify-center gap-1 cursor-pointer"
                      >
                        <HeartHandshake className="h-3.5 w-3.5" /> Accept Connection
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Active Chat Window */}
          <div className={`lg:col-span-8 ${mobileView === 'list' ? 'hidden lg:block' : 'block'}`}>
            {activeConn ? (
              <ChatWindow 
                connection={activeConn} 
                onBack={() => setMobileView('list')}
              />
            ) : (
              <div className="p-8 text-center text-xs text-zinc-500">{t('noConversationsSub')}</div>
            )}
          </div>

        </div>
      )}

    </div>
  );
}
