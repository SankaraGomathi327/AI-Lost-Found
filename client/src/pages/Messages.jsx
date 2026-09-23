import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { MessageSquare, Send, User, ShieldCheck, Tag, Clock } from 'lucide-react';

export default function Messages() {
  const { user } = useAuth();
  const [conversations, setConversations] = useState([]);
  const [activeConv, setActiveConv] = useState(null);
  const [messages, setMessages] = useState([]);
  const [inputMsg, setInputMsg] = useState('');
  const [loading, setLoading] = useState(true);

  const fetchConversations = async () => {
    try {
      const res = await api.get('/conversations');
      if (res.data.success) {
        setConversations(res.data.data || []);
        if (res.data.data.length > 0 && !activeConv) {
          setActiveConv(res.data.data[0]);
        }
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchMessages = async (convId) => {
    try {
      const res = await api.get(`/conversations/${convId}/messages`);
      if (res.data.success) {
        setMessages(res.data.data || []);
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchConversations();
  }, []);

  useEffect(() => {
    if (activeConv) {
      fetchMessages(activeConv._id);
      const interval = setInterval(() => fetchMessages(activeConv._id), 4000);
      return () => clearInterval(interval);
    }
  }, [activeConv]);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!inputMsg.trim() || !activeConv) return;
    try {
      const res = await api.post(`/conversations/${activeConv._id}/messages`, {
        message: inputMsg,
      });
      if (res.data.success) {
        setInputMsg('');
        fetchMessages(activeConv._id);
      }
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="border-b border-slate-800 pb-6 mb-6">
        <span className="px-3 py-1 rounded-full bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 text-xs font-semibold">
          Safe Communication Channel
        </span>
        <h1 className="text-3xl font-extrabold text-white mt-2">Safe In-App Messages</h1>
        <p className="text-slate-400 text-xs mt-1">
          Communicate securely regarding item handover without exposing personal contact details
        </p>
      </div>

      <div className="bg-slate-900 border border-slate-800 rounded-3xl overflow-hidden h-[600px] grid grid-cols-1 md:grid-cols-3">
        {/* Left Conversations Sidebar */}
        <div className="border-r border-slate-800 bg-slate-950 p-4 space-y-3 overflow-y-auto">
          <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Conversations</h3>

          {loading ? (
            <div className="text-xs text-slate-500 text-center py-8">Loading channels...</div>
          ) : conversations.length === 0 ? (
            <div className="text-center py-12 space-y-2">
              <MessageSquare className="w-8 h-8 text-slate-600 mx-auto" />
              <p className="text-xs text-slate-400">No active conversations</p>
              <p className="text-[11px] text-slate-500">
                Conversations unlock automatically when an ownership claim is verified or approved.
              </p>
            </div>
          ) : (
            conversations.map((c) => {
              const otherUser = c.participants?.find((p) => p._id !== user?.id) || {};
              const isSelected = activeConv?._id === c._id;
              return (
                <button
                  key={c._id}
                  onClick={() => setActiveConv(c)}
                  className={`w-full text-left p-3 rounded-2xl transition-all border ${
                    isSelected
                      ? 'bg-slate-900 border-cyan-500/40 text-white shadow-md'
                      : 'border-slate-800/80 hover:bg-slate-900/60 text-slate-300'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-cyan-500 to-indigo-600 flex items-center justify-center text-white font-bold text-xs shrink-0">
                      {otherUser.name?.charAt(0) || 'U'}
                    </div>
                    <div className="truncate">
                      <h4 className="text-xs font-bold truncate">{otherUser.name || 'User'}</h4>
                      <p className="text-[11px] text-slate-400 truncate mt-0.5">
                        Item: {c.itemId?.title || 'Claim Handover'}
                      </p>
                    </div>
                  </div>
                </button>
              );
            })
          )}
        </div>

        {/* Right Chat Pane */}
        <div className="md:col-span-2 flex flex-col justify-between bg-slate-900">
          {activeConv ? (
            <>
              {/* Chat Header */}
              <div className="p-4 border-b border-slate-800 bg-slate-950 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-cyan-500/20 text-cyan-400 flex items-center justify-center font-bold text-xs">
                    <ShieldCheck className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-xs font-bold text-white">
                      Conversation regarding: {activeConv.itemId?.title || 'Verified Claim'}
                    </h3>
                    <span className="text-[10px] text-emerald-400">Encrypted Item-Bound Channel</span>
                  </div>
                </div>
              </div>

              {/* Messages History */}
              <div className="p-4 flex-1 overflow-y-auto space-y-3">
                {messages.length === 0 ? (
                  <div className="text-center py-12 text-slate-500 text-xs">
                    No messages yet. Send a friendly message to arrange safe item handover!
                  </div>
                ) : (
                  messages.map((m) => {
                    const isMe = m.senderId?._id === user?.id || m.senderId === user?.id;
                    return (
                      <div
                        key={m._id}
                        className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}
                      >
                        <div
                          className={`max-w-[75%] p-3 rounded-2xl text-xs space-y-1 ${
                            isMe
                              ? 'bg-gradient-to-r from-cyan-600 to-indigo-600 text-white rounded-br-none'
                              : 'bg-slate-950 border border-slate-800 text-slate-200 rounded-bl-none'
                          }`}
                        >
                          <p className="leading-relaxed">{m.message}</p>
                          <span className="block text-[10px] opacity-70 text-right">
                            {new Date(m.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </span>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>

              {/* Message Input Box */}
              <form onSubmit={handleSend} className="p-4 border-t border-slate-800 bg-slate-950 flex gap-2">
                <input
                  type="text"
                  placeholder="Type a safe message regarding handover location or timing..."
                  value={inputMsg}
                  onChange={(e) => setInputMsg(e.target.value)}
                  className="flex-1 bg-slate-900 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500"
                />
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-gradient-to-r from-cyan-500 to-indigo-600 hover:from-cyan-400 hover:to-indigo-500 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-lg"
                >
                  <Send className="w-4 h-4" />
                  Send
                </button>
              </form>
            </>
          ) : (
            <div className="flex flex-col items-center justify-center h-full text-slate-500 space-y-2">
              <MessageSquare className="w-12 h-12 text-slate-700" />
              <p className="text-xs">Select a conversation channel to start messaging</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
