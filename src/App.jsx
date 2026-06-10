import React, { useState } from 'react'
import './App.css'
import Board from './components/Board.jsx'
import AudioRecorder from './components/AudioRecorder.jsx'
import useKanban from './hooks/useKanban.js'

export default function App() {
  const kanban = useKanban()
  const [transcript, setTranscript] = useState('')
  const [isRecording, setIsRecording] = useState(false)

  function handleCardCreated(text) {
    if (text && text.trim()) {
      kanban.addCard(text.trim(), 'backlog')
    }
    setTranscript('')
  }

  return (
    <div className="app">
      <header className="header">
        <h1 className="header-title">
          <span>Traffix</span> Kanban
        </h1>
        <div className="header-right">
          <AudioRecorder
            onCardCreated={handleCardCreated}
            onTranscriptChange={setTranscript}
            onRecordingChange={setIsRecording}
          />
        </div>
      </header>

      {(isRecording || transcript) && (
        <div className="transcript-banner">
          <span className="transcript-label">
            {isRecording ? 'Gravando...' : 'Processando...'}
          </span>
          {transcript && (
            <span className="transcript-text">"{transcript}"</span>
          )}
        </div>
      )}

      <main className="main-content">
        <Board kanban={kanban} />
      </main>
    </div>
  )
}
