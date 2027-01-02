import { useState, useEffect, useRef, useCallback } from 'react'
import { Client } from '@stomp/stompjs'
import { useQueryClient } from '@tanstack/react-query'
import { USE_MOCK } from '../../api/axiosClient'
import { useAuthStore } from '../../stores/useAuthStore'
import { useAlertUiStore } from '../../stores/useAlertUiStore'

export function useStompAlerts({ destination = '/topic/alerts', enabled = true } = {}) {
  const queryClient = useQueryClient()
  const token = useAuthStore((state) => state.token)
  const incrementUnread = useAlertUiStore((state) => state.incrementUnread)
  const [isConnected, setIsConnected] = useState(USE_MOCK)
  const clientRef = useRef(null)

  const pushMockAlert = useCallback((newAlert) => {
    queryClient.setQueryData(['alerts'], (old = []) => [newAlert, ...old])
    incrementUnread()
  }, [queryClient, incrementUnread])

  useEffect(() => {
    if (USE_MOCK || !enabled) {
      return
    }

    const client = new Client({
      brokerURL: import.meta.env.VITE_WS_URL || 'ws://localhost:8080/ws',
      reconnectDelay: 5000,
      heartbeat: { outgoing: 10000, incoming: 10000 },
      connectHeaders: token ? { Authorization: `Bearer ${token}` } : {},
      onConnect: () => {
        setIsConnected(true)
        queryClient.invalidateQueries({ queryKey: ['alerts'] })
        client.subscribe(destination, (message) => {
          try {
            const alert = JSON.parse(message.body)
            queryClient.setQueryData(['alerts'], (old = []) => [alert, ...old])
            incrementUnread()
          } catch (err) {
            console.error('Failed to parse STOMP alert message:', err)
          }
        })
      },
      onWebSocketClose: () => {
        setIsConnected(false)
      },
      onDisconnect: () => {
        setIsConnected(false)
      },
      onStompError: () => {
        setIsConnected(false)
      },
    })

    clientRef.current = client
    client.activate()

    return () => {
      if (clientRef.current) {
        clientRef.current.deactivate()
        clientRef.current = null
      }
      setIsConnected(false)
    }
  }, [destination, enabled, token, queryClient, incrementUnread])

  return { isConnected, pushMockAlert }
}