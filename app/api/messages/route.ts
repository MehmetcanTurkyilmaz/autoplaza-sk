export const dynamic = 'force-dynamic'
import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { auth } from '@/auth'

export async function POST(request: NextRequest) {
  try {
    const session = await auth()
    if (!session?.user?.id) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    const { listingId, content, conversationId } = (await request.json()) ?? {}
    if (!content) return NextResponse.json({ error: 'Content required' }, { status: 400 })

    let convId = conversationId
    if (!convId && listingId) {
      const listing = await prisma.listing.findUnique({ where: { id: listingId } })
      if (!listing) return NextResponse.json({ error: 'Listing not found' }, { status: 404 })
      const existing = await prisma.conversation.findUnique({
        where: { listingId_buyerId: { listingId, buyerId: session.user.id } },
      })
      if (existing) {
        convId = existing.id
      } else {
        const conv = await prisma.conversation.create({
          data: { listingId, buyerId: session.user.id, sellerId: listing.userId },
        })
        convId = conv.id
      }
    }
    if (!convId) return NextResponse.json({ error: 'Conversation or listing required' }, { status: 400 })

    const message = await prisma.message.create({
      data: { conversationId: convId, senderId: session.user.id, content },
      include: { sender: { select: { id: true, name: true } } },
    })
    await prisma.conversation.update({ where: { id: convId }, data: { updatedAt: new Date() } })
    return NextResponse.json(message, { status: 201 })
  } catch (err: any) {
    console.error('Message POST error:', err)
    return NextResponse.json({ error: 'Server error' }, { status: 500 })
  }
}
