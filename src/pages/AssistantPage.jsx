import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Sparkles, Send, AlertCircle, FolderOpen, Settings } from 'lucide-react';
import DashboardLayout from '../layouts/DashboardLayout';
import EmptyState from '../components/EmptyState';
import Button from '../components/Button';
import {
  getUserDecisions,
  getScenariosByDecisionId,
} from '../services/decisionService';
import { askAssistantWithGemini, fetchAiStatus } from '../services/geminiService';

export function AssistantPage() {
  const navigate = useNavigate();
  const decisions = getUserDecisions();

  const [selectedDecisionId, setSelectedDecisionId] = useState('');
  const [questionInput, setQuestionInput] = useState('');
  const [messages, setMessages] = useState([]);
  const [interactionId, setInteractionId] = useState(null);
  const [activeModel, setActiveModel] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [aiStatus, setAiStatus] = useState({
    configured: true,
    model: 'gemini-3.8-flash',
    reachable: true,
  });

  useEffect(() => {
    let active = true;
    fetchAiStatus().then((status) => {
      if (active) setAiStatus(status);
    });
    return () => {
      active = false;
    };
  }, []);

  const selectedDecision = decisions.find((d) => d.id === selectedDecisionId) || null;
  const linkedScenarios = selectedDecision
    ? getScenariosByDecisionId(selectedDecision.id)
    : [];

  const handleDecisionChange = (nextId) => {
    setSelectedDecisionId(nextId);
    setInteractionId(null);
    setActiveModel(null);
    setMessages([]);
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const trimmed = questionInput.trim();
    if (!trimmed || loading) return;

    setError('');
    const userMessage = {
      id: `u_${Date.now()}`,
      role: 'user',
      text: trimmed,
      createdAt: new Date().toISOString(),
    };
    setMessages((prev) => [...prev, userMessage]);
    setQuestionInput('');
    setLoading(true);

    try {
      const result = await askAssistantWithGemini({
        decision: selectedDecision,
        scenarios: linkedScenarios,
        question: trimmed,
        previousInteractionId: interactionId,
        preferredModel: activeModel,
      });
      if (result.interactionId) {
        setInteractionId(result.interactionId);
      }
      if (result.modelUsed) {
        setActiveModel(result.modelUsed);
      }
      setMessages((prev) => [
        ...prev,
        {
          id: `a_${Date.now()}`,
          role: 'assistant',
          text: result.answer,
          createdAt: new Date().toISOString(),
        },
      ]);
    } catch (err) {
      setError(err.message || 'Unable to get a response from Gemini.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <DashboardLayout
      title="AI Decision Assistant"
      subtitle="Ask questions grounded in your real decisions and scenarios."
    >
      <div className="max-w-4xl mx-auto space-y-6">
        {!aiStatus.configured && (
          <div className="bg-white border border-[#DDD7C9] rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-xs">
            <div className="flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-[#687653] shrink-0 mt-0.5" />
              <div>
                <h2 className="font-display text-base font-bold text-[#292C27]">
                  Backend Gemini Key Not Configured
                </h2>
                <p className="text-sm text-[#77796F]">
                  Add <code className="px-1.5 py-0.5 rounded bg-[#E9E4D8] text-[#292C27]">GEMINI_API_KEY</code>{' '}
                  on the backend server to enable live <code className="px-1.5 py-0.5 rounded bg-[#E9E4D8] text-[#292C27]">gemini-3.8-flash</code> responses.
                </p>
              </div>
            </div>
            <Link to="/settings" className="shrink-0">
              <Button variant="secondary" size="sm">
                <Settings className="w-4 h-4" />
                Check Status
              </Button>
            </Link>
          </div>
        )}

        {decisions.length === 0 ? (
          <EmptyState
            icon={FolderOpen}
            title="Create a decision before starting an AI session."
            description="Once you create a decision, you can select it here as context for the AI Decision Assistant."
            actionLabel="Create New Decision"
            onAction={() => navigate('/decisions/new')}
          />
        ) : (
          <div className="bg-white border border-[#DDD7C9] rounded-2xl p-6 shadow-xs space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#DDD7C9]">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-[#292C27] text-[#F3EFE5] flex items-center justify-center">
                  <Sparkles className="w-4.5 h-4.5 text-[#A8B395]" />
                </div>
                <div>
                  <h3 className="font-display text-lg font-bold text-[#292C27]">
                    Decision Context Workspace
                  </h3>
                  <p className="text-xs text-[#77796F]">
                    Powered by {aiStatus.model} via backend Interactions API
                  </p>
                </div>
              </div>

              <select
                value={selectedDecisionId}
                onChange={(e) => handleDecisionChange(e.target.value)}
                aria-label="Select decision context"
                className="px-3.5 py-2 rounded-xl bg-[#F3EFE5]/60 border border-[#DDD7C9] text-sm text-[#292C27] focus:outline-none focus:border-[#687653]"
              >
                <option value="">Select a decision</option>
                {decisions.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.title}
                  </option>
                ))}
              </select>
            </div>

            {selectedDecision && (
              <div className="p-4 rounded-xl bg-[#F3EFE5] border border-[#DDD7C9] space-y-1.5">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#687653]">
                  Active Context
                </p>
                <p className="text-sm font-semibold text-[#292C27]">
                  {selectedDecision.title}
                </p>
                <p className="text-xs text-[#77796F]">
                  {linkedScenarios.length} linked scenario{linkedScenarios.length === 1 ? '' : 's'}
                </p>
              </div>
            )}

            {error && (
              <div
                role="alert"
                className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-800 text-sm flex items-start gap-2.5"
              >
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            {messages.length > 0 && (
              <div className="space-y-3 max-h-96 overflow-y-auto pr-1">
                {messages.map((msg) => (
                  <div
                    key={msg.id}
                    className={`flex ${
                      msg.role === 'user' ? 'justify-end' : 'justify-start'
                    }`}
                  >
                    <div
                      className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap ${
                        msg.role === 'user'
                          ? 'bg-[#687653] text-white rounded-br-sm'
                          : 'bg-[#F3EFE5] border border-[#DDD7C9] text-[#292C27] rounded-bl-sm'
                      }`}
                    >
                      {msg.text}
                    </div>
                  </div>
                ))}
              </div>
            )}

            <form onSubmit={handleSubmit} className="flex items-center gap-2.5 pt-2">
              <input
                type="text"
                value={questionInput}
                onChange={(e) => setQuestionInput(e.target.value)}
                placeholder="Ask a question about your decision..."
                aria-label="Decision question"
                className="flex-1 min-w-0 px-4 py-2.5 rounded-xl bg-[#F3EFE5]/60 border border-[#DDD7C9] text-sm text-[#292C27] placeholder:text-[#77796F] focus:outline-none focus:border-[#687653]"
              />
              <Button
                type="submit"
                variant="primary"
                size="md"
                loading={loading}
                disabled={!questionInput.trim()}
              >
                <Send className="w-4 h-4" />
                <span className="hidden sm:inline">{loading ? 'Thinking...' : 'Ask AI'}</span>
              </Button>
            </form>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}

export default AssistantPage;
