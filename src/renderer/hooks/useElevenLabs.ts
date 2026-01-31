import { useEffect, useRef, useCallback } from 'react';
import { useSessionStore, AnalysisConclusion } from '../store/sessionStore';
import { ElevenLabsClient } from '../services/elevenlabs';

declare global {
  interface Window {
    electronAPI: {
      getSettings: () => Promise<any>;
    };
  }
}

let elevenLabsClient: ElevenLabsClient | null = null;
let isSpeaking = false;
const messageQueue: string[] = [];

/**
 * Initialize ElevenLabs client from settings
 */
async function initializeClient(): Promise<ElevenLabsClient | null> {
  if (!window.electronAPI) {
    return null;
  }

  try {
    const settings = await window.electronAPI.getSettings();
    if (settings.elevenLabsApiKey && settings.elevenLabsVoiceId) {
      elevenLabsClient = new ElevenLabsClient({
        apiKey: settings.elevenLabsApiKey,
        voiceId: settings.elevenLabsVoiceId,
      });
      return elevenLabsClient;
    }
  } catch (error) {
    console.error('Error initializing ElevenLabs client:', error);
  }
  return null;
}

/**
 * Process message queue
 */
async function processQueue(): Promise<void> {
  if (isSpeaking || messageQueue.length === 0) {
    return;
  }

  if (!elevenLabsClient) {
    const client = await initializeClient();
    if (!client) {
      // Remove message from queue if client not available
      messageQueue.shift();
      return;
    }
  }

  isSpeaking = true;
  const message = messageQueue.shift();

  if (message && elevenLabsClient) {
    try {
      await elevenLabsClient.speak(message);
    } catch (error) {
      console.error('Error speaking message:', error);
    } finally {
      isSpeaking = false;
      // Process next message
      setTimeout(processQueue, 500);
    }
  } else {
    isSpeaking = false;
  }
}

export function useElevenLabs() {
  const { conclusions } = useSessionStore();
  const lastConclusionRef = useRef<string | null>(null);

  // Initialize client on mount
  useEffect(() => {
    initializeClient();
  }, []);

  // Speak new conclusions
  useEffect(() => {
    if (conclusions.length === 0) {
      return;
    }

    const latestConclusion = conclusions[conclusions.length - 1];
    const conclusionKey = `${latestConclusion.timestamp}-${latestConclusion.message}`;

    // Don't speak the same conclusion twice
    if (lastConclusionRef.current === conclusionKey) {
      return;
    }

    lastConclusionRef.current = conclusionKey;
    messageQueue.push(latestConclusion.message);
    processQueue();
  }, [conclusions]);

  const speak = useCallback(async (text: string) => {
    if (!elevenLabsClient) {
      const client = await initializeClient();
      if (!client) {
        console.warn('ElevenLabs not configured, using fallback');
        // Use browser TTS as fallback
        if ('speechSynthesis' in window) {
          const utterance = new SpeechSynthesisUtterance(text);
          speechSynthesis.speak(utterance);
        }
        return;
      }
    }

    if (elevenLabsClient) {
      messageQueue.push(text);
      processQueue();
    }
  }, []);

  return { speak };
}
