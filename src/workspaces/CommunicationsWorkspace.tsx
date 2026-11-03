import React, { useState, useMemo } from 'react';
import { useCortex } from '../context/CortexStore';
import { CommsIntent, CommsMessageType, CommsMessage } from '../types';
import {
  MessageSquareQuote,
  Send,
  Search,
  Filter,
  CheckCircle2,
  Clock,
  Radio,
  X,
  Bot,
  UserCheck,
  ShieldAlert,
} from 'lucide-react';

export const CommunicationsWorkspace: React.FC = () => {
  const {
    currentUser,
    agents,
    scopes,
    comms,
    tasks,
    projects,
    sendCommsMessage,
    markCommsRead,
  } = useCortex();

  const [searchQuery, setSearchQuery] = useState('');
  const [intentFilter, setIntentFilter] = useState<string>('all');
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [selectedMessageId, setSelectedMessageId] = useState<string | null>(comms[0]?.id || null);
  const [isComposing, setIsComposing] = useState(false);

  // Composer Form
  const [toRecipientId, setToRecipientId] = useState<string>('agt_nexus_prime');
  const [intent, setIntent] = useState<CommsIntent>('INSTRUCT');
  const [subject, setSubject] = useState('');
  const [body, setBody] = useState('');
  const [scope, setScope] = useState(scopes[0]?.name || 'Executive Command & Strategy');
  const [messageType, setMessageType] = useState<CommsMessageType>('prime_to_prime');
  const [relatedTaskId, setRelatedTaskId] = useState('');
  const [relatedProjectId, setRelatedProjectId] = useState('');

  const filteredComms = useMemo(() => {
    return comms.filter((m) => {
      const q = searchQuery.toLowerCase();
      const matchesQuery =
        searchQuery === '' ||
        m.subject.toLowerCase().includes(q) ||
        m.body.toLowerCase().includes(q) ||
        m.senderName.toLowerCase().includes(q) ||
        m.recipientName.toLowerCase().includes(q);
      const matchesIntent = intentFilter === 'all' || m.intent === intentFilter;
      const matchesType = typeFilter === 'all' || m.messageType === typeFilter;
      return matchesQuery && matchesIntent && matchesType;
    });
  }, [comms, searchQuery, intentFilter, typeFilter]);

  const activeMessage = useMemo(() => {
    return comms.find((m) => m.id === selectedMessageId) || filteredComms[0] || null;
  }, [comms, selectedMessageId, filteredComms]);

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!subject.trim() || !body.trim()) return;

    const targetAgent = agents.find((a) => a.id === toRecipientId);
    const recipientName = toRecipientId === 'all' ? 'All Organizational Nodes' : (targetAgent?.name || 'Nexus Prime');

    const created = sendCommsMessage({
      senderId: currentUser.id,
      senderName: currentUser.name,
      senderType: 'human',
      recipientId: toRecipientId,
      recipientName,
      recipientType: toRecipientId === 'all' ? 'all' : (targetAgent ? 'agent' : 'prime'),
      intent,
      subject,
      body,
      scope,
      messageType,
      relatedTaskId: relatedTaskId || undefined,
      relatedProjectId: relatedProjectId || undefined,
    });

    setSelectedMessageId(created.id);
    setIsComposing(false);
    setSubject('');
    setBody('');
  };

  const handleSelectMessage = (msg: CommsMessage) => {
    setSelectedMessageId(msg.id);
    if (!msg.read) {
      markCommsRead(msg.id);
    }
  };

  return (
    <div className="space-y-6">
      {/* Workspace Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-800">
        <div>
          <div className="flex items-center gap-2 text-xs text-slate-400">
            <span>Organizational COMMS</span>
            <span aria-hidden="true">·</span>
            <span>SwarmHive Asynchronous Messaging Centre</span>
            <span aria-hidden="true">·</span>
            <span className="text-amber-400 font-mono">Structured Envelope Doctrine</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-100 mt-1 flex items-center gap-2">
            <MessageSquareQuote className="w-6 h-6 text-amber-400" />
            Communications & COMMS Ledger
          </h1>
        </div>

        <button
          onClick={() => setIsComposing(true)}
          className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-900 bg-amber-400 hover:bg-amber-300 rounded-lg transition-colors min-h-[38px]"
        >
          <Send className="w-4 h-4" />
          <span>Compose COMMS</span>
        </button>
      </div>

      {/* Filter and Intent Selector */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-1 overflow-x-auto pb-1">
          {['all', 'INSTRUCT', 'ASK', 'CONSULT', 'INFORM'].map((it) => (
            <button
              key={it}
              onClick={() => setIntentFilter(it)}
              className={`px-3 py-1.5 rounded-lg whitespace-nowrap transition-colors uppercase font-mono text-[11px] ${
                intentFilter === it
                  ? 'bg-amber-500/15 text-amber-300 font-semibold border border-amber-500/30'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900 border border-transparent'
              }`}
            >
              {it === 'all' ? `All Intents (${comms.length})` : it}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search COMMS subjects & body..."
            className="w-full bg-slate-900 border border-slate-800 rounded-lg pl-9 pr-3 py-1.5 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-amber-400"
          />
        </div>
      </div>

      {/* Main Grid: Message Feed (4 cols) & Envelope Inspector (8 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 min-h-[500px]">
        {/* Message Feed */}
        <div className="lg:col-span-4 space-y-2">
          {filteredComms.length === 0 ? (
            <div className="p-8 text-center rounded-xl bg-slate-900/60 border border-slate-800 text-xs text-slate-400">
              No communications matching filter.
            </div>
          ) : (
            filteredComms.map((msg) => {
              const isSelected = activeMessage?.id === msg.id;
              const intentColor = {
                INSTRUCT: 'text-rose-400 bg-rose-500/10 border-rose-500/20',
                ASK: 'text-amber-400 bg-amber-500/10 border-amber-500/20',
                CONSULT: 'text-blue-400 bg-blue-500/10 border-blue-500/20',
                INFORM: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20',
              }[msg.intent];

              return (
                <div
                  key={msg.id}
                  onClick={() => handleSelectMessage(msg)}
                  className={`p-3.5 rounded-xl cursor-pointer transition-all border ${
                    isSelected
                      ? 'bg-slate-900 border-amber-500/40 text-slate-100 shadow-sm'
                      : 'bg-slate-950/60 border-slate-800/80 hover:bg-slate-900/60 text-slate-300'
                  }`}
                >
                  <div className="flex items-center justify-between text-[11px] mb-1">
                    <span className={`font-mono uppercase text-[10px] px-1.5 py-0.2 rounded border ${intentColor}`}>
                      {msg.intent}
                    </span>
                    <span className="font-mono text-slate-500 text-[10px]">
                      {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>

                  <h3 className="text-xs font-semibold text-slate-100 leading-snug truncate">
                    {msg.subject}
                  </h3>

                  <p className="text-[11px] text-slate-400 mt-1 line-clamp-2">
                    {msg.body}
                  </p>

                  <div className="pt-2 border-t border-slate-800/60 flex items-center justify-between text-[10px] text-slate-400 mt-2">
                    <span className="truncate">
                      From: <strong>{msg.senderName}</strong> → {msg.recipientName}
                    </span>
                    {!msg.read && (
                      <span className="w-2 h-2 rounded-full bg-cyan-400 shrink-0" title="Unread" />
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Message Inspector */}
        <div className="lg:col-span-8">
          {activeMessage ? (
            <div className="p-6 rounded-xl bg-slate-900/80 border border-slate-800/80 space-y-5">
              {/* Envelope Header Box */}
              <div className="p-4 rounded-lg bg-slate-950 border border-slate-800 space-y-2 text-xs font-mono">
                <div className="flex items-center justify-between text-slate-400 pb-2 border-b border-slate-800/80 text-[11px]">
                  <span>OFFICIAL COMMS ENVELOPE</span>
                  <span className="text-emerald-400 flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    {activeMessage.deliveryStatus.toUpperCase()}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2 text-[11px]">
                  <div>
                    <span className="text-slate-500 block">SENDER (FROM):</span>
                    <span className="text-slate-200">{activeMessage.senderName} ({activeMessage.senderType})</span>
                  </div>
                  <div>
                    <span className="text-slate-500 block">RECIPIENT (TO):</span>
                    <span className="text-slate-200">{activeMessage.recipientName}</span>
                  </div>
                  <div>
                    <span className="text-slate-500 block">INTENT:</span>
                    <span className="text-amber-400 font-semibold">{activeMessage.intent}</span>
                  </div>
                  <div>
                    <span className="text-slate-500 block">SCOPE:</span>
                    <span className="text-slate-300">{activeMessage.scope}</span>
                  </div>
                </div>
              </div>

              {/* Subject & Body */}
              <div>
                <h2 className="text-base font-bold text-slate-100">
                  {activeMessage.subject}
                </h2>
                <div className="p-4 rounded-lg bg-slate-950/60 border border-slate-800/60 mt-3 text-xs text-slate-200 leading-relaxed font-mono whitespace-pre-wrap">
                  {activeMessage.body}
                </div>
              </div>

              {/* Associated Context */}
              {(activeMessage.relatedTaskId || activeMessage.relatedProjectId) && (
                <div className="pt-2 flex items-center gap-3 text-xs text-slate-400">
                  {activeMessage.relatedTaskId && (
                    <span className="font-mono">Linked Task: <strong className="text-amber-400">{activeMessage.relatedTaskId}</strong></span>
                  )}
                  {activeMessage.relatedProjectId && (
                    <span className="font-mono">Linked Project: <strong className="text-blue-400">{activeMessage.relatedProjectId}</strong></span>
                  )}
                </div>
              )}
            </div>
          ) : (
            <div className="p-12 text-center rounded-xl bg-slate-900/60 border border-slate-800 text-xs text-slate-400">
              Select a message to view official envelope details.
            </div>
          )}
        </div>
      </div>

      {/* COMMS Composer Modal */}
      {isComposing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
          <div className="w-full max-w-lg bg-slate-900 border border-slate-800 rounded-xl shadow-2xl p-6 space-y-4 max-h-[85vh] overflow-y-auto text-xs">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <h2 className="text-sm font-semibold text-slate-100 flex items-center gap-2">
                <Send className="w-4 h-4 text-amber-400" />
                Compose Official COMMS Message
              </h2>
              <button onClick={() => setIsComposing(false)} className="text-slate-400 hover:text-slate-100">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSendMessage} className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-mono text-slate-400 mb-1">
                    TO (RECIPIENT)
                  </label>
                  <select
                    value={toRecipientId}
                    onChange={(e) => setToRecipientId(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-xs text-slate-200"
                  >
                    <option value="all">Broadcast to All Nodes</option>
                    {agents.map((ag) => (
                      <option key={ag.id} value={ag.id}>
                        {ag.name} ({ag.handle})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-mono text-slate-400 mb-1">
                    INTENT
                  </label>
                  <select
                    value={intent}
                    onChange={(e) => setIntent(e.target.value as CommsIntent)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-xs text-slate-200"
                  >
                    <option value="INSTRUCT">INSTRUCT (Directive requiring compliance)</option>
                    <option value="ASK">ASK (Direct inquiry requiring response)</option>
                    <option value="CONSULT">CONSULT (Advisory seeking input)</option>
                    <option value="INFORM">INFORM (Status update or intelligence)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-mono text-slate-400 mb-1">
                  OPERATIONAL SCOPE
                </label>
                <select
                  value={scope}
                  onChange={(e) => setScope(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-xs text-slate-200"
                >
                  {scopes.map((s) => (
                    <option key={s.id} value={s.name}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-mono text-slate-400 mb-1">
                  SUBJECT
                </label>
                <input
                  type="text"
                  required
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="Single-line concise headline..."
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-amber-400"
                />
              </div>

              <div>
                <label className="block text-[11px] font-mono text-slate-400 mb-1">
                  MESSAGE BODY
                </label>
                <textarea
                  rows={4}
                  required
                  value={body}
                  onChange={(e) => setBody(e.target.value)}
                  placeholder="State the message details, required actions, references, or instructions..."
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-xs text-slate-200 focus:outline-none focus:border-amber-400"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsComposing(false)}
                  className="px-3 py-1.5 text-slate-400 hover:text-slate-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 bg-amber-400 hover:bg-amber-300 text-slate-900 font-medium rounded-lg"
                >
                  Dispatch Message
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
