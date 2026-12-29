import { useEffect, useRef } from 'react'
import { GROUP_NAME } from '../data/acts'
import { CHARACTERS } from '../data/characters'
import type { Game } from '../engine/game'
import { Avatar } from './art/Avatar'
import { useChat, type ChatMessage } from './useChat'

function Message({ from, text, dm }: ChatMessage) {
  if (from === 'sistema') {
    return <li className="mx-auto animate-rise rounded-lg bg-white/12 px-2.5 py-1 text-center text-xs font-medium text-white/90">{text}</li>
  }
  const { name, color } = CHARACTERS[from]
  return (
    <li className="flex animate-rise items-end gap-2">
      <Avatar id={from} className="size-8 shrink-0 rounded-full border-2 border-ink" />
      <div className={`min-w-0 rounded-xl rounded-bl-sm px-2.5 py-1.5 text-[0.8125rem] leading-snug ${dm ? 'bg-[#d9fbff] text-ink' : 'bg-[#1f3a37]'}`}>
        <p className="font-semibold" style={{ color: dm ? '#a01f34' : color }}>
          {name}{dm && <span className="font-medium text-ink/75"> · só pra você</span>}
        </p>
        <p>{text}</p>
      </div>
    </li>
  )
}

/** No desktop, um celular em pé. No celular, uma faixa com as últimas mensagens. */
export function VipPhoneChat({ game }: { game: Game }) {
  const messages = useChat(game)
  const list = useRef<HTMLUListElement>(null)

  useEffect(() => {
    list.current?.scrollTo({ top: list.current.scrollHeight, behavior: 'smooth' })
  }, [messages])

  return (
    <aside
      aria-label="Grupo VIP"
      className="relative z-10 mx-3 mb-2 flex h-28 squat:h-17 min-h-0 flex-col overflow-hidden rounded-2xl border-4 border-ink bg-[#0f2321] lg:mx-0 lg:mt-4 lg:mr-5 lg:mb-4 lg:h-auto lg:max-h-150 lg:self-stretch lg:rounded-[2rem] lg:border-[7px] short:hidden"
    >
      <div className="flex squat:hidden items-center gap-2 bg-[#1c6b5c] px-3 py-1 lg:px-4 lg:py-2.5">
        <p className="truncate font-semibold max-lg:text-xs">{GROUP_NAME}</p>
        <p className="ml-auto shrink-0 text-xs text-white/85">6 online</p>
      </div>
      <ul ref={list} aria-live="polite" className="no-scrollbar flex min-h-0 flex-1 flex-col gap-1.5 overflow-y-auto p-2 lg:gap-2.5 lg:p-3 [&>:first-child]:mt-auto">
        {messages.map((m) => <Message key={m.id} {...m} />)}
      </ul>
    </aside>
  )
}
