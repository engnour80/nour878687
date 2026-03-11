import { useState, useRef, useEffect } from 'react';
import { Mic, MicOff, Loader2, MessageSquare } from 'lucide-react';
import { GoogleGenAI, LiveServerMessage, Modality } from '@google/genai';
import { motion, AnimatePresence } from 'motion/react';

export default function LiveAssistant() {
  const [isOpen, setIsOpen] = useState(false);
  const [isConnecting, setIsConnecting] = useState(false);
  const [isConnected, setIsConnected] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const sessionRef = useRef<any>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const sourceRef = useRef<MediaStreamAudioSourceNode | null>(null);
  const processorRef = useRef<ScriptProcessorNode | null>(null);
  const playbackQueueRef = useRef<Float32Array[]>([]);
  const isPlayingRef = useRef(false);
  const nextPlayTimeRef = useRef(0);

  const initAudioContext = () => {
    if (!audioContextRef.current) {
      audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({
        sampleRate: 24000, // Gemini Live API expects 24kHz or 16kHz, output is usually 24kHz
      });
    }
    if (audioContextRef.current.state === 'suspended') {
      audioContextRef.current.resume();
    }
  };

  const playNextAudioChunk = () => {
    if (!audioContextRef.current || playbackQueueRef.current.length === 0) {
      isPlayingRef.current = false;
      setIsSpeaking(false);
      return;
    }

    isPlayingRef.current = true;
    setIsSpeaking(true);
    const audioData = playbackQueueRef.current.shift()!;
    
    const audioBuffer = audioContextRef.current.createBuffer(1, audioData.length, 24000);
    audioBuffer.getChannelData(0).set(audioData);

    const source = audioContextRef.current.createBufferSource();
    source.buffer = audioBuffer;
    source.connect(audioContextRef.current.destination);

    const currentTime = audioContextRef.current.currentTime;
    const startTime = Math.max(currentTime, nextPlayTimeRef.current);
    
    source.start(startTime);
    nextPlayTimeRef.current = startTime + audioBuffer.duration;

    source.onended = () => {
      playNextAudioChunk();
    };
  };

  const base64ToFloat32Array = (base64: string) => {
    const binaryString = window.atob(base64);
    const len = binaryString.length;
    const bytes = new Uint8Array(len);
    for (let i = 0; i < len; i++) {
        bytes[i] = binaryString.charCodeAt(i);
    }
    // Convert PCM16 to Float32
    const int16Array = new Int16Array(bytes.buffer);
    const float32Array = new Float32Array(int16Array.length);
    for (let i = 0; i < int16Array.length; i++) {
        float32Array[i] = int16Array[i] / 32768.0;
    }
    return float32Array;
  };

  const float32ToInt16Base64 = (float32Array: Float32Array) => {
    const int16Array = new Int16Array(float32Array.length);
    for (let i = 0; i < float32Array.length; i++) {
      const s = Math.max(-1, Math.min(1, float32Array[i]));
      int16Array[i] = s < 0 ? s * 0x8000 : s * 0x7FFF;
    }
    const uint8Array = new Uint8Array(int16Array.buffer);
    let binary = '';
    for (let i = 0; i < uint8Array.length; i++) {
      binary += String.fromCharCode(uint8Array[i]);
    }
    return window.btoa(binary);
  };

  const connect = async () => {
    try {
      setIsConnecting(true);
      setError(null);
      initAudioContext();

      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey) {
        throw new Error('مفتاح API غير متوفر');
      }

      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;

      const ai = new GoogleGenAI({ apiKey });
      
      const sessionPromise = ai.live.connect({
        model: "gemini-2.5-flash-native-audio-preview-09-2025",
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: {
            voiceConfig: { prebuiltVoiceConfig: { voiceName: "Zephyr" } },
          },
          systemInstruction: "أنت مرشد صوتي ذكي لمعرض 'عدسة السلام' الطلابي. المعرض يهدف للتوعية بمخاطر التطرف العنيف وتأثيره على المجتمع. تحدث باللغة العربية الفصحى أو بلهجة بيضاء مفهومة. كن هادئاً، داعماً، ومثقفاً. أجب عن أسئلة الزوار حول المعرض، أو حول مفهوم التطرف العنيف وكيفية محاربته بالفن والسلام. إجاباتك يجب أن تكون قصيرة ومباشرة.",
        },
        callbacks: {
          onopen: () => {
            setIsConnected(true);
            setIsConnecting(false);
            
            // Setup audio recording
            if (audioContextRef.current && streamRef.current) {
              sourceRef.current = audioContextRef.current.createMediaStreamSource(streamRef.current);
              // Use ScriptProcessor for raw PCM access (deprecated but reliable for raw PCM in browsers without AudioWorklet setup)
              processorRef.current = audioContextRef.current.createScriptProcessor(4096, 1, 1);
              
              sourceRef.current.connect(processorRef.current);
              processorRef.current.connect(audioContextRef.current.destination);
              
              processorRef.current.onaudioprocess = (e) => {
                const inputData = e.inputBuffer.getChannelData(0);
                const base64Data = float32ToInt16Base64(inputData);
                
                sessionPromise.then(session => {
                  session.sendRealtimeInput({
                    media: { data: base64Data, mimeType: `audio/pcm;rate=${audioContextRef.current?.sampleRate || 16000}` }
                  });
                });
              };
            }
          },
          onmessage: (message: LiveServerMessage) => {
            if (message.serverContent?.interrupted) {
              playbackQueueRef.current = [];
              nextPlayTimeRef.current = 0;
              isPlayingRef.current = false;
              setIsSpeaking(false);
            }

            const base64Audio = message.serverContent?.modelTurn?.parts[0]?.inlineData?.data;
            if (base64Audio) {
              const audioData = base64ToFloat32Array(base64Audio);
              playbackQueueRef.current.push(audioData);
              if (!isPlayingRef.current) {
                nextPlayTimeRef.current = audioContextRef.current?.currentTime || 0;
                playNextAudioChunk();
              }
            }
          },
          onclose: () => {
            disconnect();
          },
          onerror: (err) => {
            console.error("Live API Error:", err);
            setError("حدث خطأ في الاتصال");
            disconnect();
          }
        }
      });

      sessionRef.current = sessionPromise;

    } catch (err: any) {
      console.error(err);
      setError(err.message || "فشل في الوصول للميكروفون");
      setIsConnecting(false);
      disconnect();
    }
  };

  const disconnect = () => {
    if (processorRef.current) {
      processorRef.current.disconnect();
      processorRef.current = null;
    }
    if (sourceRef.current) {
      sourceRef.current.disconnect();
      sourceRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    if (sessionRef.current) {
      sessionRef.current.then((session: any) => session.close()).catch(() => {});
      sessionRef.current = null;
    }
    
    playbackQueueRef.current = [];
    isPlayingRef.current = false;
    setIsConnected(false);
    setIsConnecting(false);
    setIsSpeaking(false);
  };

  const toggleConnection = () => {
    if (isConnected || isConnecting) {
      disconnect();
    } else {
      connect();
    }
  };

  return (
    <div className="fixed bottom-6 left-6 z-50">
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.9 }}
            className="mb-4 bg-white rounded-2xl shadow-xl border border-slate-100 p-4 w-72"
          >
            <div className="flex justify-between items-center mb-3">
              <h3 className="font-bold text-slate-800">المرشد الصوتي الذكي</h3>
              <button onClick={() => setIsOpen(false)} className="text-slate-400 hover:text-slate-600">
                &times;
              </button>
            </div>
            
            <p className="text-sm text-slate-600 mb-4">
              تحدث معي واسألني عن المعرض، أو عن كيفية محاربة التطرف العنيف من خلال الفن.
            </p>

            {error && (
              <div className="text-xs text-red-500 mb-3 p-2 bg-red-50 rounded">
                {error}
              </div>
            )}

            <button
              onClick={toggleConnection}
              disabled={isConnecting}
              className={`w-full py-3 rounded-xl flex items-center justify-center gap-2 font-medium transition-all ${
                isConnected 
                  ? 'bg-red-50 text-red-600 hover:bg-red-100' 
                  : 'bg-emerald-600 text-white hover:bg-emerald-700'
              }`}
            >
              {isConnecting ? (
                <><Loader2 className="w-5 h-5 animate-spin" /> جاري الاتصال...</>
              ) : isConnected ? (
                <><MicOff className="w-5 h-5" /> إنهاء المحادثة</>
              ) : (
                <><Mic className="w-5 h-5" /> ابدأ التحدث</>
              )}
            </button>
            
            {isConnected && (
              <div className="mt-4 flex justify-center">
                <div className="flex gap-1 items-center h-8">
                  {[1, 2, 3, 4, 5].map((i) => (
                    <motion.div
                      key={i}
                      animate={{ 
                        height: isSpeaking ? [8, 24, 8] : 8,
                        opacity: isSpeaking ? 1 : 0.5
                      }}
                      transition={{ 
                        repeat: Infinity, 
                        duration: 0.8, 
                        delay: i * 0.1 
                      }}
                      className="w-1.5 bg-emerald-500 rounded-full"
                    />
                  ))}
                </div>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`w-14 h-14 rounded-full shadow-lg flex items-center justify-center transition-all hover:scale-105 ${
          isConnected ? 'bg-emerald-600 text-white animate-pulse' : 'bg-white text-emerald-600 border border-emerald-100'
        }`}
      >
        {isConnected ? <Mic className="w-6 h-6" /> : <MessageSquare className="w-6 h-6" />}
      </button>
    </div>
  );
}
