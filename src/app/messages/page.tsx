'use client';

import React, { useState } from 'react';
import { MessageSquare, HeartHandshake } from 'lucide-react';
import { useAuth } from '@/lib/auth-context';
import { ChatWindow } from '@/components/messaging/ChatWindow';
import { EmptyState } from '@/components/ui/EmptyState';
import { Badge } from '@/components/ui/Badge';

export default function MessagesPage() {
  const { user, connections, acceptConnectionRequest } = useAuth();
  const [selectedConnId, setSelectedConnId] = useState<string | null>(null);

  if (!user) {
    return (
      <div className="max-w-md mx-auto my-16 p-8 bg-white dark:bg-zinc-900 rounded-3xl text-center">
        Please log in to view active connection chats.
      </div>
    );
  }

  const myConnections = connections.filter(c => c.requester_id === user.id || c.donor_id === user.id);
  const activeConn = myConnections.find(c => c.id === selectedConnId) || myConnections[0];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
      
      <div className="space-y-1">
        <h1 className="text-3xl font-black text-zinc-900 dark:text-white flex items-center gap-2.5">
          <MessageSquare className="h-8 w-8 text-red-600" />
          Safe Community Messaging
        </h1>
        <p className="text-sm text-zinc-500">
          Communicate with connected requesters and donors to arrange donation logistics safely.
        </p>
      </div>

      {myConnections.length === 0 ? (
        <EmptyState
          icon={MessageSquare}
          title="No Active Connections Yet"
          description="Send a connection request to a donor or respond to a blood request to unlock messaging."
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          
          {/* Connection List Sidebar */}
          <div className="lg:col-span-4 bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800 p-4 space-y-3">
            <h3 className="font-extrabold text-xs uppercase tracking-wider text-zinc-400">
              Active Connections ({myConnections.length})
            </h3>

            <div className="space-y-2">
              {myConnections.map((c) => {
                const partner = c.requester_id === user.id ? c.donor : c.requester;
                const isSelected = activeConn?.id === c.id;
                const isPendingMe = c.donor_id === user.id && c.status === 'PENDING';

                return (
                  <div
                    key={c.id}
                    onClick={() => setSelectedConnId(c.id)}
                    className={`p-3 rounded-xl border cursor-pointer transition-all ${
                      isSelected 
                        ? 'border-red-600 bg-red-50/50 dark:bg-red-950/20 shadow-xs' 
                        : 'border-zinc-100 dark:border-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-800/40'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-extrabold text-xs text-zinc-900 dark:text-zinc-100">
                        {partner?.full_name || 'Community Member'}
                      </span>
                      <Badge variant={c.status === 'ACCEPTED' ? 'success' : 'warning'} size="sm">
                        {c.status}
                      </Badge>
                    </div>

                    <p className="text-[11px] text-zinc-500 mt-1">
                      {partner?.city}, {partner?.state}
                    </p>

                    {isPendingMe && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          acceptConnectionRequest(c.id);
                        }}
                        className="mt-2 w-full py-1 bg-emerald-600 text-white font-bold text-xs rounded-lg flex items-center justify-center gap-1"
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
          <div className="lg:col-span-8">
            {activeConn ? (
              <ChatWindow connection={activeConn} />
            ) : (
              <div className="p-8 text-center text-xs text-zinc-500">Select a connection to start chatting.</div>
            )}
          </div>

        </div>
      )}

    </div>
  );
}
