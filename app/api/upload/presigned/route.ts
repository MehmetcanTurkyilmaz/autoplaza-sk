export const dynamic = 'force-dynamic'
import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/auth'
import { generatePresignedUploadUrl } from '@/lib/s3'

export async function POST(request: NextRequest) {
  try {
    const session = await auth()
    if (!session?.user?.id) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    const { fileName, contentType, isPublic } = (await request.json()) ?? {}
    if (!fileName || !contentType) {
      return NextResponse.json({ error: 'fileName and contentType required' }, { status: 400 })
    }
    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif']
    if (!allowedTypes.includes(contentType)) {
      return NextResponse.json({ error: 'Invalid file type' }, { status: 400 })
    }
    const result = await generatePresignedUploadUrl(fileName, contentType, isPublic ?? true)
    return NextResponse.json(result)
  } catch (err: any) {
    console.error('Upload presigned error:', err)
    return NextResponse.json({ error: 'Server error' }, { status: 500 })
  }
}
