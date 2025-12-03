import React, { useState, useRef, useEffect } from 'react';
import { Protocol, SimulationState, HackerReaction, PayloadType, MessageData } from './types';
import { ToggleSwitch } from './components/ToggleSwitch';
import { HackerTerminal } from './components/HackerTerminal';
import { getHackerReaction } from './services/geminiService';
import { Tooltip, InfoIcon } from './components/Tooltip';

// Utilities for "Encryption" simulation
const simpleHash = (str: string) => {
  return btoa(str).split('').reverse().join('').replace(/=/g, '#') + Math.random().toString(36).substring(7);
};

const App: React.FC = () => {
  // Global State
  const [protocol, setProtocol] = useState<Protocol>(Protocol.HTTP);
  const [simState, setSimState] = useState<SimulationState>(SimulationState.IDLE);
  
  // App Logic State
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [username, setUsername] = useState('alice_user');
  const [password, setPassword] = useState('hunter2');
  const [chatInput, setChatInput] = useState('');
  
  // Chat History (Shared view for simplicity, though physically separated in UI)
  const [sentMessages, setSentMessages] = useState<MessageData[]>([]);
  const [receivedMessages, setReceivedMessages] = useState<MessageData[]>([]);

  // Hacker State
  const [hackerReaction, setHackerReaction] = useState<HackerReaction>({
    mood: 'waiting',
    dialogue: '',
    viewedContent: ''
  });

  // Tracking the current payload being animated
  const [currentPayload, setCurrentPayload] = useState<{ type: PayloadType, content: string } | null>(null);

  // Auto-scroll chat
  const chatEndRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [sentMessages, receivedMessages]);


  const handleSend = async (type: PayloadType) => {
    if (simState !== SimulationState.IDLE) return;

    const content = type === PayloadType.LOGIN ? `USER:${username}|PASS:${password}` : chatInput;
    if (!content) return;

    // --- STEP 1: START TRANSMISSION ---
    setCurrentPayload({ type, content });
    setSimState(SimulationState.SENDING);
    setHackerReaction(prev => ({ ...prev, mood: 'waiting' }));

    // Prepare packet data
    const isHttps = protocol === Protocol.HTTPS;
    // For visual consistency, if it's HTTPS, we show a hash. If HTTP, we show plain text.
    // NOTE: For Login, we just show the Password part to the hacker to make it clear.
    const rawToHacker = type === PayloadType.LOGIN ? password : content;
    const interceptedContent = isHttps ? simpleHash(rawToHacker) : rawToHacker;

    // Pre-fetch AI Reaction
    const aiPromise = getHackerReaction(rawToHacker, protocol, type);

    // --- STEP 2: PACKET REACHES CENTER (INTERCEPTION) ---
    await new Promise(resolve => setTimeout(resolve, 2000));

    const aiText = await aiPromise;
    
    setSimState(SimulationState.INTERCEPTED);
    setHackerReaction({
      mood: isHttps ? 'confused' : 'laughing',
      dialogue: aiText,
      viewedContent: type === PayloadType.LOGIN && !isHttps 
        ? `CAPTURED CREDENTIALS:\nUser: ${username}\nPass: ${password}` 
        : interceptedContent
    });

    // --- STEP 3: HACKER READING TIME ---
    await new Promise(resolve => setTimeout(resolve, 3500));

    // --- STEP 4: MOVE TO SERVER ---
    setSimState(SimulationState.DELIVERED); 
    
    // Travel time to right side
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    // --- STEP 5: REVEAL DATA ON RECEIVER ---
    if (type === PayloadType.LOGIN) {
      setIsLoggedIn(true);
      // Add a welcome message from server
      setReceivedMessages(prev => [...prev, {
        id: 'sys-welcome',
        text: `Welcome, ${username}. Connection established via ${protocol}.`,
        isUser: false,
        timestamp: Date.now()
      }]);
    } else {
      const newMessage = {
        id: Date.now().toString(),
        text: chatInput,
        isUser: true,
        timestamp: Date.now()
      };
      // "Receive" the message on the right side
      setReceivedMessages(prev => [...prev, newMessage]);
      // Clear input
      setChatInput('');
    }

    // Add to sent history (left side) immediately or after? 
    // Usually sender sees it immediately, but for this sim, let's say it confirms on delivery.
    if (type === PayloadType.MESSAGE) {
      setSentMessages(prev => [...prev, {
        id: Date.now().toString(),
        text: chatInput,
        isUser: true,
        timestamp: Date.now()
      }]);
    }
    
    // --- STEP 6: RESET ---
    await new Promise(resolve => setTimeout(resolve, 2000));
    setSimState(SimulationState.IDLE);
    setHackerReaction({ mood: 'waiting', dialogue: '', viewedContent: '' });
    setCurrentPayload(null);
  };

  // Styles for Packet
  const getPacketPosition = () => {
    switch (simState) {
      case SimulationState.IDLE: return '0%';
      case SimulationState.SENDING: return '50%';
      case SimulationState.INTERCEPTED: return '50%';
      case SimulationState.DELIVERED: return '100%';
      default: return '0%';
    }
  };

  const getPacketTransitionDuration = () => {
    switch (simState) {
      case SimulationState.SENDING: return '2000ms';
      case SimulationState.DELIVERED: return '1500ms';
      case SimulationState.IDLE: return '0ms';
      default: return '0ms';
    }
  };

  return (
    <div className="h-screen w-screen bg-slate-950 text-slate-100 font-sans overflow-hidden flex flex-col">
      
      {/* Navbar */}
      <nav className="h-14 border-b border-slate-800 bg-slate-900 flex items-center justify-between px-6 shrink-0 z-50">
        <div className="flex items-center space-x-2">
          <span className="text-xl">🛡️</span>
          <h1 className="text-lg font-bold bg-gradient-to-r from-blue-400 to-indigo-400 bg-clip-text text-transparent">
            CryptoSim <span className="text-slate-500 font-medium text-sm ml-2">Chat Simulator</span>
          </h1>
        </div>
        <div className="flex items-center gap-6">
           <div className="flex items-center gap-2 bg-slate-800 rounded-full px-3 py-1 border border-slate-700">
             <span className="text-xs font-bold text-slate-400 uppercase">Current Protocol:</span>
             <ToggleSwitch 
                value={protocol} 
                onChange={setProtocol} 
                disabled={simState !== SimulationState.IDLE}
              />
           </div>
        </div>
      </nav>

      {/* Main Simulation Area */}
      <main className="flex-1 flex flex-row overflow-hidden relative">
        
        {/* --- LEFT COLUMN: USER (SENDER) --- */}
        <section className="w-80 lg:w-96 bg-slate-900 border-r border-slate-800 flex flex-col z-20 shadow-2xl shrink-0 transition-colors duration-500 relative">
          
          {/* Header */}
          <div className="h-16 border-b border-slate-800 flex items-center px-6 bg-slate-900/50 backdrop-blur">
             <div className="w-8 h-8 rounded-full bg-blue-500 flex items-center justify-center text-white font-bold mr-3">
               U
             </div>
             <div>
               <h2 className="font-bold text-sm text-slate-200">User Device</h2>
               <p className="text-[10px] text-slate-400">{isLoggedIn ? 'Online' : 'Not Connected'}</p>
             </div>
          </div>

          {/* Content Area */}
          <div className="flex-1 p-6 flex flex-col relative overflow-hidden">
            
            {!isLoggedIn ? (
              /* LOGIN FORM */
              <div className="flex flex-col justify-center h-full space-y-6 animate-float">
                <div className="text-center">
                  <div className="inline-block p-3 rounded-full bg-slate-800 mb-4">
                     🔒
                  </div>
                  <h3 className="text-xl font-bold text-white">Welcome Back</h3>
                  <p className="text-sm text-slate-400">Please sign in to continue</p>
                </div>
                
                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-500 mb-1">Username</label>
                    <input 
                      type="text" 
                      value={username}
                      onChange={e => setUsername(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm focus:border-blue-500 outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-500 mb-1 flex justify-between">
                      <span>Password</span>
                      {protocol === Protocol.HTTP && <span className="text-red-500">Warning: Unsafe</span>}
                    </label>
                    <input 
                      type="password" 
                      value={password}
                      onChange={e => setPassword(e.target.value)}
                      className={`w-full bg-slate-950 border rounded-lg px-3 py-2 text-sm outline-none transition-colors
                        ${protocol === Protocol.HTTP ? 'border-red-900/50 focus:border-red-500' : 'border-slate-700 focus:border-blue-500'}
                      `}
                    />
                  </div>
                  <button
                    onClick={() => handleSend(PayloadType.LOGIN)}
                    disabled={simState !== SimulationState.IDLE}
                    className="w-full bg-blue-600 hover:bg-blue-500 text-white font-bold py-2 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {simState === SimulationState.IDLE ? 'Sign In' : 'Authenticating...'}
                  </button>
                </div>
              </div>
            ) : (
              /* CHAT INTERFACE - SENDER SIDE */
              <div className="flex flex-col h-full">
                <div className="flex-1 overflow-y-auto space-y-4 pr-2 custom-scrollbar">
                  {sentMessages.length === 0 && (
                    <div className="text-center text-slate-600 text-xs mt-10">No messages sent yet.</div>
                  )}
                  {sentMessages.map((msg) => (
                    <div key={msg.id} className="flex justify-end">
                      <div className="bg-blue-600 text-white text-sm px-4 py-2 rounded-l-xl rounded-tr-xl max-w-[80%]">
                        {msg.text}
                      </div>
                    </div>
                  ))}
                  <div ref={chatEndRef} />
                </div>
                
                <div className="mt-4 pt-4 border-t border-slate-800">
                  <div className="relative">
                    <input
                      type="text"
                      value={chatInput}
                      onChange={e => setChatInput(e.target.value)}
                      onKeyDown={e => e.key === 'Enter' && handleSend(PayloadType.MESSAGE)}
                      disabled={simState !== SimulationState.IDLE}
                      placeholder="Type a secret message..."
                      className="w-full bg-slate-950 border border-slate-700 rounded-full pl-4 pr-12 py-3 text-sm focus:border-blue-500 outline-none"
                    />
                    <button 
                      onClick={() => handleSend(PayloadType.MESSAGE)}
                      disabled={!chatInput || simState !== SimulationState.IDLE}
                      className="absolute right-1 top-1 bottom-1 w-10 bg-blue-600 hover:bg-blue-500 text-white rounded-full flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                    >
                      ➤
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </section>


        {/* --- CENTER COLUMN: NETWORK --- */}
        <section className="flex-1 flex flex-col relative bg-slate-950">
          
          {/* Top Half: Horizontal Pipe */}
          <div className="h-1/3 w-full flex items-center justify-center relative">
            
             {/* Background Grid */}
             <div className="absolute inset-0 opacity-20" style={{ backgroundImage: 'radial-gradient(#334155 1px, transparent 1px)', backgroundSize: '20px 20px' }}></div>

            {/* The Physical Pipe */}
            <div className="w-full h-12 bg-slate-900 border-y border-slate-800 relative flex items-center justify-center shadow-inner">
               
               {/* Data Flow Animation inside pipe */}
               <div className={`absolute inset-0 w-full h-full opacity-10 ${simState !== SimulationState.IDLE ? 'animate-flow' : ''}`}
                 style={{ backgroundImage: 'repeating-linear-gradient(-45deg, transparent, transparent 10px, #ffffff 10px, #ffffff 20px)' }}>
               </div>

               {/* Center Tap Hole */}
               <div className="absolute w-16 h-16 bg-slate-950 border-2 border-slate-700 rounded-full z-10 flex items-center justify-center">
                  <div className={`w-6 h-6 rounded-full transition-colors duration-300 ${simState === SimulationState.INTERCEPTED ? 'bg-red-500 shadow-[0_0_15px_rgba(239,68,68,1)]' : 'bg-slate-800'}`}></div>
               </div>

               {/* The Moving Packet */}
               <div 
                  className={`
                    absolute top-1/2 left-0 z-20 transition-all ease-linear will-change-transform
                    ${simState === SimulationState.INTERCEPTED ? 'cursor-pointer hover:scale-125 hover:rotate-12 duration-300' : ''}
                  `}
                  style={{
                    left: getPacketPosition(),
                    transitionDuration: getPacketTransitionDuration(),
                    transform: `translate(-50%, -50%)` 
                  }}
               >
                 <div className={`
                    w-14 h-14 rounded-xl border-2 shadow-2xl flex items-center justify-center bg-slate-900
                    ${protocol === Protocol.HTTP ? 'border-red-500 text-red-500' : 'border-green-500 text-green-500'}
                    ${simState === SimulationState.INTERCEPTED ? 'shadow-[0_0_30px_rgba(239,68,68,0.4)]' : ''}
                 `}>
                    {/* Icon changes based on payload type */}
                    <span className="text-2xl">
                      {currentPayload?.type === PayloadType.LOGIN ? '🔑' : (protocol === Protocol.HTTP ? '🔓' : '🔒')}
                    </span>
                 </div>
                 {/* Label below packet */}
                 {simState !== SimulationState.IDLE && (
                   <div className="absolute top-full mt-2 left-1/2 -translate-x-1/2 whitespace-nowrap text-[10px] font-mono bg-black/50 px-2 rounded text-slate-300">
                      {protocol} PACKET
                   </div>
                 )}
               </div>
            </div>

            {/* Tap Wire */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 w-0.5 h-full bg-slate-800 z-0 mt-6">
              <div className={`w-full h-full bg-red-500 transition-all duration-200 ${simState === SimulationState.INTERCEPTED ? 'opacity-100 animate-pulse' : 'opacity-0'}`}></div>
            </div>
          </div>

          {/* Bottom Half: Hacker Lair */}
          <div className="flex-1 w-full bg-slate-950 relative flex flex-col items-center pt-4">
             {/* Hacker Terminal */}
            <div className="w-full max-w-2xl px-8 h-full pb-8 flex flex-col">
               <div className="text-center mb-2 animate-pulse">
                  <span className="text-[10px] tracking-[0.2em] font-mono text-red-500 uppercase">
                    Interceptor Node Active
                  </span>
               </div>
               <div className="flex-1 relative">
                  <HackerTerminal 
                    reaction={hackerReaction} 
                    isAnimating={simState === SimulationState.INTERCEPTED} 
                  />
               </div>
            </div>
          </div>

        </section>


        {/* --- RIGHT COLUMN: SERVER/RECEIVER --- */}
        <section className="w-80 lg:w-96 bg-slate-900 border-l border-slate-800 flex flex-col z-20 shadow-2xl shrink-0">
          
           {/* Header */}
           <div className="h-16 border-b border-slate-800 flex items-center justify-between px-6 bg-slate-900/50 backdrop-blur">
             <div>
               <h2 className="font-bold text-sm text-slate-200 text-right">
                 {isLoggedIn ? "Friend's Phone" : "Auth Server"}
               </h2>
               <p className="text-[10px] text-slate-400 text-right">Destination</p>
             </div>
             <div className="w-8 h-8 rounded-full bg-indigo-500 flex items-center justify-center text-white font-bold ml-3">
               {isLoggedIn ? 'F' : 'S'}
             </div>
          </div>

          {/* Receiver Content */}
          <div className="flex-1 bg-slate-900/50 p-6 overflow-y-auto custom-scrollbar flex flex-col">
            
            {/* If not logged in, show Server Log style */}
            {!isLoggedIn ? (
               <div className="flex-1 flex flex-col justify-end space-y-2 font-mono text-xs">
                  <div className="text-slate-500 opacity-50">System initialized...</div>
                  <div className="text-slate-500 opacity-50">Listening on port 443/80...</div>
                  {simState === SimulationState.DELIVERED && currentPayload?.type === PayloadType.LOGIN && (
                    <div className="text-yellow-400 animate-pulse">Processing authentication request...</div>
                  )}
               </div>
            ) : (
              /* Chat Interface - Receiver Side */
              <div className="flex-1 flex flex-col space-y-4">
                 {receivedMessages.map((msg, idx) => (
                    <div key={idx} className={`flex ${msg.isUser ? 'justify-start' : 'justify-center my-4'}`}>
                      {msg.isUser ? (
                        <div className="flex items-end gap-2">
                           <div className="w-6 h-6 rounded-full bg-blue-500 text-[10px] flex items-center justify-center text-white">U</div>
                           <div className="bg-slate-700 text-slate-200 text-sm px-4 py-2 rounded-r-xl rounded-tl-xl max-w-[85%]">
                              {msg.text}
                           </div>
                        </div>
                      ) : (
                        <div className="bg-slate-800/50 border border-slate-700 text-slate-400 text-xs py-1 px-3 rounded-full">
                           {msg.text}
                        </div>
                      )}
                    </div>
                 ))}
                 
                 {/* Visual indicator for "Typing" or "Receiving" */}
                 {simState === SimulationState.DELIVERED && currentPayload?.type === PayloadType.MESSAGE && (
                   <div className="flex justify-start animate-pulse">
                      <div className="bg-slate-800 text-slate-400 text-xs px-4 py-2 rounded-xl">
                        Incoming message...
                      </div>
                   </div>
                 )}
              </div>
            )}

          </div>
        </section>

      </main>
    </div>
  );
};

export default App;