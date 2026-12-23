'use client';

import React, { useState, useEffect, Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { MessageSquare, HeartHandshake, ArrowLeftRight, Lock } from 'lucide-react';
import { useAuth } from '@/lib/auth-context';
import { useLanguage } from '@/lib/language-context';
import { ChatWindow } from '@/components/messaging/ChatWindow';
import { EmptyState } from '@/components/ui/EmptyState';
import { Badge } from '@/components/ui/Badge';
import { isSupabaseConfigured } from '@/lib/supabase/client';

function MessagesContent() {
  const searchParams = useSearchParams();
  const urlConnId = searchParams.get('connId');

  const { user, connections, messages, acceptConnectionRequest, declineConnectionRequest, switchDemoUser } = useAuth();
  const { t } = useLanguage();
  const [manualSelection, setManualSelection] = useState<{
    baseUrlConnId: string | null;
    connId: string | null;
    mobileView: 'list' | 'chat';
  } | null>(null);

  // Auto-login demo user ONLY when Supabase is unconfigured (offline preview)
  useEffect(() => {
    if (!user && !isSupabaseConfigured) {
      switchDemoUser('usr-donor-1');
    }
  }, [user, switchDemoUser]);

  if (!user && isSupabaseConfigured) {
    return (
      <div className="max-w-md mx-auto my-16 p-8 bg-white dark:bg-zinc-900 rounded-3xl border border-zinc-200 dark:border-zinc-800 text-center space-y-4">
        <Lock className="h-12 w-12 text-red-600 mx-auto" />
        <h2 className="text-xl font-black text-zinc-900 dark:text-white">Log In Required</h2>
        <p className="text-xs text-zinc-500">
          Sign in to view your donor/requester connections and coordinate safely in real-time chat.
        </p>
        <Link
          href="/login?redirect=/messages"
          className="px-6 py-2.5 bg-red-600 hover:bg-red-700 text-white font-bold text-xs rounded-xl inline-block"
        >
          Log In Now
        </Link>
      </div>
    );
  }

  const activeUserId = user?.id || 'usr-donor-1';
  const myConnections = connections.filter(c => c.requester_id === activeUserId || c.donor_id === activeUserId);
  const isManualValid = manualSelection !== null && manualSelection.baseUrlConnId === urlConnId;
  const selectedConnId = isManualValid ? manualSelection.connId : urlConnId;
  const mobileView = isManualValid ? manualSelection.mobileView : (urlConnId ? 'chat' : 'list');
  const activeConn = myConnections.find(c => c.id === (selectedConnId || urlConnId)) || myConnections[0];

  return (
    <div className="max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8 py-5 sm:py-8 space-y-5">
      
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div className="space-y-1">
          <h1 className="text-xl sm:text-3xl font-black text-zinc-900 dark:text-white flex items-center gap-2">
            <MessageSquare className="h-6 w-6 sm:h-7 sm:w-7 text-red-600 shrink-0" />
            <span>In-App Messages & Conversations</span>
          </h1>
          <p className="text-xs sm:text-sm text-zinc-500">
            Real-time direct communication between blood donors and emergency requesters.
          </p>
        </div>

        {/* Mobile View Switcher */}
        {myConnections.length > 0 && (
          <div className="lg:hidden flex items-center gap-2 bg-zinc-100 dark:bg-zinc-800 p-1 rounded-xl text-xs font-black">
            <button
              onClick={() =>
                setManualSelection({
                  baseUrlConnId: urlConnId,
                  connId: selectedConnId,
                  mobileView: 'list',
                })
              }
              className={`px-3 py-1.5 rounded-lg transition-all ${
                mobileView === 'list' 
                  ? 'bg-white dark:bg-zinc-900 text-red-600 shadow-xs' 
                  : 'text-zinc-500'
              }`}
            >
              Conversations ({myConnections.length})
            </button>
            <button
              onClick={() =>
                setManualSelection({
                  baseUrlConnId: urlConnId,
                  connId: selectedConnId,
                  mobileView: 'chat',
                })
              }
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

      {/* Offline Demo Role Switcher (hidden when live Supabase is connected) */}
      {!isSupabaseConfigured && (
        <div className="p-3 rounded-2xl bg-gradient-to-r from-red-50 to-rose-50 dark:from-red-950/30 dark:to-zinc-900 border border-red-200/80 dark:border-red-900/60 flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex items-center gap-2">
            <ArrowLeftRight className="h-4 w-4 text-red-600 shrink-0" />
            <span className="text-xs font-black text-zinc-900 dark:text-white">
              Presentation Live Demo Switcher:
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <button
              onClick={() => switchDemoUser('usr-donor-1')}
              className={`px-3 py-1 rounded-xl text-xs font-black transition-all cursor-pointer ${
                activeUserId === 'usr-donor-1'
                  ? 'bg-red-600 text-white shadow-xs'
                  : 'bg-white dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 border border-zinc-200 dark:border-zinc-700 hover:border-red-500'
              }`}
            >
              Ashutosh (O- Donor)
            </button>

            <button
              onClick={() => switchDemoUser('usr-donor-2')}
              className={`px-3 py-1 rounded-xl text-xs font-black transition-all cursor-pointer ${
                activeUserId === 'usr-donor-2'
                  ? 'bg-red-600 text-white shadow-xs'
                  : 'bg-white dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 border border-zinc-200 dark:border-zinc-700 hover:border-red-500'
              }`}
            >
              Priya (Requester)
            </button>

            <button
              onClick={() => switchDemoUser('usr-bb-01')}
              className={`px-3 py-1 rounded-xl text-xs font-black transition-all cursor-pointer ${
                activeUserId === 'usr-bb-01'
                  ? 'bg-red-600 text-white shadow-xs'
                  : 'bg-white dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 border border-zinc-200 dark:border-zinc-700 hover:border-red-500'
              }`}
            >
              Rotary Blood Centre
            </button>
          </div>
        </div>
      )}

      {myConnections.length === 0 ? (
        <EmptyState
          icon={MessageSquare}
          title={t('noConversations')}
          description="No open messages yet. Go to 'Find Donors' or 'Blood Requests' and tap 'Chat in RakhtDaan App' to start one!"
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-6 items-start">
          
          {/* Connection List Sidebar */}
          <div className={`lg:col-span-4 bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800 p-3 sm:p-4 space-y-3 ${
            mobileView === 'chat' ? 'hidden lg:block' : 'block'
          }`}>
            <h3 className="font-extrabold text-xs uppercase tracking-wider text-zinc-400">
              Active Conversations ({myConnections.length})
            </h3>

            <div className="space-y-2">
              {myConnections.map((c) => {
                const partner = c.requester_id === activeUserId ? c.donor : c.requester;
                const isSelected = activeConn?.id === c.id;
                const isPendingMe = c.donor_id === activeUserId && c.status === 'PENDING';
                const connMsgs = messages.filter(m => m.connection_id === c.id);
                const unreadCount = connMsgs.filter(m => m.sender_id !== activeUserId && !m.is_read).length;
                const lastMsg = connMsgs[connMsgs.length - 1];

                return (
                  <div
                    key={c.id}
                    onClick={() => {
                      setManualSelection({
                        baseUrlConnId: urlConnId,
                        connId: c.id,
                        mobileView: 'chat',
                      });
                    }}
                    className={`p-3 rounded-xl border cursor-pointer transition-all ${
                      isSelected 
                        ? 'border-red-600 bg-red-50/50 dark:bg-red-950/20 shadow-xs' 
                        : 'border-zinc-100 dark:border-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-800/40'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-extrabold text-xs text-zinc-900 dark:text-zinc-100 truncate">
                        {partner?.full_name || 'Community Member'}
                      </span>
                      <div className="flex items-center gap-1.5 shrink-0">
                        {unreadCount > 0 && (
                          <span className="px-1.5 py-0.5 rounded-full bg-red-600 text-white text-[10px] font-black">
                            {unreadCount}
                          </span>
                        )}
                        <Badge variant={c.status === 'ACCEPTED' ? 'success' : c.status === 'PENDING' ? 'warning' : 'default'} size="sm">
                          {c.status}
                        </Badge>
                      </div>
                    </div>

                    <p className="text-[11px] text-zinc-500 mt-1 truncate">
                      {lastMsg ? lastMsg.content : `${partner?.city || 'Jaipur'}, ${partner?.state || 'Rajasthan'}`}
                    </p>

                    {isPendingMe && (
                      <div className="mt-2 grid grid-cols-2 gap-1.5">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            acceptConnectionRequest(c.id);
                          }}
                          className="py-1 bg-emerald-600 text-white font-bold text-xs rounded-lg flex items-center justify-center gap-1 cursor-pointer"
                        >
                          <HeartHandshake className="h-3.5 w-3.5" /> Accept
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            declineConnectionRequest(c.id);
                          }}
                          className="py-1 bg-zinc-200 dark:bg-zinc-700 text-zinc-800 dark:text-zinc-200 font-bold text-xs rounded-lg cursor-pointer"
                        >
                          Decline
                        </button>
                      </div>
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
                onBack={() =>
                  setManualSelection({
                    baseUrlConnId: urlConnId,
                    connId: selectedConnId,
                    mobileView: 'list',
                  })
                }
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

export default function MessagesPage() {
  return (
    <Suspense fallback={
      <div className="max-w-7xl mx-auto py-12 text-center text-xs text-zinc-500">
        Loading conversations...
      </div>
    }>
      <MessagesContent />
    </Suspense>
  );
}
