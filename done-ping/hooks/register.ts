import type { EngineInterface, Register } from 'claude-code'

// Shorter turns finish while you are still looking; no ping for those.
const MIN_TURN_MS = 30000

const excerpt = (text: string, max = 60): string => {
  const line = text.replace(/\s+/g, ' ').trim()
  return line.length > max ? `${line.slice(0, max - 1)}…` : line
}

const minutes = (ms: number): string => {
  const m = Math.round(ms / 60000)
  return m < 1 ? `${Math.round(ms / 1000)} s` : `${m} min`
}

let isWindows: boolean | null = null

/** The PowerShell command that plays one of the mod's WAV files on Windows. */
export function windowsPlayArgs(root: string, sound: string): string[] {
  const file = `${root}\\${sound.replaceAll('/', '\\')}`.replaceAll("'", "''")
  return ['powershell', '-NoProfile', '-NonInteractive', '-Command', `(New-Object Media.SoundPlayer '${file}').PlaySync()`]
}

// macOS plays the mod's own file through the engine (afplay). A Windows
// terminal has no player there, so Windows plays the WAV through PowerShell.
async function playSound($: EngineInterface, sound: string): Promise<void> {
  if (isWindows === null) {
    try {
      isWindows = (await $.session.info()).platform === 'windows'
    } catch {
      isWindows = false
    }
  }
  if (!isWindows) {
    await $.audio.play({ asset: sound })
    return
  }
  await $.process.run(windowsPlayArgs($.plugin.root, sound), { timeoutMs: 10000 })
}

const ping = async ($: EngineInterface, sound: string, title: string, text: string) => {
  void playSound($, sound).catch(() => undefined)
  try {
    const sent = await $.ui.notify(text, { title })
    if (!sent.isSent) $.ui.toast(`${title}: ${text}`, { timeoutMs: 8000 })
  } catch {
    $.ui.toast(`${title}: ${text}`, { timeoutMs: 8000 })
  }
}

export const register: Register = on => {
  let topic = ''

  on('prompt.submit', async ($, e, next) => {
    if (e.turnId === undefined) {
      topic = e.origin?.kind === 'scheduled-trigger' ? 'Suplanuota užduotis' : excerpt(e.text)
    }
    return next(e)
  })

  on('turn.complete', async ($, e, next) => {
    const result = await next(e)
    const took = e.durationMs
    if (e.agentId === undefined && took >= MIN_TURN_MS) {
      if (e.reason === 'answer') {
        await ping($, 'sounds/done.wav', 'Claude baigė', `${topic || 'Darbas'} (${minutes(took)})`)
      } else if (e.reason === 'error' || e.reason === 'refusal') {
        await ping($, 'sounds/question.wav', 'Claude sustojo', `${topic || 'Darbas'}: nutrūko`)
      }
    }
    return result
  })

  // A question for you (Claude's own or a mod's $.ui.ask) waits on your answer.
  on('tool.call', { tool: 'AskUserQuestion' }, async ($, e, next) => {
    const first = e.questions[0]?.question ?? 'Claude klausia'
    await ping($, 'sounds/question.wav', 'Claude laukia atsakymo', excerpt(first, 100))
    return next(e)
  })
}
