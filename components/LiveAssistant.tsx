import React, { useEffect, useState, useRef } from 'react';
import { Mic, MicOff, X, AudioWaveform, Volume2 } from 'lucide-react';
import { GoogleGenAI, LiveServerMessage, Modality } from '@google/genai';

interface LiveAssistantProps {
  onClose: () => void;
}

const LiveAssistant: React.FC<LiveAssistantProps> = ({ onClose }) => {
  const [isActive, setIsActive] = useState(false);
  const [status, setStatus] = useState<'DISCONNECTED' | 'CONNECTING' | 'CONNECTED'>('DISCONNECTED');
  const [volume, setVolume] = useState(0);

  // Refs for audio handling to persist across renders
  const audioContextRef = useRef<AudioContext | null>(null);
  const inputSourceRef = useRef<MediaStreamAudioSourceNode | null>(null);
  const processorRef = useRef<ScriptProcessorNode | null>(null);
  const sessionRef = useRef<any>(null); // To hold the live session
  const streamRef = useRef<MediaStream | null>(null);
  const nextStartTimeRef = useRef<number>(0);
  const sourcesRef = useRef<Set<AudioBufferSourceNode>>(new Set());

  // Encoding helpers
  const encode = (bytes: Uint8Array) => {
    let binary = '';
    const len = bytes.byteLength;
    for (let i = 0; i < len; i++) {
      binary += String.fromCharCode(bytes[i]);
    }
    return btoa(binary);
  };

  const decode = (base64: string) => {
    const binaryString = atob(base64);
    const len = binaryString.length;
    const bytes = new Uint8Array(len);
    for (let i = 0; i < len; i++) {
      bytes[i] = binaryString.charCodeAt(i);
    }
    return bytes;
  };

  const decodeAudioData = async (
    data: Uint8Array,
    ctx: AudioContext,
    sampleRate: number = 24000,
    numChannels: number = 1,
  ): Promise<AudioBuffer> => {
    const dataInt16 = new Int16Array(data.buffer);
    const frameCount = dataInt16.length / numChannels;
    const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);

    for (let channel = 0; channel < numChannels; channel++) {
      const channelData = buffer.getChannelData(channel);
      for (let i = 0; i < frameCount; i++) {
        channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
      }
    }
    return buffer;
  };

  const createBlob = (data: Float32Array) => {
    const l = data.length;
    const int16 = new Int16Array(l);
    for (let i = 0; i < l; i++) {
      int16[i] = data[i] * 32768;
    }
    return {
      data: encode(new Uint8Array(int16.buffer)),
      mimeType: 'audio/pcm;rate=16000',
    };
  };

  const startSession = async () => {
    setStatus('CONNECTING');
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      
      // Initialize Audio Contexts
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      audioContextRef.current = new AudioCtx({ sampleRate: 24000 }); // Output rate
      const inputCtx = new AudioCtx({ sampleRate: 16000 }); // Input rate

      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;

      const sessionPromise = ai.live.connect({
        model: 'gemini-2.5-flash-native-audio-preview-09-2025',
        callbacks: {
          onopen: () => {
            console.log('Live Session Opened');
            setStatus('CONNECTED');
            setIsActive(true);

            // Setup Audio Input Stream
            const source = inputCtx.createMediaStreamSource(stream);
            inputSourceRef.current = source;
            
            const processor = inputCtx.createScriptProcessor(4096, 1, 1);
            processorRef.current = processor;

            processor.onaudioprocess = (e) => {
              const inputData = e.inputBuffer.getChannelData(0);
              
              // Calculate volume for visualizer
              let sum = 0;
              for(let i=0; i<inputData.length; i++) sum += inputData[i] * inputData[i];
              setVolume(Math.sqrt(sum / inputData.length) * 100);

              const pcmBlob = createBlob(inputData);
              sessionPromise.then(session => {
                session.sendRealtimeInput({ media: pcmBlob });
              });
            };

            source.connect(processor);
            processor.connect(inputCtx.destination);
          },
          onmessage: async (msg: LiveServerMessage) => {
            const base64Audio = msg.serverContent?.modelTurn?.parts?.[0]?.inlineData?.data;
            if (base64Audio && audioContextRef.current) {
               const ctx = audioContextRef.current;
               nextStartTimeRef.current = Math.max(nextStartTimeRef.current, ctx.currentTime);
               
               const audioBuffer = await decodeAudioData(
                 decode(base64Audio),
                 ctx
               );

               const source = ctx.createBufferSource();
               source.buffer = audioBuffer;
               source.connect(ctx.destination);
               source.addEventListener('ended', () => {
                 sourcesRef.current.delete(source);
               });
               source.start(nextStartTimeRef.current);
               nextStartTimeRef.current += audioBuffer.duration;
               sourcesRef.current.add(source);
            }

            if (msg.serverContent?.interrupted) {
               sourcesRef.current.forEach(s => s.stop());
               sourcesRef.current.clear();
               nextStartTimeRef.current = 0;
            }
          },
          onclose: () => {
             console.log('Live Session Closed');
             stopSession();
          },
          onerror: (err) => {
             console.error('Live Session Error', err);
             stopSession();
          }
        },
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: {
            voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Zephyr' } }
          },
          systemInstruction: "You are Crave's friendly AI food guide. Keep responses short, punchy, and helpful. You help people find great places to eat.",
        }
      });
      
      // @ts-ignore
      sessionRef.current = sessionPromise;

    } catch (e) {
      console.error("Failed to connect live session", e);
      setStatus('DISCONNECTED');
    }
  };

  const stopSession = () => {
    // Stop Audio Tracks
    streamRef.current?.getTracks().forEach(t => t.stop());
    
    // Disconnect Nodes
    processorRef.current?.disconnect();
    inputSourceRef.current?.disconnect();
    
    // Close Contexts
    if (audioContextRef.current?.state !== 'closed') {
      audioContextRef.current?.close();
    }

    // Attempt to close session if exposed, otherwise rely on garbage collection and disconnect
    // sessionRef.current?.then((s: any) => s.close && s.close());

    setIsActive(false);
    setStatus('DISCONNECTED');
    setVolume(0);
  };

  useEffect(() => {
    // Auto-connect on mount
    startSession();
    return () => {
      stopSession();
    };
  }, []);

  return (
    <div className="fixed bottom-6 left-6 z-[90] animate-fade-in-up">
      <div className="bg-slate-900 border border-lime-400/30 rounded-3xl shadow-2xl p-6 w-80 flex flex-col items-center relative overflow-hidden">
        
        <button 
          onClick={onClose}
          className="absolute top-4 right-4 text-slate-500 hover:text-white"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="mb-6 mt-2 relative">
           {/* Visualizer Halo */}
           <div 
             className="absolute inset-0 bg-lime-400/30 rounded-full blur-xl transition-all duration-100"
             style={{ transform: `scale(${1 + volume/10})` }}
           />
           <div className={`w-20 h-20 rounded-full flex items-center justify-center relative z-10 transition-colors ${status === 'CONNECTED' ? 'bg-lime-400 text-slate-900' : 'bg-slate-800 text-slate-500'}`}>
              {status === 'CONNECTING' ? (
                 <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-slate-900" />
              ) : (
                 <Mic className="w-8 h-8" />
              )}
           </div>
        </div>

        <div className="text-center space-y-1">
          <h3 className="text-white font-bold text-lg">Crave Assistant</h3>
          <p className="text-slate-400 text-sm">
             {status === 'CONNECTING' && "Connecting..."}
             {status === 'CONNECTED' && "Listening..."}
             {status === 'DISCONNECTED' && "Disconnected"}
          </p>
        </div>

        {status === 'CONNECTED' && (
           <div className="flex gap-1 h-8 items-center mt-6">
              {[...Array(5)].map((_, i) => (
                <div 
                  key={i} 
                  className="w-1 bg-lime-400 rounded-full transition-all duration-75"
                  style={{ 
                    height: `${Math.max(20, Math.random() * volume * 3)}%`,
                    opacity: 0.5 + (volume/100) 
                  }}
                />
              ))}
           </div>
        )}

        <button 
           onClick={isActive ? stopSession : startSession}
           className={`mt-6 w-full py-3 rounded-xl font-bold text-sm transition-colors ${isActive ? 'bg-red-500/10 text-red-400 hover:bg-red-500/20' : 'bg-lime-400 text-slate-900 hover:bg-lime-300'}`}
        >
          {isActive ? 'End Conversation' : 'Start Talking'}
        </button>

      </div>
    </div>
  );
};

export default LiveAssistant;
