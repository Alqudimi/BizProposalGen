import { useCallback, useRef } from 'react';
import type { SoundType } from '@shared/schema';

interface SoundConfig {
  enabled: boolean;
  volume: number;
}

export const useSound = (config: SoundConfig = { enabled: true, volume: 0.3 }) => {
  const audioContextRef = useRef<AudioContext | null>(null);
  const soundsRef = useRef<Map<SoundType, AudioBuffer>>(new Map());

  const initAudioContext = useCallback(() => {
    if (!audioContextRef.current) {
      audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
    }
    return audioContextRef.current;
  }, []);

  const createSoundBuffer = useCallback((type: SoundType): AudioBuffer => {
    const audioContext = initAudioContext();
    const sampleRate = audioContext.sampleRate;
    let buffer: AudioBuffer;

    switch (type) {
      case 'message':
        // نغمة رسالة جديدة - نغمة لطيفة ومرتفعة
        buffer = audioContext.createBuffer(1, sampleRate * 0.3, sampleRate);
        const messageData = buffer.getChannelData(0);
        for (let i = 0; i < messageData.length; i++) {
          const t = i / sampleRate;
          messageData[i] = Math.sin(2 * Math.PI * 800 * t) * Math.exp(-t * 3) * 0.3;
        }
        break;

      case 'notification':
        // نغمة إشعار - نغمة تنبيه قصيرة
        buffer = audioContext.createBuffer(1, sampleRate * 0.2, sampleRate);
        const notificationData = buffer.getChannelData(0);
        for (let i = 0; i < notificationData.length; i++) {
          const t = i / sampleRate;
          notificationData[i] = Math.sin(2 * Math.PI * 1200 * t) * Math.exp(-t * 5) * 0.4;
        }
        break;

      case 'join':
        // نغمة انضمام - نغمة إيجابية صاعدة
        buffer = audioContext.createBuffer(1, sampleRate * 0.4, sampleRate);
        const joinData = buffer.getChannelData(0);
        for (let i = 0; i < joinData.length; i++) {
          const t = i / sampleRate;
          const freq = 400 + (t * 400); // ترتفع من 400 إلى 800 هرتز
          joinData[i] = Math.sin(2 * Math.PI * freq * t) * Math.exp(-t * 2) * 0.3;
        }
        break;

      case 'leave':
        // نغمة مغادرة - نغمة هابطة لطيفة
        buffer = audioContext.createBuffer(1, sampleRate * 0.4, sampleRate);
        const leaveData = buffer.getChannelData(0);
        for (let i = 0; i < leaveData.length; i++) {
          const t = i / sampleRate;
          const freq = 800 - (t * 400); // تنخفض من 800 إلى 400 هرتز
          leaveData[i] = Math.sin(2 * Math.PI * freq * t) * Math.exp(-t * 2) * 0.3;
        }
        break;

      case 'typing':
        // صوت الكتابة - نقرات خفيفة
        buffer = audioContext.createBuffer(1, sampleRate * 0.1, sampleRate);
        const typingData = buffer.getChannelData(0);
        for (let i = 0; i < typingData.length; i++) {
          const t = i / sampleRate;
          typingData[i] = (Math.random() - 0.5) * Math.exp(-t * 20) * 0.1;
        }
        break;

      case 'error':
        // نغمة خطأ - نغمة منخفضة وحادة
        buffer = audioContext.createBuffer(1, sampleRate * 0.3, sampleRate);
        const errorData = buffer.getChannelData(0);
        for (let i = 0; i < errorData.length; i++) {
          const t = i / sampleRate;
          errorData[i] = Math.sin(2 * Math.PI * 300 * t) * Math.exp(-t * 4) * 0.5;
        }
        break;

      case 'success':
        // نغمة نجاح - أكورد إيجابي
        buffer = audioContext.createBuffer(1, sampleRate * 0.5, sampleRate);
        const successData = buffer.getChannelData(0);
        for (let i = 0; i < successData.length; i++) {
          const t = i / sampleRate;
          const note1 = Math.sin(2 * Math.PI * 523 * t); // C5
          const note2 = Math.sin(2 * Math.PI * 659 * t); // E5
          const note3 = Math.sin(2 * Math.PI * 784 * t); // G5
          successData[i] = (note1 + note2 + note3) * Math.exp(-t * 2) * 0.2;
        }
        break;

      default:
        // صوت افتراضي بسيط
        buffer = audioContext.createBuffer(1, sampleRate * 0.2, sampleRate);
        const defaultData = buffer.getChannelData(0);
        for (let i = 0; i < defaultData.length; i++) {
          const t = i / sampleRate;
          defaultData[i] = Math.sin(2 * Math.PI * 440 * t) * Math.exp(-t * 3) * 0.3;
        }
    }

    return buffer;
  }, [initAudioContext]);

  const playSound = useCallback((type: SoundType) => {
    if (!config.enabled) return;

    try {
      const audioContext = initAudioContext();
      
      // التأكد من تشغيل الصوت بعد تفاعل المستخدم
      if (audioContext.state === 'suspended') {
        audioContext.resume();
      }

      let soundBuffer = soundsRef.current.get(type);
      if (!soundBuffer) {
        soundBuffer = createSoundBuffer(type);
        soundsRef.current.set(type, soundBuffer);
      }

      const source = audioContext.createBufferSource();
      const gainNode = audioContext.createGain();
      
      source.buffer = soundBuffer;
      gainNode.gain.value = config.volume;
      
      source.connect(gainNode);
      gainNode.connect(audioContext.destination);
      
      source.start();
    } catch (error) {
      console.warn('فشل في تشغيل الصوت:', error);
    }
  }, [config, initAudioContext, createSoundBuffer]);

  const playCustomSound = useCallback((frequency: number, duration: number = 0.2) => {
    if (!config.enabled) return;

    try {
      const audioContext = initAudioContext();
      
      if (audioContext.state === 'suspended') {
        audioContext.resume();
      }

      const oscillator = audioContext.createOscillator();
      const gainNode = audioContext.createGain();
      
      oscillator.frequency.setValueAtTime(frequency, audioContext.currentTime);
      oscillator.type = 'sine';
      
      gainNode.gain.setValueAtTime(config.volume, audioContext.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + duration);
      
      oscillator.connect(gainNode);
      gainNode.connect(audioContext.destination);
      
      oscillator.start();
      oscillator.stop(audioContext.currentTime + duration);
    } catch (error) {
      console.warn('فشل في تشغيل الصوت المخصص:', error);
    }
  }, [config, initAudioContext]);

  return {
    playSound,
    playCustomSound,
    isEnabled: config.enabled
  };
};