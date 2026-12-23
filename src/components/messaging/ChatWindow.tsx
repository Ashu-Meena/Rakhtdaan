'use client';

import React, { useState, useEffect, useRef } from 'react';
import { Send, ShieldAlert, CheckCircle2, ArrowLeft } from 'lucide-react';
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
  const { user, messages, sendMessage, submitReport } = useAuth();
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

  useEffect(() => {
    const el = messageListRef.current;
    if (el) {
      el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' });
    }
  }, [connMessages.length, connection.id]);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim()) return;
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
    }, 1500);
  };

  return (
    <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800 flex flex-col h-[480px] sm:h-[520px] overflow-hidden shadow-sm">
      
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

          <div className="h-9 w-9 sm:h-10 sm:w-10 rounded-xl bg-red-100 dark:bg-red-950 text-red-600 font-extrabold flex items-center justify-center shrink-0">
            {partner?.full_name[0] || 'U'}
          </div>
          <div className="min-w-0">
            <h4 className="text-xs sm:text-sm font-extrabold text-zinc-900 dark:text-zinc-100 flex items-center gap-1.5 truncate">
              <span className="truncate">{partner?.full_name}</span>
              {partnerDonorProfile?.blood_group && (
                <span className="px-1.5 py-0.5 rounded bg-red-600 text-white text-[9px] sm:text-[10px] font-black shrink-0">
                  {partnerDonorProfile.blood_group}
                </span>
              )}
            </h4>
            <p className="text-[10px] sm:text-xs text-zinc-500 truncate">
              {partner?.city}, {partner?.state}
            </p>
          </div>
        </div>

        <button
          onClick={() => setReportModalOpen(true)}
          className="p-1.5 sm:p-2 rounded-xl text-zinc-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/50 text-xs font-semibold flex items-center gap-1 transition-colors shrink-0 cursor-pointer"
          title="Report User"
        >
          <ShieldAlert className="h-4 w-4" />
          <span className="hidden sm:inline">Report</span>
        </button>
      </div>

      {/* Safety Notice Strip */}
      <div className="px-3 sm:px-4 py-1.5 bg-amber-50 dark:bg-amber-950/40 border-b border-amber-200 dark:border-amber-900 text-[10px] sm:text-[11px] text-amber-800 dark:text-amber-300">
        Safety First: Blood donation is 100% voluntary & free. Never transfer money.
      </div>

      {/* Message Thread */}
      <div
        ref={messageListRef}
        className="flex-1 p-3 sm:p-4 overflow-y-auto space-y-2.5 sm:space-y-3 overscroll-contain"
      >
        {connMessages.length === 0 ? (
          <div className="text-center py-12 text-xs text-zinc-400">
            Connection established. Say hello to arrange donation logistics!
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

      {/* Report Modal */}
      <Modal
        isOpen={reportModalOpen}
        onClose={() => setReportModalOpen(false)}
        title="Report Abusive or Fake Activity"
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
            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setReportModalOpen(false)}
                className="px-3 py-1.5 rounded-xl text-zinc-600"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-red-600 text-white font-bold"
              >
                Submit Report
              </button>
            </div>
          )}
        </form>
      </Modal>

    </div>
  );
}
