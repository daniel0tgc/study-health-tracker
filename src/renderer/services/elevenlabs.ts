/**
 * ElevenLabs Text-to-Speech API Client
 */

export interface ElevenLabsConfig {
  apiKey: string;
  voiceId: string;
  modelId?: string;
}

export class ElevenLabsClient {
  private apiKey: string;
  private voiceId: string;
  private modelId: string;
  private baseUrl = 'https://api.elevenlabs.io/v1';

  constructor(config: ElevenLabsConfig) {
    this.apiKey = config.apiKey;
    this.voiceId = config.voiceId;
    this.modelId = config.modelId || 'eleven_monolingual_v1';
  }

  /**
   * Convert text to speech and return audio URL or blob
   */
  async textToSpeech(text: string): Promise<Blob> {
    if (!this.apiKey) {
      throw new Error('ElevenLabs API key not configured');
    }

    const url = `${this.baseUrl}/text-to-speech/${this.voiceId}`;

    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Accept': 'audio/mpeg',
        'Content-Type': 'application/json',
        'xi-api-key': this.apiKey,
      },
      body: JSON.stringify({
        text,
        model_id: this.modelId,
        voice_settings: {
          stability: 0.5,
          similarity_boost: 0.75,
        },
      }),
    });

    if (!response.ok) {
      const error = await response.text();
      throw new Error(`ElevenLabs API error: ${response.status} - ${error}`);
    }

    return await response.blob();
  }

  /**
   * Play audio from blob
   */
  async playAudio(audioBlob: Blob): Promise<void> {
    const audioUrl = URL.createObjectURL(audioBlob);
    const audio = new Audio(audioUrl);

    return new Promise((resolve, reject) => {
      audio.onended = () => {
        URL.revokeObjectURL(audioUrl);
        resolve();
      };
      audio.onerror = (error) => {
        URL.revokeObjectURL(audioUrl);
        reject(error);
      };
      audio.play().catch(reject);
    });
  }

  /**
   * Speak text directly
   */
  async speak(text: string): Promise<void> {
    try {
      const audioBlob = await this.textToSpeech(text);
      await this.playAudio(audioBlob);
    } catch (error) {
      console.error('Error speaking text:', error);
      // Fallback to browser TTS if ElevenLabs fails
      this.fallbackTTS(text);
    }
  }

  /**
   * Fallback to browser Text-to-Speech API
   */
  private fallbackTTS(text: string): void {
    if ('speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 0.9;
      utterance.pitch = 1;
      utterance.volume = 1;
      speechSynthesis.speak(utterance);
    } else {
      console.warn('Speech synthesis not available');
    }
  }

  /**
   * Update configuration
   */
  updateConfig(config: Partial<ElevenLabsConfig>): void {
    if (config.apiKey) this.apiKey = config.apiKey;
    if (config.voiceId) this.voiceId = config.voiceId;
    if (config.modelId) this.modelId = config.modelId;
  }
}
