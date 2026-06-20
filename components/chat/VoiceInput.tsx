'use client';

import { Mic, MicOff, Volume2, VolumeX } from 'lucide-react';
import { motion } from 'framer-motion';
import { useVoice } from '@/hooks/useVoice';

interface VoiceInputProps {
  onTranscript: (text: string) => void;
}

export function VoiceInput({ onTranscript }: VoiceInputProps) {
  const { isListening, isSpeaking, isSupported, startListening, stopListening, stopSpeaking } =
    useVoice(onTranscript);

  if (!isSupported) return null;

  return (
    <div style={{ display: 'flex', gap: 4 }}>
      <motion.button
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={isListening ? stopListening : startListening}
        title={isListening ? 'Stop listening' : 'Start voice input'}
        style={{
          width: 36,
          height: 36,
          borderRadius: 8,
          background: isListening
            ? 'rgba(239, 68, 68, 0.15)'
            : 'var(--bg-card)',
          border: `1px solid ${isListening ? 'rgba(239,68,68,0.4)' : 'var(--border)'}`,
          color: isListening ? '#ef4444' : 'var(--text-muted)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          cursor: 'pointer',
          position: 'relative',
        }}
      >
        {isListening ? <MicOff size={15} /> : <Mic size={15} />}
        {isListening && (
          <motion.div
            style={{
              position: 'absolute',
              inset: -3,
              borderRadius: 10,
              border: '2px solid #ef4444',
              opacity: 0.5,
            }}
            animate={{ scale: [1, 1.2, 1], opacity: [0.5, 0, 0.5] }}
            transition={{ repeat: Infinity, duration: 1.5 }}
          />
        )}
      </motion.button>

      {isSpeaking && (
        <motion.button
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          whileTap={{ scale: 0.95 }}
          onClick={stopSpeaking}
          title="Stop speaking"
          style={{
            width: 36,
            height: 36,
            borderRadius: 8,
            background: 'rgba(99,102,241,0.15)',
            border: '1px solid rgba(99,102,241,0.3)',
            color: 'var(--accent)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
          }}
        >
          <VolumeX size={15} />
        </motion.button>
      )}
    </div>
  );
}
