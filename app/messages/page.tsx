'use client'

import { useState, useEffect, useRef } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { useI18n } from '@/lib/i18n'
import { AppHeader } from '@/components/app-header'
import { AppFooter } from '@/components/app-footer'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { FadeIn } from '@/components/ui/animate'
import { SafeDate } from '@/components/safe-format'
import { MessageSquare, Send, ArrowLeft } from 'lucide-react'

export default function MessagesPage() {
  const { t } = useI18n()
  const { data: session, status } = useSession()
  const router = useRouter()
  const [conversations, setConversations] = useState<any[]>([])
  const [selectedConv, setSelectedConv] = useState<any>(null)
  const [messages, setMessages] = useState<any[]>([])
  const [newMessage, setNewMessage] = useState('')
  const [sending, setSending] = useState(false)
  const [loading, setLoading] = useState(true)
  const msgEndRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (status === 'unauthenticated') router.push('/login')
  }, [status, router])

  useEffect(() => {
    if (session?.user) {
      fetch('/api/messages/conversations').then(r => r.json()).then(d => setConversations(d ?? [])).catch(() => []).finally(() => setLoading(false))
    }
  }, [session])

  const openConversation = async (convId: string) => {
    try {
      const res = await fetch(`/api/messages/conversations/${convId}`)
      const data = await res.json()
      setSelectedConv(data)
      setMessages(data?.messages ?? [])
      setTimeout(() => msgEndRef.current?.scrollIntoView({ behavior: 'smooth' }), 100)
    } catch {}
  }

  const sendMessage = async () => {
    if (!newMessage?.trim() || !selectedConv?.id) return
    setSending(true)
    try {
      const res = await fetch('/api/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ conversationId: selectedConv.id, content: newMessage }),
      })
      if (res.ok) {
        const msg = await res.json()
        setMessages(prev => [...(prev ?? []), msg])
        setNewMessage('')
        setTimeout(() => msgEndRef.current?.scrollIntoView({ behavior: 'smooth' }), 100)
      }
    } catch {}
    setSending(false)
  }

  if (status === 'loading' || loading) return <div className="min-h-screen flex items-center justify-center">{t('loading')}</div>

  return (
    <div className="min-h-screen flex flex-col">
      <AppHeader />
      <div className="max-w-[1280px] mx-auto px-6 py-6 flex-1 w-full">
        <FadeIn>
          <h1 className="font-display text-2xl font-bold tracking-tight mb-6">
            <MessageSquare className="inline h-6 w-6 text-primary mr-2" />{t('messages')}
          </h1>
        </FadeIn>

        <div className="flex flex-col md:flex-row gap-4 min-h-[500px]">
          {/* Conversation list */}
          <div className={`${selectedConv ? 'hidden md:block' : 'block'} w-full md:w-80 shrink-0 space-y-2`}>
            {(conversations ?? []).length === 0 ? (
              <p className="text-muted-foreground text-center py-8">{t('noMessages')}</p>
            ) : (
              (conversations ?? []).map((conv: any) => {
                const otherUser = conv?.buyerId === session?.user?.id ? conv?.seller : conv?.buyer
                const lastMsg = conv?.messages?.[0]
                const unread = conv?._count?.messages ?? 0
                return (
                  <Card
                    key={conv?.id}
                    variant="interactive"
                    className={`p-3 cursor-pointer ${selectedConv?.id === conv?.id ? 'border-primary' : ''}`}
                    onClick={() => openConversation(conv.id)}
                  >
                    <div className="flex items-center justify-between">
                      <p className="font-medium text-sm truncate">{otherUser?.name ?? otherUser?.email}</p>
                      {unread > 0 && <span className="bg-primary text-primary-foreground text-xs rounded-full px-2 py-0.5">{unread}</span>}
                    </div>
                    <p className="text-xs text-muted-foreground truncate">{conv?.listing?.title}</p>
                    {lastMsg && <p className="text-xs text-muted-foreground truncate mt-1">{lastMsg.content}</p>}
                  </Card>
                )
              })
            )}
          </div>

          {/* Messages panel */}
          {selectedConv ? (
            <Card className="flex-1 flex flex-col">
              <div className="p-3 border-b flex items-center gap-2">
                <button className="md:hidden" onClick={() => setSelectedConv(null)}>
                  <ArrowLeft className="h-5 w-5" />
                </button>
                <div>
                  <p className="font-medium text-sm">{selectedConv?.listing?.title}</p>
                  <p className="text-xs text-muted-foreground">
                    {selectedConv?.buyerId === session?.user?.id ? selectedConv?.seller?.name : selectedConv?.buyer?.name}
                  </p>
                </div>
              </div>
              <div className="flex-1 overflow-y-auto p-4 space-y-3 max-h-[400px]">
                {(messages ?? []).map((msg: any) => {
                  const isMine = msg?.senderId === session?.user?.id
                  return (
                    <div key={msg?.id} className={`flex ${isMine ? 'justify-end' : 'justify-start'}`}>
                      <div className={`max-w-[70%] rounded-lg px-3 py-2 ${isMine ? 'bg-primary text-primary-foreground' : 'bg-muted'}`}>
                        <p className="text-sm">{msg?.content}</p>
                        <p className={`text-xs mt-1 ${isMine ? 'text-white/60' : 'text-muted-foreground'}`}>
                          <SafeDate date={msg?.createdAt} options={{ hour: '2-digit', minute: '2-digit' }} />
                        </p>
                      </div>
                    </div>
                  )
                })}
                <div ref={msgEndRef} />
              </div>
              <div className="p-3 border-t flex gap-2">
                <input
                  className="flex-1 rounded-md border border-input bg-background px-3 py-2 text-sm"
                  placeholder={t('typeMessage')}
                  value={newMessage}
                  onChange={e => setNewMessage(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && !e.shiftKey && (e.preventDefault(), sendMessage())}
                />
                <Button onClick={sendMessage} disabled={sending || !newMessage?.trim()} className="bg-primary text-primary-foreground">
                  <Send className="h-4 w-4" />
                </Button>
              </div>
            </Card>
          ) : (
            <div className="hidden md:flex flex-1 items-center justify-center text-muted-foreground">
              {t('noMessages')}
            </div>
          )}
        </div>
      </div>
      <AppFooter />
    </div>
  )
}
