import { GoogleGenAI, LiveServerMessage, Modality } from "@google/genai";
import { SYSTEM_PROMPT } from "../constants";

// Audio configuration constants
const INPUT_SAMPLE_RATE = 16000;
const OUTPUT_SAMPLE_RATE = 24000;
const MODEL_NAME = 'gemini-2.5-flash-native-audio-preview-09-2025';

export class LiveClient {
  private client: GoogleGenAI;
  private session: any = null; // Session type isn't fully exported yet in all versions, using any for safety
  private inputContext: AudioContext | null = null;
  private outputContext: AudioContext | null = null;
  private inputSource: MediaStreamAudioSourceNode | null = null;
  private processor: ScriptProcessorNode | null = null;
  private outputNode: AudioDestinationNode | null = null;
  private nextStartTime: number = 0;
  private sources: Set<AudioBufferSourceNode> = new Set();
  
  public onConnect?: () => void;
  public onDisconnect?: () => void;
  public onError?: (error: any) => void;
  public onAudioLevel?: (level: number) => void; // For visualizer

  constructor() {
    this.client = new GoogleGenAI({ apiKey: process.env.API_KEY });
  }

  async connect() {
    try {
      // 1. Initialize Audio Contexts
      this.inputContext = new (window.AudioContext || (window as any).webkitAudioContext)({
        sampleRate: INPUT_SAMPLE_RATE
      });
      this.outputContext = new (window.AudioContext || (window as any).webkitAudioContext)({
        sampleRate: OUTPUT_SAMPLE_RATE
      });

      // 2. Setup Output Chain
      this.outputNode = this.outputContext.destination;

      // 3. Connect to Gemini Live
      const sessionPromise = this.client.live.connect({
        model: MODEL_NAME,
        config: {
          responseModalities: [Modality.AUDIO],
          systemInstruction: SYSTEM_PROMPT,
          speechConfig: {
            voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Kore' } },
          },
        },
        callbacks: {
          onopen: () => {
            console.log("Gemini Live Connected");
            this.onConnect?.();
            this.startAudioInput(sessionPromise);
          },
          onmessage: (message: LiveServerMessage) => {
            this.handleServerMessage(message);
          },
          onclose: () => {
            console.log("Gemini Live Closed");
            this.disconnect();
          },
          onerror: (err) => {
            console.error("Gemini Live Error", err);
            this.onError?.(err);
          }
        }
      });
      
      this.session = sessionPromise;

    } catch (error) {
      console.error("Connection failed", error);
      this.onError?.(error);
      this.disconnect();
    }
  }

  private async startAudioInput(sessionPromise: Promise<any>) {
    if (!this.inputContext) return;

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      this.inputSource = this.inputContext.createMediaStreamSource(stream);
      
      // Use ScriptProcessor for raw PCM access (Standard for this API demo)
      this.processor = this.inputContext.createScriptProcessor(4096, 1, 1);
      
      this.processor.onaudioprocess = (e) => {
        const inputData = e.inputBuffer.getChannelData(0);
        
        // Calculate volume for visualizer
        let sum = 0;
        for (let i = 0; i < inputData.length; i++) {
            sum += inputData[i] * inputData[i];
        }
        const rms = Math.sqrt(sum / inputData.length);
        this.onAudioLevel?.(rms);

        // Convert to PCM and send
        const pcmData = this.float32ToPCM16(inputData);
        const base64Data = this.arrayBufferToBase64(pcmData.buffer);

        sessionPromise.then((session) => {
            session.sendRealtimeInput({
                media: {
                    mimeType: "audio/pcm;rate=16000",
                    data: base64Data
                }
            });
        });
      };

      this.inputSource.connect(this.processor);
      this.processor.connect(this.inputContext.destination);

    } catch (err) {
      console.error("Microphone access denied", err);
      this.onError?.(err);
    }
  }

  private async handleServerMessage(message: LiveServerMessage) {
    const serverContent = message.serverContent;
    
    // Handle Audio Output
    if (serverContent?.modelTurn?.parts?.[0]?.inlineData) {
      const base64String = serverContent.modelTurn.parts[0].inlineData.data;
      if (base64String && this.outputContext) {
        const audioData = this.base64ToArrayBuffer(base64String);
        const audioBuffer = await this.pcm16ToAudioBuffer(audioData, this.outputContext);
        this.playAudioBuffer(audioBuffer);
      }
    }

    // Handle Interruption
    if (serverContent?.interrupted) {
      this.stopAllAudio();
    }
  }

  private playAudioBuffer(buffer: AudioBuffer) {
    if (!this.outputContext) return;

    // Ensure strict timing for gapless playback
    const currentTime = this.outputContext.currentTime;
    if (this.nextStartTime < currentTime) {
      this.nextStartTime = currentTime;
    }

    const source = this.outputContext.createBufferSource();
    source.buffer = buffer;
    source.connect(this.outputContext.destination);
    
    source.start(this.nextStartTime);
    this.nextStartTime += buffer.duration;
    
    this.sources.add(source);
    source.onended = () => this.sources.delete(source);
  }

  private stopAllAudio() {
    this.sources.forEach(source => {
      try { source.stop(); } catch (e) {}
    });
    this.sources.clear();
    this.nextStartTime = 0;
  }

  disconnect() {
    this.stopAllAudio();
    
    // Close Session
    if (this.session) {
        this.session.then((s: any) => s.close?.()); // Use optional chaining in case close isn't defined
        this.session = null;
    }

    // Cleanup Input
    if (this.inputSource) {
        this.inputSource.disconnect();
        this.inputSource = null;
    }
    if (this.processor) {
        this.processor.disconnect();
        this.processor = null;
    }
    if (this.inputContext) {
        this.inputContext.close();
        this.inputContext = null;
    }

    // Cleanup Output
    if (this.outputContext) {
        this.outputContext.close();
        this.outputContext = null;
    }

    this.onDisconnect?.();
  }

  // --- Helpers ---

  private float32ToPCM16(float32: Float32Array): Int16Array {
    const int16 = new Int16Array(float32.length);
    for (let i = 0; i < float32.length; i++) {
      const s = Math.max(-1, Math.min(1, float32[i]));
      int16[i] = s < 0 ? s * 0x8000 : s * 0x7FFF;
    }
    return int16;
  }

  private async pcm16ToAudioBuffer(pcmData: ArrayBuffer, context: AudioContext): Promise<AudioBuffer> {
     const int16 = new Int16Array(pcmData);
     const float32 = new Float32Array(int16.length);
     for (let i = 0; i < int16.length; i++) {
         float32[i] = int16[i] / 32768.0;
     }
     
     const buffer = context.createBuffer(1, float32.length, OUTPUT_SAMPLE_RATE);
     buffer.getChannelData(0).set(float32);
     return buffer;
  }

  private arrayBufferToBase64(buffer: ArrayBuffer): string {
    let binary = '';
    const bytes = new Uint8Array(buffer);
    const len = bytes.byteLength;
    for (let i = 0; i < len; i++) {
      binary += String.fromCharCode(bytes[i]);
    }
    return btoa(binary);
  }

  private base64ToArrayBuffer(base64: string): ArrayBuffer {
    const binaryString = atob(base64);
    const len = binaryString.length;
    const bytes = new Uint8Array(len);
    for (let i = 0; i < len; i++) {
      bytes[i] = binaryString.charCodeAt(i);
    }
    return bytes.buffer;
  }
}