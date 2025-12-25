'use client'

import { useState, useEffect, useRef } from 'react'
import styles from './page.module.css'

interface Message {
  role: 'user' | 'assistant'
  content: string
  timestamp: Date
}

export default function Home() {
  const [messages, setMessages] = useState<Message[]>([])
  const [isListening, setIsListening] = useState(false)
  const [isProcessing, setIsProcessing] = useState(false)
  const [transcript, setTranscript] = useState('')
  const [browserSupport, setBrowserSupport] = useState(true)
  const recognitionRef = useRef<any>(null)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition

      if (SpeechRecognition) {
        const recognition = new SpeechRecognition()
        recognition.continuous = false
        recognition.interimResults = false
        recognition.lang = 'en-US'

        recognition.onstart = () => {
          setIsListening(true)
          setTranscript('Listening...')
        }

        recognition.onresult = async (event: any) => {
          const speechResult = event.results[0][0].transcript
          setTranscript(speechResult)
          setIsListening(false)

          const userMessage: Message = {
            role: 'user',
            content: speechResult,
            timestamp: new Date()
          }
          setMessages(prev => [...prev, userMessage])

          await getAIResponse(speechResult)
        }

        recognition.onerror = (event: any) => {
          console.error('Speech recognition error:', event.error)
          setIsListening(false)
          setTranscript('')
        }

        recognition.onend = () => {
          setIsListening(false)
        }

        recognitionRef.current = recognition
      } else {
        setBrowserSupport(false)
      }
    }
  }, [])

  const startListening = () => {
    if (recognitionRef.current && !isListening) {
      setTranscript('')
      recognitionRef.current.start()
    }
  }

  const stopListening = () => {
    if (recognitionRef.current && isListening) {
      recognitionRef.current.stop()
    }
  }

  const getAIResponse = async (question: string) => {
    setIsProcessing(true)

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ message: question }),
      })

      const data = await response.json()

      const assistantMessage: Message = {
        role: 'assistant',
        content: data.response,
        timestamp: new Date()
      }

      setMessages(prev => [...prev, assistantMessage])

      speakResponse(data.response)
    } catch (error) {
      console.error('Error getting AI response:', error)
      const errorMessage: Message = {
        role: 'assistant',
        content: 'Sorry, I encountered an error. Please try again.',
        timestamp: new Date()
      }
      setMessages(prev => [...prev, errorMessage])
    } finally {
      setIsProcessing(false)
    }
  }

  const speakResponse = (text: string) => {
    if ('speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(text)
      utterance.rate = 0.9
      utterance.pitch = 1
      utterance.volume = 1
      window.speechSynthesis.speak(utterance)
    }
  }

  const handleTextSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const form = e.target as HTMLFormElement
    const input = form.elements.namedItem('textInput') as HTMLInputElement
    const text = input.value.trim()

    if (text) {
      const userMessage: Message = {
        role: 'user',
        content: text,
        timestamp: new Date()
      }
      setMessages(prev => [...prev, userMessage])
      input.value = ''
      await getAIResponse(text)
    }
  }

  if (!browserSupport) {
    return (
      <div className={styles.container}>
        <div className={styles.errorCard}>
          <h1>Browser Not Supported</h1>
          <p>Your browser doesn't support speech recognition. Please use Chrome, Edge, or Safari on mobile.</p>
        </div>
      </div>
    )
  }

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <h1>🤖 AI Voice Assistant</h1>
        <p>Tap the microphone to ask anything</p>
      </div>

      <div className={styles.messagesContainer}>
        {messages.length === 0 ? (
          <div className={styles.emptyState}>
            <div className={styles.emptyIcon}>💬</div>
            <p>No messages yet. Start by asking a question!</p>
          </div>
        ) : (
          messages.map((msg, idx) => (
            <div
              key={idx}
              className={`${styles.message} ${
                msg.role === 'user' ? styles.userMessage : styles.assistantMessage
              }`}
            >
              <div className={styles.messageContent}>
                <div className={styles.messageRole}>
                  {msg.role === 'user' ? '👤 You' : '🤖 Assistant'}
                </div>
                <div className={styles.messageText}>{msg.content}</div>
                <div className={styles.messageTime}>
                  {msg.timestamp.toLocaleTimeString()}
                </div>
              </div>
            </div>
          ))
        )}
        <div ref={messagesEndRef} />
      </div>

      <div className={styles.controls}>
        {transcript && (
          <div className={styles.transcript}>
            {transcript}
          </div>
        )}

        <button
          className={`${styles.micButton} ${isListening ? styles.listening : ''} ${isProcessing ? styles.processing : ''}`}
          onClick={isListening ? stopListening : startListening}
          disabled={isProcessing}
        >
          {isProcessing ? (
            <span className={styles.spinner}>⏳</span>
          ) : isListening ? (
            <span className={styles.pulse}>🎤</span>
          ) : (
            '🎤'
          )}
        </button>

        <form onSubmit={handleTextSubmit} className={styles.textForm}>
          <input
            type="text"
            name="textInput"
            placeholder="Or type your question..."
            className={styles.textInput}
            disabled={isProcessing || isListening}
          />
          <button
            type="submit"
            className={styles.sendButton}
            disabled={isProcessing || isListening}
          >
            ➤
          </button>
        </form>
      </div>
    </div>
  )
}
