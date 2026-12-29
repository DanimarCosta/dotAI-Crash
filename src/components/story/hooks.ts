import { createContext, useContext, useEffect, useRef, useSyncExternalStore } from 'react'
import { CHARACTERS } from '../../data/characters'
import { CAMPAIGNS, type Campaign } from '../../data/story/campaigns'
import { PLACES } from '../../data/story/world'
import type { Story } from '../../engine/story/story'
import type { NpcId, PlaceId, StoryEvent, TalkId } from '../../engine/story/types'

/** A história em jogo: textos, finais e rótulos mudam com ela. */
export const CampaignContext = createContext<Campaign>(CAMPAIGNS.limonada)
export const useCampaign = () => useContext(CampaignContext)

export const useStory = (story: Story) => useSyncExternalStore(story.subscribe, story.getSnapshot)

export function useStoryEvents(story: Story, handler: (e: StoryEvent) => void) {
  const latest = useRef(handler)
  latest.current = handler
  useEffect(() => story.on((e) => latest.current(e)), [story])
}

export const nameOf = (id: TalkId) => (id in PLACES ? PLACES[id as PlaceId].name : CHARACTERS[id as NpcId].name)

/** Já conversou? Cada pessoa grava "<id>1" na primeira fala. */
export const hasMet = (flags: string[], id: NpcId) => id === 'cida' || flags.includes(`${id}1`) || (id === 'dante' && flags.includes('aberto'))
