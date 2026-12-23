'use client';

import React, { useState, useEffect, useRef } from 'react';
import { Send, ShieldAlert, CheckCircle2, ArrowLeft, PhoneCall, Ban, Clock, HeartHandshake } from 'lucide-react';
import { Connection } from '@/types/database';
import { useAuth } from '@/lib/auth-context';
import { formatDateTime } from '@/lib/utils';
import { Modal } from '@/components/ui/Modal';

export function ChatWindow({ 
  connection, 
  onBack 
}: { 
  connection: Connection; 
  onBack?: () => void;
}) {
  const {
    user,
    messages,
    sendMessage,
    markMessagesRead,
    acceptConnectionRequest,
    declineConnectionRequest,
    blockUser,
    submitReport
  } = useAuth();
  const [inputText, setInputText] = useState('');
  const [reportModalOpen, setReportModalOpen] = useState(false);
  const [reportCategory, setReportCategory] = useState('Spam / Harassment');
  const [reportText, setReportText] = useState('');
  const [reported, setReported] = useState(false);

  const partner = connection.requester_id === user?.id 
    ? connection.donor 
    : connection.requester;

  const partnerDonorProfile = connection.donor_profile;
  const connMessages = messages.filter(m => m.connection_id === connection.id);
  const messageListRef = useRef<HTMLDivElement | null>(null);

  const isAccepted = connection.status === 'ACCEPTED';
  const isPending = connection.status === 'PENDING';
  const isPendingForMe = isPending && connection.donor_id === user?.id;
  const partnerCleanPhone = isAccepted && partner?.phone ? partner.phone.replace(/[^0-9+]/g, '') : '';

  useEffect(() => {
    const el = messageListRef.current;
    if (el) {
      el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' });
    }
  }, [connMessages.length, connection.id]);

  // Mark incoming messages read when viewing this conversation
  useEffect(() => {
    if (user && connMessages.some(m => m.sender_id !== user.id && !m.is_read)) {
      markMessagesRead(connection.id);
    }
  }, [connection.id, connMessages, markMessagesRead, user]);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() || !isAccepted) return;
    sendMessage(connection.id, inputText);
    setInputText('');
  };

  const handleReport = (e: React.FormEvent) => {
    e.preventDefault();
    if (!partner) return;
    submitReport('USER', partner.id, reportCategory, reportText);
    setReported(true);
    setTimeout(() => {
      setReportModalOpen(false);
      setReported(false);
      setReportText('');
    }, 1500);
  };

  const handleBlock = () => {
    if (!partner) return;
    blockUser(partner.id, 'Blocked from chat');
    setReportModalOpen(false);
  };

  return (
    <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800 flex flex-col h-[calc(100dvh-16rem)] min-h-[380px] max-h-[560px] sm:h-[520px] overflow-hidden shadow-sm">
      
      {/* Header */}
      <div className="p-3 sm:p-4 bg-zinc-50 dark:bg-zinc-800/80 border-b border-zinc-200 dark:border-zinc-800 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 sm:gap-3 min-w-0">
          {onBack && (
            <button
              onClick={onBack}
              className="lg:hidden p-1.5 -ml-1 rounded-xl text-zinc-600 dark:text-zinc-300 hover:bg-zinc-200 dark:hover:bg-zinc-700 transition-colors shrink-0 cursor-pointer"
              title="Back to conversations"
              aria-label="Back to conversations"
            >
              <ArrowLeft className="h-5 w-5" />
            </button>
          )}

          <div className="h-9 w-9 sm:h-10 sm:w-10 rounded-xl bg-red-100 dark:bg-red-950 text-red-600 font-extrabold flex items-center justify-center shrink-0 overflow-hidden">
            {partner?.avatar_url ? (
              <img src={partner.avatar_url} alt={partner.full_name} className="h-full w-full object-cover" />
            ) : (
              partner?.full_name[0] || 'U'
            )}
          </div>
          <div className="min-w-0">
            <h4 className="text-xs sm:text-sm font-extrabold text-zinc-900 dark:text-zinc-100 flex items-center gap-1.5 truncate">
              <span className="truncate">{partner?.full_name || 'Community Member'}</span>
              {partnerDonorProfile?.blood_group && (
                <span className="px-1.5 py-0.5 rounded bg-red-600 text-white text-[9px] sm:text-[10px] font-black shrink-0">
                  {partnerDonorProfile.blood_group}
                </span>
              )}
            </h4>
            <p className="text-[10px] sm:text-xs text-zinc-500 truncate">
              {partner?.city || 'Jaipur'}, {partner?.state || 'Rajasthan'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          {partnerCleanPhone && (
            <a
              href={`tel:${partnerCleanPhone}`}
              className="px-2.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black flex items-center gap-1 transition-colors"
              title="Call connected member"
            >
              <PhoneCall className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Call</span>
            </a>
          )}
          <button
            onClick={() => setReportModalOpen(true)}
            className="p-1.5 sm:p-2 rounded-xl text-zinc-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/50 text-xs font-semibold flex items-center gap-1 transition-colors cursor-pointer"
            title="Report or Block User"
          >
            <ShieldAlert className="h-4 w-4" />
            <span className="hidden sm:inline">Safety</span>
          </button>
        </div>
      </div>

      {/* Safety Notice Strip */}
      <div className="px-3 sm:px-4 py-1.5 bg-amber-50 dark:bg-amber-950/40 border-b border-amber-200 dark:border-amber-900 text-[10px] sm:text-[11px] text-amber-800 dark:text-amber-300">
        Safety First: Blood donation is 100% voluntary & free. Never transfer money.
      </div>

      {/* Pending / Blocked Banner */}
      {isPending && (
        <div className="p-3 bg-blue-50 dark:bg-blue-950/40 border-b border-blue-200 dark:border-blue-900 text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-blue-900 dark:text-blue-200 font-bold">
            <Clock className="h-4 w-4 shrink-0" />
            <span>
              {isPendingForMe
                ? `${partner?.full_name || 'A requester'} wants to connect with you for blood donation.`
                : 'Connection request sent. Chat & phone details unlock once accepted.'}
            </span>
          </div>
          {isPendingForMe && (
            <div className="flex items-center gap-2 shrink-0">
              <button
                onClick={() => acceptConnectionRequest(connection.id)}
                className="px-3 py-1.5 rounded-xl bg-emerald-600 text-white font-black flex items-center gap-1 cursor-pointer"
              >
                <HeartHandshake className="h-3.5 w-3.5" /> Accept
              </button>
              <button
                onClick={() => declineConnectionRequest(connection.id)}
                className="px-3 py-1.5 rounded-xl bg-zinc-200 dark:bg-zinc-700 text-zinc-800 dark:text-zinc-200 font-bold cursor-pointer"
              >
                Decline
              </button>
            </div>
          )}
        </div>
      )}

      {/* Message Thread */}
      <div
        ref={messageListRef}
        className="flex-1 p-3 sm:p-4 overflow-y-auto space-y-2.5 sm:space-y-3 overscroll-contain"
      >
        {connMessages.length === 0 ? (
          <div className="text-center py-12 text-xs text-zinc-400">
            {isAccepted
              ? 'Connection established. Say hello to coordinate safe hospital donation!'
              : `Connection status: ${connection.status}.`}
          </div>
        ) : (
          connMessages.map((msg) => {
            const isMe = msg.sender_id === user?.id;
            return (
              <div
                key={msg.id}
                className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}
              >
                <div className={`max-w-[85%] sm:max-w-[75%] px-3.5 py-2.5 rounded-2xl text-xs leading-relaxed break-words ${
                  isMe
                    ? 'bg-red-600 text-white rounded-br-none shadow-xs'
                    : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-800 dark:text-zinc-200 rounded-bl-none'
                }`}>
                  {msg.content}
                </div>
                <span className="text-[9px] sm:text-[10px] text-zinc-400 mt-0.5 px-1">
                  {formatDateTime(msg.created_at)}
                </span>
              </div>
            );
          })
        )}
      </div>

      {/* Input Box */}
      {isAccepted ? (
        <form onSubmit={handleSend} className="p-2.5 sm:p-3 border-t border-zinc-200 dark:border-zinc-800 flex items-center gap-2 bg-white dark:bg-zinc-900">
          <input
            type="text"
            placeholder="Type message..."
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            className="flex-1 px-3.5 py-2.5 text-xs sm:text-sm font-medium rounded-xl bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-red-500"
          />
          <button
            type="submit"
            disabled={!inputText.trim()}
            className="p-2.5 sm:p-3 rounded-xl bg-red-600 hover:bg-red-700 disabled:opacity-50 text-white transition-colors shadow-xs cursor-pointer active:scale-95 shrink-0"
          >
            <Send className="h-4 w-4" />
          </button>
        </form>
      ) : (
        <div className="p-3 border-t border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-800/50 text-center text-xs font-bold text-zinc-500">
          {connection.status === 'PENDING'
            ? 'Messaging unlocks once this connection is accepted.'
            : `Messaging is unavailable (${connection.status}).`}
        </div>
      )}

      {/* Safety Report & Block Modal */}
      <Modal
        isOpen={reportModalOpen}
        onClose={() => setReportModalOpen(false)}
        title="Safety Actions: Report or Block User"
        description="Help us keep the community safe."
      >
        <form onSubmit={handleReport} className="space-y-3 text-xs">
          <div>
            <label className="block font-bold text-zinc-700 dark:text-zinc-300 mb-1">Category</label>
            <select
              value={reportCategory}
              onChange={(e) => setReportCategory(e.target.value)}
              className="w-full p-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700"
            >
              <option value="Spam / Harassment">Spam / Harassment</option>
              <option value="Fake Donor / Request">Fake Donor / Request</option>
              <option value="Demanding Money">Demanding Payment / Money</option>
              <option value="Inappropriate Behavior">Inappropriate Behavior</option>
            </select>
          </div>

          <div>
            <label className="block font-bold text-zinc-700 dark:text-zinc-300 mb-1">Description</label>
            <textarea
              required
              rows={3}
              placeholder="Provide details about the issue..."
              value={reportText}
              onChange={(e) => setReportText(e.target.value)}
              className="w-full p-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700"
            />
          </div>

          {reported ? (
            <div className="p-2.5 bg-emerald-50 text-emerald-700 rounded-xl font-bold flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4" /> Report submitted to moderators!
            </div>
          ) : (
            <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
              <button
                type="button"
                onClick={handleBlock}
                className="px-3 py-2 rounded-xl bg-zinc-100 dark:bg-zinc-800 text-red-600 font-bold flex items-center gap-1 cursor-pointer"
              >
                <Ban className="h-3.5 w-3.5" /> Block User
              </button>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setReportModalOpen(false)}
                  className="px-3 py-1.5 rounded-xl text-zinc-600"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-red-600 text-white font-bold cursor-pointer"
                >
                  Submit Report
                </button>
              </div>
            </div>
          )}
        </form>
      </Modal>

    </div>
  );
}
