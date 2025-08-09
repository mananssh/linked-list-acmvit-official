'use server'

import { prisma } from '@/lib/db'
import { revalidatePath } from 'next/cache'

export type CreatePersonData = {
  name: string
  nickname?: string
  email?: string
  profileImages?: string[]
  bio?: string
  graduationYear?: number
  major?: string
  position?: string
  funFacts?: string[]
}

export async function createPerson(data: CreatePersonData) {
  try {
    const person = await prisma.person.create({
      data: {
        name: data.name,
        nickname: data.nickname,
        email: data.email,
        profileImages: data.profileImages || [],
        bio: data.bio,
        graduationYear: data.graduationYear,
        major: data.major,
        position: data.position,
        funFacts: data.funFacts || [],
      },
    })
    
    revalidatePath('/people')
    return { success: true, person }
  } catch (error) {
    console.error('Error creating person:', error)
    return { success: false, error: 'Failed to create person' }
  }
}

export async function getAllPeople() {
  try {
    const people = await prisma.person.findMany({
      orderBy: { name: 'asc' },
      include: {
        _count: {
          select: {
            mainCharacterEvents: true,
            sideCharacterEvents: true,
          },
        },
      },
    })
    return people
  } catch (error) {
    console.error('Error fetching people:', error)
    return []
  }
}

export async function getPersonById(id: string) {
  try {
    const person = await prisma.person.findUnique({
      where: { id },
      include: {
        mainCharacterEvents: {
          orderBy: { eventDate: 'desc' },
        },
        sideCharacterEvents: {
          include: {
            event: true,
          },
        },
      },
    })
    return person
  } catch (error) {
    console.error('Error fetching person:', error)
    return null
  }
}

export async function updatePerson(id: string, data: Partial<CreatePersonData>) {
  try {
    const person = await prisma.person.update({
      where: { id },
      data,
    })
    
    revalidatePath('/people')
    revalidatePath(`/people/${id}`)
    return { success: true, person }
  } catch (error) {
    console.error('Error updating person:', error)
    return { success: false, error: 'Failed to update person' }
  }
}

export async function deletePerson(id: string) {
  try {
    await prisma.person.delete({
      where: { id },
    })
    
    revalidatePath('/people')
    return { success: true }
  } catch (error) {
    console.error('Error deleting person:', error)
    return { success: false, error: 'Failed to delete person' }
  }
}
