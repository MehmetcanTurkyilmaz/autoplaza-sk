export const dynamic = 'force-dynamic'
import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { auth } from '@/auth'

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth()
    if (!session?.user?.id) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    const { id } = await params
    const conv = await prisma.conversation.findUnique({
      where: { id },
      include: {
        listing: { include: { images: { where: { isCover: true }, take: 1 }, make: true, model: true } },
        buyer: { select: { id: true, name: true, email: true } },
        seller: { select: { id: true, name: true, email: true } },
        messages: { orderBy: { createdAt: 'asc' }, include: { sender: { select: { id: true, name: true } } } },
      },
    })
    if (!conv || (conv.buyerId !== session.user.id && conv.sellerId !== session.user.id)) {
      return NextResponse.json({ error: 'Not found' }, { status: 404 })
    }
    // mark as read
    await prisma.message.updateMany({
      where: { conversationId: id, senderId: { not: session.user.id }, isRead: false },
      data: { isRead: true },
    })
    return NextResponse.json(conv)
  } catch (err: any) {
    return NextResponse.json({ error: 'Server error' }, { status: 500 })
  }
}
