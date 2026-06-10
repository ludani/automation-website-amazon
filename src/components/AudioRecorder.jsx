import React, { useState, useRef, useEffect } from 'react'
import './AudioRecorder.css'

const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition
const isSupported = !!SpeechRecognition

export default function AudioRecorder({ onCardCreated, onTranscriptChange, onRecordingChange }) {
  const [isRecording, setIsRecording] = useState(false)
  const recognitionRef = useRef(null)
  const finalTranscriptRef = useRef('')

  useEffect(() => {
    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.abort()
      }
    }
  }, [])

  function startRecording() {
    if (!isSupported || isRecording) return

    finalTranscriptRef.current = ''
    const recognition = new SpeechRecognition()
    recognition.lang = 'pt-BR'
    recognition.continuous = false
    recognition.interimResults = true
    recognition.maxAlternatives = 1

    recognition.onstart = () => {
      setIsRecording(true)
      onRecordingChange(true)
    }

    recognition.onresult = (event) => {
      let interim = ''
      let final = ''
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const t = event.results[i][0].transcript
        if (event.results[i].isFinal) {
          final += t
        } else {
          interim += t
        }
      }
      if (final) {
        finalTranscriptRef.current += final
      }
      onTranscriptChange(finalTranscriptRef.current || interim)
    }

    recognition.onend = () => {
      setIsRecording(false)
      onRecordingChange(false)
      const text = finalTranscriptRef.current.trim()
      if (text) {
        onCardCreated(text)
      } else {
        onTranscriptChange('')
      }
      finalTranscriptRef.current = ''
    }

    recognition.onerror = (event) => {
      if (event.error !== 'no-speech') {
        console.warn('Speech recognition error:', event.error)
      }
      setIsRecording(false)
      onRecordingChange(false)
      onTranscriptChange('')
      finalTranscriptRef.current = ''
    }

    recognitionRef.current = recognition
    recognition.start()
  }

  function stopRecording() {
    if (recognitionRef.current) {
      recognitionRef.current.stop()
    }
  }

  function handleClick() {
    if (isRecording) {
      stopRecording()
    } else {
      startRecording()
    }
  }

  if (!isSupported) {
    return (
      <div className="mic-wrapper" title="Use Chrome ou Edge para gravar áudio">
        <button className="mic-btn mic-btn--disabled" disabled>
          <MicIcon />
          <span className="mic-label">Áudio indisponível</span>
        </button>
      </div>
    )
  }

  return (
    <div className="mic-wrapper">
      <button
        className={`mic-btn${isRecording ? ' mic-btn--recording' : ''}`}
        onClick={handleClick}
        title={isRecording ? 'Clique para parar' : 'Clique para gravar um card por voz'}
      >
        {isRecording ? <StopIcon /> : <MicIcon />}
        <span className="mic-label">{isRecording ? 'Parar' : 'Gravar card'}</span>
      </button>
    </div>
  )
}

function MicIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
      <path d="M12 14c1.66 0 3-1.34 3-3V5c0-1.66-1.34-3-3-3S9 3.34 9 5v6c0 1.66 1.34 3 3 3z" />
      <path d="M17 11c0 2.76-2.24 5-5 5s-5-2.24-5-5H5c0 3.53 2.61 6.43 6 6.92V21h2v-3.08c3.39-.49 6-3.39 6-6.92h-2z" />
    </svg>
  )
}

function StopIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
      <rect x="6" y="6" width="12" height="12" rx="1" />
    </svg>
  )
}
