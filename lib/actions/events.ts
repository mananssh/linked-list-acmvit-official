'use server'

import { prisma } from '@/lib/db'
import { revalidatePath } from 'next/cache'

export type CreateEventData = {
  title: string
  description: string
  mainCharacterId: string
  sideCharacterIds?: string[]
  eventDate?: Date
  location?: string
  eventType?: string
  mood?: string
  impactLevel?: number
  images?: string[]
  tags?: string[]
  isFeatured?: boolean
}

export async function createEvent(data: CreateEventData) {
  try {
    const event = await prisma.event.create({
      data: {
        title: data.title,
        description: data.description,
        mainCharacterId: data.mainCharacterId,
        eventDate: data.eventDate,
        location: data.location,
        eventType: data.eventType,
        mood: data.mood,
        impactLevel: data.impactLevel,
        images: data.images || [],
        tags: data.tags || [],
        isFeatured: data.isFeatured || false,
        sideCharacters: data.sideCharacterIds ? {
          create: data.sideCharacterIds.map(personId => ({
            personId,
          }))
        } : undefined,
      },
      include: {
        mainCharacter: true,
        sideCharacters: {
          include: {
            person: true,
          },
        },
      },
    })

    // Update character counts
    await updateCharacterCounts()
    
    revalidatePath('/events')
    return { success: true, event }
  } catch (error) {
    console.error('Error creating event:', error)
    return { success: false, error: 'Failed to create event' }
  }
}

export async function getAllEvents() {
  try {
    const events = await prisma.event.findMany({
      orderBy: { eventDate: 'desc' },
      include: {
        mainCharacter: true,
        sideCharacters: {
          include: {
            person: true,
          },
        },
      },
    })
    return events
  } catch (error) {
    console.error('Error fetching events:', error)
    return []
  }
}

export async function getEventById(id: string) {
  try {
    const event = await prisma.event.findUnique({
      where: { id },
      include: {
        mainCharacter: true,
        sideCharacters: {
          include: {
            person: true,
          },
        },
      },
    })
    return event
  } catch (error) {
    console.error('Error fetching event:', error)
    return null
  }
}

export async function getFeaturedEvents() {
  try {
    const events = await prisma.event.findMany({
      where: { isFeatured: true },
      orderBy: { eventDate: 'desc' },
      include: {
        mainCharacter: true,
        sideCharacters: {
          include: {
            person: true,
          },
        },
      },
    })
    return events
  } catch (error) {
    console.error('Error fetching featured events:', error)
    return []
  }
}

export async function updateEvent(id: string, data: Partial<CreateEventData>) {
  try {
    // If updating side characters, we need to delete existing ones first
    if (data.sideCharacterIds !== undefined) {
      await prisma.eventSideCharacter.deleteMany({
        where: { eventId: id },
      })
    }

    const event = await prisma.event.update({
      where: { id },
      data: {
        title: data.title,
        description: data.description,
        mainCharacterId: data.mainCharacterId,
        eventDate: data.eventDate,
        location: data.location,
        eventType: data.eventType,
        mood: data.mood,
        impactLevel: data.impactLevel,
        images: data.images,
        tags: data.tags,
        isFeatured: data.isFeatured,
        sideCharacters: data.sideCharacterIds ? {
          create: data.sideCharacterIds.map(personId => ({
            personId,
          }))
        } : undefined,
      },
      include: {
        mainCharacter: true,
        sideCharacters: {
          include: {
            person: true,
          },
        },
      },
    })

    await updateCharacterCounts()
    
    revalidatePath('/events')
    revalidatePath(`/events/${id}`)
    return { success: true, event }
  } catch (error) {
    console.error('Error updating event:', error)
    return { success: false, error: 'Failed to update event' }
  }
}

export async function deleteEvent(id: string) {
  try {
    await prisma.event.delete({
      where: { id },
    })

    await updateCharacterCounts()
    
    revalidatePath('/events')
    return { success: true }
  } catch (error) {
    console.error('Error deleting event:', error)
    return { success: false, error: 'Failed to delete event' }
  }
}

// Helper function to update character counts
async function updateCharacterCounts() {
  const people = await prisma.person.findMany({
    include: {
      _count: {
        select: {
          mainCharacterEvents: true,
          sideCharacterEvents: true,
        },
      },
    },
  })

  for (const person of people) {
    await prisma.person.update({
      where: { id: person.id },
      data: {
        mainCharacterCount: person._count.mainCharacterEvents,
        sideCharacterCount: person._count.sideCharacterEvents,
      },
    })
  }
}