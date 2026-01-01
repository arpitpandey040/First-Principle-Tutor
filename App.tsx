
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { ProcessStep, Message, AppState } from './types';
import { GeminiService } from './services/gemini';
import { ProcessTracker } from './components/ProcessTracker';
import { ChatWindow } from './components/ChatWindow';

const App: React.FC = () => {
  const [state, setState] = useState<AppState>({
    currentStep: ProcessStep.GOAL_PRECISION,
    messages: [],
    isThinking: false
  });
  const [inputValue, setInputValue] = useState('');
  const geminiRef = useRef<GeminiService | null>(null);

  // Initialize service
  useEffect(() => {
    try {
      geminiRef.current = new GeminiService();
      // Trigger initial message
      handleAssistantResponse("INIT_SESSION");
    } catch (err) {
      console.error("Failed to init Gemini Service", err);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleAssistantResponse = async (userMsg: string) => {
    if (!geminiRef.current) return;

    setState(prev => ({ ...prev, isThinking: true }));
    
    try {
      let fullContent = '';
      const assistantId = crypto.randomUUID();
      
      const stream = geminiRef.current.sendMessageStream(userMsg === "INIT_SESSION" ? "Hello. Start by asking the mandatory starting question." : userMsg);
      
      for await (const chunk of stream) {
        fullContent += chunk;
        setState(prev => {
          const updatedMessages = [...prev.messages];
          const lastMsg = updatedMessages[updatedMessages.length - 1];
          
          if (lastMsg && lastMsg.id === assistantId) {
            lastMsg.content = fullContent;
            return { ...prev, messages: updatedMessages };
          } else {
            return {
              ...prev,
              messages: [...prev.messages, {
                id: assistantId,
                role: 'assistant',
                content: fullContent,
                timestamp: Date.now()
              }]
            };
          }
        });
      }

      detectStep(fullContent);

    } catch (error) {
      console.error(error);
      setState(prev => ({
        ...prev,
        messages: [...prev.messages, {
          id: crypto.randomUUID(),
          role: 'assistant',
          content: "I encountered an error analyzing your logic. Please try again.",
          timestamp: Date.now()
        }]
      }));
    } finally {
      setState(prev => ({ ...prev, isThinking: false }));
    }
  };

  const detectStep = (content: string) => {
    const lowerContent = content.toLowerCase();
    
    // Check for Assumption Extraction trigger - looking for context since headings are gone
    if (lowerContent.includes("assumption") || 
        (lowerContent.includes("fact") && lowerContent.includes("belief"))) {
      setState(prev => ({ ...prev, currentStep: ProcessStep.ASSUMPTION_EXTRACTION }));
    } 
    // Check for First-Principle Reduction trigger
    else if (lowerContent.includes("irreducible") || 
             lowerContent.includes("cannot be changed") ||
             lowerContent.includes("variables")) {
      setState(prev => ({ ...prev, currentStep: ProcessStep.FIRST_PRINCIPLE_REDUCTION }));
    } 
    // Check for Rebuilding
    else if (lowerContent.includes("rebuild") || 
             lowerContent.includes("verified facts")) {
      setState(prev => ({ ...prev, currentStep: ProcessStep.REBUILDING }));
    } 
    // Check for Experiment Design
    else if (lowerContent.includes("experiment") || 
             lowerContent.includes("hypothesis") || 
             lowerContent.includes("measurable outcome")) {
      setState(prev => ({ ...prev, currentStep: ProcessStep.EXPERIMENT_DESIGN }));
    } 
    // Check for Reflection
    else if (lowerContent.includes("reflection") || 
             lowerContent.includes("update the mental model")) {
      setState(prev => ({ ...prev, currentStep: ProcessStep.REFLECTION_LOOP }));
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputValue.trim() || state.isThinking) return;

    const userMsg: Message = {
      id: crypto.randomUUID(),
      role: 'user',
      content: inputValue,
      timestamp: Date.now()
    };

    setState(prev => ({
      ...prev,
      messages: [...prev.messages, userMsg]
    }));
    
    const prompt = inputValue;
    setInputValue('');
    handleAssistantResponse(prompt);
  };

  return (
    <div className="flex h-screen bg-black text-neutral-100 overflow-hidden">
      <main className="flex-1 flex flex-col relative min-w-0">
        <header className="h-16 border-b border-neutral-800 flex items-center justify-between px-6 bg-neutral-900/50 backdrop-blur-md z-10">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 bg-blue-500 rounded-full animate-pulse"></div>
            <h1 className="text-sm font-bold tracking-tighter uppercase">First Principles Tutor</h1>
          </div>
          <div className="text-[10px] text-neutral-500 font-mono tracking-widest uppercase bg-neutral-950 px-2 py-1 border border-neutral-800 rounded">
            System: Operational
          </div>
        </header>

        <ChatWindow messages={state.messages} isThinking={state.isThinking} />

        <footer className="p-4 md:p-8 bg-gradient-to-t from-black via-black/90 to-transparent">
          <form 
            onSubmit={handleSubmit}
            className="max-w-3xl mx-auto relative group"
          >
            <input
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder="State your goal or respond to the tutor..."
              disabled={state.isThinking}
              className="w-full bg-neutral-900 border border-neutral-800 rounded-2xl px-6 py-4 pr-16 focus:outline-none focus:ring-1 focus:ring-neutral-600 transition-all text-[15px] placeholder-neutral-600 disabled:opacity-50"
            />
            <button
              type="submit"
              disabled={!inputValue.trim() || state.isThinking}
              className="absolute right-3 top-1/2 -translate-y-1/2 p-2 rounded-xl bg-neutral-800 hover:bg-neutral-700 disabled:opacity-30 transition-colors"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="22" y1="2" x2="11" y2="13"></line><polygon points="22 2 15 22 11 13 2 9 22 2"></polygon></svg>
            </button>
          </form>
          <div className="max-w-3xl mx-auto mt-3 flex justify-between px-2">
             <span className="text-[10px] text-neutral-600 uppercase tracking-widest">Logic Engine: Gemini 3 Pro</span>
             <span className="text-[10px] text-neutral-600 uppercase tracking-widest">Type: First-Principles Decomposition</span>
          </div>
        </footer>
      </main>

      <aside className="hidden lg:block">
        <ProcessTracker currentStep={state.currentStep} />
      </aside>
    </div>
  );
};

export default App;
