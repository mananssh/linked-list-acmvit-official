import { Prisma } from '@prisma/client'

export type PersonWithCounts = Prisma.PersonGetPayload<{
  include: {
    _count: {
      select: {
        mainCharacterEvents: true
        sideCharacterEvents: true
      }
    }
  }
}>

export type EventWithCharacters = Prisma.EventGetPayload<{
  include: {
    mainCharacter: true
    sideCharacters: {
      include: {
        person: true
      }
    }
  }
}>

export type PersonWithEvents = Prisma.PersonGetPayload<{
  include: {
    mainCharacterEvents: true
    sideCharacterEvents: {
      include: {
        event: true
      }
    }
  }
}>