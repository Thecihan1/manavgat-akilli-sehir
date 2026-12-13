import { supabase } from './supabase'

export type Choice = 'a' | 'b'
export type Poll = {
  id: string | number
  question: string
  option_a: string
  option_b: string
  votes_a: number
  votes_b: number
}

async function readPolls() {
  const { data, error } = await supabase.from('polls')
    .select('id,question,option_a,option_b,votes_a,votes_b')
    .order('created_at').order('id').returns<Poll[]>()
  if (error) throw error
  return data.map(row => ({
    ...row,
    votes_a: row.votes_a ?? 0,
    votes_b: row.votes_b ?? 0,
  }))
}

export async function loadPolls() {
  const polls = await readPolls()
  if (polls.length) return polls

  const { error } = await supabase.rpc('seed_mayor_polls')
  if (error) throw error
  return readPolls()
}

export function voteKey(id: Poll['id']) {
  return `manavgat-poll-vote:${id}`
}

export function storedChoice(id: Poll['id']): Choice | null {
  try {
    const choice = localStorage.getItem(voteKey(id))
    return choice === 'a' || choice === 'b' ? choice : null
  } catch {
    return null
  }
}

export async function voteInPoll(id: Poll['id'], choice: Choice) {
  const key = voteKey(id)
  async function castVote() {
    const previous = storedChoice(id)
    if (previous) return { choice: previous, counts: null }

    // Reserve the browser vote before sending the request, including across tabs.
    localStorage.setItem(key, choice)
    try {
      const { data, error } = await supabase.rpc('vote_mayor_poll', { poll_id: String(id), choice })
        .single<Pick<Poll, 'votes_a' | 'votes_b'>>()
      if (error) throw error
      return { choice, counts: data }
    } catch (error) {
      localStorage.removeItem(key)
      throw error
    }
  }
  return navigator.locks ? navigator.locks.request(key, castVote) : castVote()
}
