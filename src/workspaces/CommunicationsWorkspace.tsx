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
  const [toRecipientId, setToRecipientId] = useState<string>(agents[0]?.id || 'all');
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

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!subject.trim() || !body.trim()) return;

    const targetAgent = agents.find((a) => a.id === toRecipientId);
    const recipientKey = toRecipientId === 'all' ? 'all' : (targetAgent?.handle || targetAgent?.name || toRecipientId);
    const recipientName = toRecipientId === 'all' ? 'All Organizational Nodes' : (targetAgent?.name || toRecipientId);

    // Strict SwarmHive Envelope Format
    const envelopeBody = `TO: ${recipientKey}\nINTENT: ${intent}\nSUBJECT: ${subject.trim()}\nMESSAGE: ${body.trim()}`;

    const created = await sendCommsMessage({
      senderId: currentUser.id,
      senderName: currentUser.name,
      senderType: 'human',
      recipientId: toRecipientId,
      recipientName,
      recipientType: toRecipientId === 'all' ? 'all' : (targetAgent ? 'agent' : 'prime'),
      intent,
      subject: subject.trim(),
      body: envelopeBody,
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

  const applyTemplate = (templateIntent: CommsIntent, sampleSubject: string, sampleBody: string) => {
    setIntent(templateIntent);
    setSubject(sampleSubject);
    setBody(sampleBody);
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
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-border">
        <div>
          <div className="flex items-center gap-2 text-xs text-text-muted">
            <span>Organizational COMMS</span>
            <span aria-hidden="true">·</span>
            <span>SwarmHive Asynchronous Messaging Centre</span>
            <span aria-hidden="true">·</span>
            <span className="text-primary font-mono">Structured Envelope Doctrine</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-text mt-1 flex items-center gap-2">
            <MessageSquareQuote className="w-6 h-6 text-primary" />
            Communications & COMMS Ledger
          </h1>
        </div>

        <button
          onClick={() => setIsComposing(true)}
          className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-primary-fg bg-primary hover:bg-primary/90 rounded-lg transition-colors min-h-[38px]"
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
                  ? 'bg-primary/15 text-primary font-semibold border border-primary/30'
                  : 'text-text-muted hover:text-text hover:bg-surface-2 border border-transparent'
              }`}
            >
              {it === 'all' ? `All Intents (${comms.length})` : it}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search COMMS subjects & body..."
            className="w-full bg-surface-2 border border-border rounded-lg pl-9 pr-3 py-1.5 text-xs text-text placeholder-text-muted focus:outline-none focus:border-primary"
          />
        </div>
      </div>

      {/* Main Grid: Empty State vs Feed & Inspector */}
      {comms.length === 0 ? (
        <div className="p-8 rounded-xl bg-surface border border-border text-center text-xs text-text-muted space-y-3">
          <p>No messages in communications ledger. Dispatch a structured directive or advisory.</p>
          <button
            onClick={() => setIsComposing(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium text-primary-fg bg-primary hover:bg-primary/90 rounded-lg transition-colors"
          >
            <Send className="w-4 h-4" />
            <span>Compose COMMS</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 min-h-[500px]">
          {/* Message Feed */}
          <div className="lg:col-span-4 space-y-2">
            {filteredComms.length === 0 ? (
              <div className="p-8 text-center rounded-xl bg-surface border border-border text-xs text-text-muted">
                No communications matching filter.
              </div>
            ) : (
              filteredComms.map((msg) => {
                const isSelected = activeMessage?.id === msg.id;
                const intentColor = {
                  INSTRUCT: 'text-danger bg-danger/10 border-danger/20',
                  ASK: 'text-warning bg-warning/10 border-warning/20',
                  CONSULT: 'text-brand-blue bg-brand-blue/10 border-brand-blue/20',
                  INFORM: 'text-success bg-success/10 border-success/20',
                }[msg.intent];

                return (
                  <div
                    key={msg.id}
                    onClick={() => handleSelectMessage(msg)}
                    className={`p-3.5 rounded-xl cursor-pointer transition-all border ${
                      isSelected
                        ? 'bg-surface border-primary/40 text-text shadow-sm'
                        : 'bg-surface/60 border-border hover:bg-surface text-text-muted'
                    }`}
                  >
                    <div className="flex items-center justify-between text-[11px] mb-1">
                      <span className={`font-mono uppercase text-[10px] px-1.5 py-0.2 rounded border ${intentColor}`}>
                        {msg.intent}
                      </span>
                      <span className="font-mono text-text-muted text-[10px]">
                        {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>

                    <h3 className="text-xs font-semibold text-text leading-snug truncate">
                      {msg.subject}
                    </h3>

                    <p className="text-[11px] text-text-muted mt-1 line-clamp-2">
                      {msg.body}
                    </p>

                    <div className="pt-2 border-t border-border flex items-center justify-between text-[10px] text-text-muted mt-2">
                      <span className="truncate">
                        From: <strong>{msg.senderName}</strong> → {msg.recipientName}
                      </span>
                      {!msg.read && (
                        <span className="w-2 h-2 rounded-full bg-primary shrink-0" title="Unread" />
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
              <div className="p-6 rounded-xl bg-surface border border-border space-y-5">
                {/* Envelope Metadata Header */}
                <div className="p-4 rounded-lg bg-surface-2 border border-border space-y-3 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[11px] text-primary uppercase font-bold">
                      OFFICIAL SWARMHIVE COMMS ENVELOPE
                    </span>
                    <span className="font-mono text-[11px] text-text-muted">
                      ID: {activeMessage.id}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2 border-t border-border font-mono text-[11px]">
                    <div>
                      <span className="text-text-muted block text-[10px]">FROM</span>
                      <span className="text-text font-semibold">{activeMessage.senderName}</span>
                    </div>
                    <div>
                      <span className="text-text-muted block text-[10px]">TO</span>
                      <span className="text-text font-semibold">{activeMessage.recipientName}</span>
                    </div>
                    <div>
                      <span className="text-text-muted block text-[10px]">INTENT</span>
                      <span className="text-primary font-semibold">{activeMessage.intent}</span>
                    </div>
                    <div>
                      <span className="text-text-muted block text-[10px]">SCOPE</span>
                      <span className="text-text truncate">{activeMessage.scope}</span>
                    </div>
                  </div>
                </div>

                {/* Subject & Body */}
                <div className="space-y-2">
                  <h2 className="text-base font-bold text-text">
                    {activeMessage.subject}
                  </h2>
                  <div className="p-4 rounded-lg bg-surface-2/60 border border-border text-xs text-text leading-relaxed whitespace-pre-wrap font-sans">
                    {activeMessage.body}
                  </div>
                </div>

                {/* Contextual Links */}
                {(activeMessage.relatedProjectId || activeMessage.relatedTaskId || activeMessage.relatedGoalId) && (
                  <div className="p-3 rounded-lg bg-surface-2 border border-border text-xs flex items-center gap-3 text-text-muted">
                    <span className="font-mono text-[10px] text-primary">CONTEXT:</span>
                    {activeMessage.relatedProjectId && <span>Project: {activeMessage.relatedProjectId}</span>}
                    {activeMessage.relatedTaskId && <span>Task: {activeMessage.relatedTaskId}</span>}
                    {activeMessage.relatedGoalId && <span>Goal: {activeMessage.relatedGoalId}</span>}
                  </div>
                )}
              </div>
            ) : (
              <div className="p-12 text-center rounded-xl bg-surface border border-border text-xs text-text-muted">
                Select a message from the feed to inspect envelope details.
              </div>
            )}
          </div>
        </div>
      )}

      {/* Compose COMMS Modal */}
      {isComposing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-xs">
          <div className="w-full max-w-lg bg-surface border border-border rounded-xl shadow-2xl p-6 space-y-4 text-xs">
            <div className="flex items-center justify-between pb-3 border-b border-border">
              <h2 className="text-sm font-semibold text-text flex items-center gap-2">
                <Send className="w-4 h-4 text-primary" />
                Dispatch SwarmHive Structured COMMS
              </h2>
              <button onClick={() => setIsComposing(false)} className="text-text-muted hover:text-text">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSendMessage} className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-mono text-text-muted mb-1">
                    TO (RECIPIENT NODE)
                  </label>
                  <select
                    value={toRecipientId}
                    onChange={(e) => setToRecipientId(e.target.value)}
                    className="w-full bg-surface-2 border border-border rounded-lg p-2 text-xs text-text"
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
                  <label className="block text-[11px] font-mono text-text-muted mb-1">
                    INTENT
                  </label>
                  <select
                    value={intent}
                    onChange={(e) => setIntent(e.target.value as CommsIntent)}
                    className="w-full bg-surface-2 border border-border rounded-lg p-2 text-xs text-text"
                  >
                    <option value="INSTRUCT">INSTRUCT (Directive / Mandate)</option>
                    <option value="ASK">ASK (Direct Query)</option>
                    <option value="CONSULT">CONSULT (Technical Advice)</option>
                    <option value="INFORM">INFORM (Status Notification)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-mono text-text-muted mb-1">
                  SUBJECT LINE
                </label>
                <input
                  type="text"
                  required
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="Single-line concise headline..."
                  className="w-full bg-surface-2 border border-border rounded-lg px-3 py-1.5 text-xs text-text focus:outline-none focus:border-primary"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-[11px] font-mono text-text-muted">
                    MESSAGE CONTENT
                  </label>
                  <div className="flex items-center gap-1">
                    <span className="text-[10px] text-text-muted">Templates:</span>
                    <button
                      type="button"
                      onClick={() =>
                        applyTemplate(
                          'INSTRUCT',
                          'Execute Priority Task Directive',
                          'Proceed with immediate execution under established governance limits. Provide evidence upon completion.'
                        )
                      }
                      className="px-1.5 py-0.5 rounded text-[10px] bg-surface-2 hover:bg-surface text-text-muted hover:text-text border border-border"
                    >
                      Directive
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        applyTemplate(
                          'ASK',
                          'Query Status & Proof of Execution',
                          'Please report latest checkpoint status, blockers encountered, and link verification artifacts.'
                        )
                      }
                      className="px-1.5 py-0.5 rounded text-[10px] bg-surface-2 hover:bg-surface text-text-muted hover:text-text border border-border"
                    >
                      Status Query
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        applyTemplate(
                          'CONSULT',
                          'Architectural Design Consultation',
                          'Requesting review and recommendation on graph schema alignment and permission boundaries.'
                        )
                      }
                      className="px-1.5 py-0.5 rounded text-[10px] bg-surface-2 hover:bg-surface text-text-muted hover:text-text border border-border"
                    >
                      Consult
                    </button>
                  </div>
                </div>
                <textarea
                  rows={4}
                  required
                  value={body}
                  onChange={(e) => setBody(e.target.value)}
                  placeholder="Detail instructions, evidence requests, or situational context..."
                  className="w-full bg-surface-2 border border-border rounded-lg p-2.5 text-xs text-text focus:outline-none focus:border-primary"
                />
                <p className="text-[10px] font-mono text-text-muted mt-1">
                  Saved automatically in SwarmHive envelope: TO, INTENT, SUBJECT, MESSAGE.
                </p>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-border">
                <button
                  type="button"
                  onClick={() => setIsComposing(false)}
                  className="px-3 py-1.5 text-text-muted hover:text-text hover:bg-surface-2 rounded-lg"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 bg-primary hover:bg-primary/90 text-primary-fg font-medium rounded-lg"
                >
                  Dispatch COMMS
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
