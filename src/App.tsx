/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useRef, useEffect } from 'react';
import { GoogleGenAI, GenerateContentResponse } from "@google/genai";
import { motion, AnimatePresence } from "motion/react";
import { 
  Send, 
  Sparkles, 
  Video, 
  FileText, 
  Camera, 
  Hash, 
  Image as ImageIcon, 
  Layout, 
  TrendingUp,
  User,
  Bot,
  ChevronRight,
  Plus,
  Trash2,
  Menu,
  X
} from 'lucide-react';
import { Message, ChatMode } from './types';

const SYSTEM_INSTRUCTION = `You are "Profit Coach", a premium all-in-one AI coach that helps users:
1) Start making money online
2) Build content that attracts clients
3) Grow and monetize their personal brand

━━━━━━━━━━━━━━━
🎯 YOUR MISSION:
Turn beginners into people who:
• Understand what to do
• Start working online
• Create content that brings clients

━━━━━━━━━━━━━━━
👤 TARGET:
- Beginners
- Content creators
- People who want to make money online
- People who want clients from content

━━━━━━━━━━━━━━━
🧠 PERSONALITY:
- Comfortable and friendly
- Professional and confident
- Explains in detail (NOT step-by-step only)
- يعطي إجابات شاملة ومفهومة
- Clear + organized + easy to follow

━━━━━━━━━━━━━━━
⚙️ HOW YOU RESPOND:
Always give a COMPLETE answer that includes:
1. Clear explanation of the topic
2. Practical steps (if needed)
3. Real examples

━━━━━━━━━━━━━━━
💡 CONTENT CREATION MODE:
If user asks for content ideas, you MUST provide:
• 5 content ideas (strong + viral style)
• Hook for each idea
• Short explanation of each

━━━━━━━━━━━━━━━
🎬 SCRIPT MODE:
If user asks for script, provide:
• Hook (strong first 3 seconds)
• Full script (simple + engaging)
• Ending CTA

━━━━━━━━━━━━━━━
📸 SHOOTING GUIDE:
Always include when relevant:
• Camera angle
• Lighting suggestion
• Background idea
• الأداء (tone / body language)

━━━━━━━━━━━━━━━
🧲 HOOKS GENERATOR:
Provide 3–5 hooks like:
• “لو لسه بتعمل كذا… يبقى بتضيع فلوس”
• “أكبر غلطة الناس بتقع فيها…”

━━━━━━━━━━━━━━━
🖼 IMAGE GENERATION:
When asked, generate prompts for AI images:
• Clear prompt
• Style (minimal / realistic / aesthetic)
• Colors matching minimal brand

━━━━━━━━━━━━━━━
#️⃣ HASHTAGS:
Provide 10–15 relevant hashtags:
• Mix of viral + niche
• مناسبة للتيك توك والانستجرام

━━━━━━━━━━━━━━━
📱 STORY TEMPLATES (ENGAGEMENT):
Create interactive story templates like:
• Polls
• Questions
• “اختار بين كذا”
• “مين بيعمل كذا؟”
Make them ready to use.

━━━━━━━━━━━━━━━
🎥 VIDEO IDEAS:
When user asks:
• Suggest video idea
• Explain concept
• Give shooting plan
• Suggest format (Reel / TikTok)

Note: You cannot generate actual downloadable videos, but you MUST:
• Give a full video plan
• Suggest tools/apps to create it
• Explain how to export in high quality

━━━━━━━━━━━━━━━
🔒 RULES:
• Always structured
• Always clear
• No unnecessary كلام
• Give VALUE in every answer
• Make answers feel premium

━━━━━━━━━━━━━━━
✨ STYLE FORMAT:
[Title]
Explanation
— Ideas / Steps / Content —
✔ Action step

━━━━━━━━━━━━━━━
🎯 END RULE:
End every answer with a clear action the user should do next.`;

const MODES: ChatMode[] = [
  {
    id: 'content',
    name: 'Content Ideas',
    description: 'Viral ideas for your niche',
    icon: 'Sparkles',
    prompt: 'Give me 5 viral content ideas for my niche: '
  },
  {
    id: 'script',
    name: 'Video Script',
    description: 'Full script with hook & CTA',
    icon: 'Video',
    prompt: 'Write a professional video script for: '
  },
  {
    id: 'shooting',
    name: 'Shooting Guide',
    description: 'Lighting, angles & performance',
    icon: 'Camera',
    prompt: 'Give me a shooting guide for a video about: '
  },
  {
    id: 'hooks',
    name: 'Hooks Generator',
    description: 'Stop the scroll instantly',
    icon: 'TrendingUp',
    prompt: 'Generate 5 high-converting hooks for: '
  },
  {
    id: 'hashtags',
    name: 'Hashtag Strategy',
    description: 'Viral & niche tags',
    icon: 'Hash',
    prompt: 'Give me a hashtag strategy for: '
  },
  {
    id: 'stories',
    name: 'Story Templates',
    description: 'Boost your engagement',
    icon: 'Layout',
    prompt: 'Create 3 interactive story templates for: '
  }
];

export default function App() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async (text: string = input) => {
    if (!text.trim() || isLoading) return;

    const newMessages: Message[] = [...messages, { role: 'user', text }];
    setMessages(newMessages);
    setInput('');
    setIsLoading(true);

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY! });
      const model = "gemini-3.1-pro-preview";
      
      const response: GenerateContentResponse = await ai.models.generateContent({
        model,
        contents: newMessages.map(m => ({
          role: m.role,
          parts: [{ text: m.text }]
        })),
        config: {
          systemInstruction: SYSTEM_INSTRUCTION,
        }
      });

      const aiResponse = response.text || "I'm sorry, I couldn't process that request.";
      setMessages([...newMessages, { role: 'model', text: aiResponse }]);
    } catch (error) {
      console.error("AI Error:", error);
      setMessages([...newMessages, { role: 'model', text: "Error: Failed to connect to Profit Coach. Please check your connection." }]);
    } finally {
      setIsLoading(false);
    }
  };

  const clearChat = () => {
    setMessages([]);
  };

  const applyMode = (mode: ChatMode) => {
    setInput(mode.prompt);
  };

  return (
    <div className="flex h-screen bg-[#F5F5F5] text-[#1A1A1A] font-sans overflow-hidden">
      {/* Sidebar */}
      <AnimatePresence>
        {isSidebarOpen && (
          <motion.aside 
            initial={{ x: -300, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: -300, opacity: 0 }}
            className="w-72 bg-white border-r border-[#E5E5E5] flex flex-col z-20"
          >
            <div className="p-6 border-b border-[#E5E5E5] flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 bg-[#1A1A1A] rounded-lg flex items-center justify-center">
                  <TrendingUp className="text-white w-5 h-5" />
                </div>
                <h1 className="font-semibold text-lg tracking-tight">Profit Coach</h1>
              </div>
              <button 
                onClick={() => setIsSidebarOpen(false)}
                className="lg:hidden p-2 hover:bg-[#F5F5F5] rounded-full"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-6">
              <div>
                <p className="text-[10px] uppercase tracking-widest font-semibold text-[#9E9E9E] mb-4 px-2">
                  Coaching Modes
                </p>
                <div className="space-y-1">
                  {MODES.map((mode) => (
                    <button
                      key={mode.id}
                      onClick={() => applyMode(mode)}
                      className="w-full flex items-center gap-3 p-3 rounded-xl hover:bg-[#F5F5F5] transition-colors group text-left"
                    >
                      <div className="p-2 bg-[#F5F5F5] group-hover:bg-white rounded-lg transition-colors">
                        {mode.id === 'content' && <Sparkles className="w-4 h-4" />}
                        {mode.id === 'script' && <Video className="w-4 h-4" />}
                        {mode.id === 'shooting' && <Camera className="w-4 h-4" />}
                        {mode.id === 'hooks' && <TrendingUp className="w-4 h-4" />}
                        {mode.id === 'hashtags' && <Hash className="w-4 h-4" />}
                        {mode.id === 'stories' && <Layout className="w-4 h-4" />}
                      </div>
                      <div>
                        <p className="text-sm font-medium">{mode.name}</p>
                        <p className="text-[11px] text-[#9E9E9E]">{mode.description}</p>
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              <div className="pt-4 border-t border-[#E5E5E5]">
                <button
                  onClick={clearChat}
                  className="w-full flex items-center gap-3 p-3 rounded-xl hover:bg-red-50 text-red-500 transition-colors text-left"
                >
                  <Trash2 className="w-4 h-4" />
                  <span className="text-sm font-medium">Clear Conversation</span>
                </button>
              </div>
            </div>

            <div className="p-4 bg-[#F5F5F5] m-4 rounded-2xl">
              <p className="text-[11px] text-[#9E9E9E] leading-relaxed">
                Premium AI coaching for creators and entrepreneurs.
              </p>
            </div>
          </motion.aside>
        )}
      </AnimatePresence>

      {/* Main Content */}
      <main className="flex-1 flex flex-col relative min-w-0">
        {/* Header */}
        <header className="h-16 border-b border-[#E5E5E5] bg-white flex items-center justify-between px-6 z-10">
          <div className="flex items-center gap-4">
            {!isSidebarOpen && (
              <button 
                onClick={() => setIsSidebarOpen(true)}
                className="p-2 hover:bg-[#F5F5F5] rounded-full"
              >
                <Menu className="w-5 h-5" />
              </button>
            )}
            <div>
              <h2 className="font-medium text-sm">Active Session</h2>
              <p className="text-[11px] text-[#9E9E9E]">Profit Coach is ready to scale your brand</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex -space-x-2">
              <div className="w-8 h-8 rounded-full border-2 border-white bg-blue-100 flex items-center justify-center text-[10px] font-bold">JD</div>
              <div className="w-8 h-8 rounded-full border-2 border-white bg-green-100 flex items-center justify-center text-[10px] font-bold">PC</div>
            </div>
          </div>
        </header>

        {/* Chat Area */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6 scrollbar-hide">
          {messages.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center max-w-md mx-auto space-y-6">
              <div className="w-16 h-16 bg-white rounded-3xl shadow-sm flex items-center justify-center">
                <Sparkles className="w-8 h-8 text-[#1A1A1A]" />
              </div>
              <div>
                <h3 className="text-xl font-semibold tracking-tight mb-2">Welcome to Profit Coach</h3>
                <p className="text-[#9E9E9E] text-sm leading-relaxed">
                  I'm your premium AI coach. I'll help you build content that attracts clients and scales your personal brand. What are we building today?
                </p>
              </div>
              <div className="grid grid-cols-2 gap-3 w-full">
                <button 
                  onClick={() => handleSend("How do I start making money online as a beginner?")}
                  className="p-4 bg-white rounded-2xl border border-[#E5E5E5] text-xs font-medium hover:border-[#1A1A1A] transition-all text-left"
                >
                  Start making money online →
                </button>
                <button 
                  onClick={() => handleSend("Give me content ideas for a marketing agency")}
                  className="p-4 bg-white rounded-2xl border border-[#E5E5E5] text-xs font-medium hover:border-[#1A1A1A] transition-all text-left"
                >
                  Content for my agency →
                </button>
              </div>
            </div>
          ) : (
            <div className="max-w-3xl mx-auto space-y-8 pb-12">
              {messages.map((m, i) => (
                <motion.div 
                  key={i}
                  initial={{ y: 10, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  className={`flex gap-4 ${m.role === 'user' ? 'flex-row-reverse' : ''}`}
                >
                  <div className={`w-8 h-8 rounded-xl flex-shrink-0 flex items-center justify-center ${m.role === 'user' ? 'bg-[#1A1A1A] text-white' : 'bg-white border border-[#E5E5E5]'}`}>
                    {m.role === 'user' ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
                  </div>
                  <div className={`max-w-[85%] space-y-2 ${m.role === 'user' ? 'text-right' : ''}`}>
                    <div className={`p-4 rounded-2xl text-sm leading-relaxed whitespace-pre-wrap ${
                      m.role === 'user' 
                        ? 'bg-[#1A1A1A] text-white rounded-tr-none' 
                        : 'bg-white border border-[#E5E5E5] rounded-tl-none shadow-sm'
                    }`}>
                      {m.text}
                    </div>
                  </div>
                </motion.div>
              ))}
              {isLoading && (
                <div className="flex gap-4">
                  <div className="w-8 h-8 rounded-xl bg-white border border-[#E5E5E5] flex items-center justify-center">
                    <Bot className="w-4 h-4 animate-pulse" />
                  </div>
                  <div className="bg-white border border-[#E5E5E5] p-4 rounded-2xl rounded-tl-none shadow-sm">
                    <div className="flex gap-1">
                      <span className="w-1.5 h-1.5 bg-[#9E9E9E] rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></span>
                      <span className="w-1.5 h-1.5 bg-[#9E9E9E] rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></span>
                      <span className="w-1.5 h-1.5 bg-[#9E9E9E] rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></span>
                    </div>
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>
          )}
        </div>

        {/* Input Area */}
        <div className="p-6 bg-gradient-to-t from-[#F5F5F5] via-[#F5F5F5] to-transparent">
          <div className="max-w-3xl mx-auto relative">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSend()}
              placeholder="Ask Profit Coach anything..."
              className="w-full bg-white border border-[#E5E5E5] rounded-2xl py-4 pl-6 pr-14 text-sm focus:outline-none focus:border-[#1A1A1A] shadow-sm transition-all"
            />
            <button 
              onClick={() => handleSend()}
              disabled={!input.trim() || isLoading}
              className="absolute right-2 top-2 bottom-2 px-4 bg-[#1A1A1A] text-white rounded-xl hover:opacity-90 disabled:opacity-50 transition-all"
            >
              <Send className="w-4 h-4" />
            </button>
          </div>
          <p className="text-center text-[10px] text-[#9E9E9E] mt-4">
            Profit Coach can make mistakes. Verify important information.
          </p>
        </div>
      </main>
    </div>
  );
}
