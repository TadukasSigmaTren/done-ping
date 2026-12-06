import { expect, test } from 'claude-code/testing'

import { windowsPlayArgs } from '../hooks/register'

test('a long turn pings with sound and a notification; a short one does not', async ($, on) => {
  const played: string[] = []
  const told: string[] = []
  on('audio.play', (_, e) => {
    played.push(JSON.stringify(e).includes('sounds/done.wav') ? 'sounds/done.wav' : JSON.stringify(e))
    return { value: undefined }
  })
  on('ui.notify', (_, e) => {
    told.push(e.text)
    return { value: { isSent: true, channel: 'test' } }
  })
  on('prompt.submit', (_, e) => ({ text: e.text }))
  on('turn.complete', () => ({ text: '' }))

  await $.prompt.submit({ text: 'Padaryk ataskaitą' })
  await $.turn.complete({ reason: 'answer', answer: '', durationMs: 10000, isAborted: false, turnId: 't1' })
  expect(played.length).toBe(0)

  await $.prompt.submit({ text: 'Padaryk ataskaitą už lapkritį' })
  await $.turn.complete({ reason: 'answer', answer: '', durationMs: 4 * 60000, isAborted: false, turnId: 't2' })
  expect(played).toEqual(['sounds/done.wav'])
  expect(told[0]).toMatch(/Padaryk ataskaitą už lapkritį \(4 min\)/)
})

test('a question for you pings at once', async ($, on) => {
  const told: string[] = []
  on('audio.play', () => ({ value: undefined }))
  on('ui.notify', (_, e) => {
    told.push(e.text)
    return { value: { isSent: true, channel: 'test' } }
  })
  on('tool.call', () => ({ result: {} }) as never)

  await $.tool.call({
    tool: 'AskUserQuestion',
    questions: [{ question: 'Kurį variantą renkiesi?', header: 'Variantas', options: [{ label: 'A' }, { label: 'B' }], multiSelect: false }],
  } as never)
  expect(told[0]).toBe('Kurį variantą renkiesi?')
})

test('on Windows the sound plays through PowerShell', () => {
  const argv = windowsPlayArgs("C:\\Users\\Jonas O'Neil\\.claude\\plugins\\done-ping", 'sounds/done.wav')
  expect(argv[0]).toBe('powershell')
  expect(argv[4]).toBe(
    "(New-Object Media.SoundPlayer 'C:\\Users\\Jonas O''Neil\\.claude\\plugins\\done-ping\\sounds\\done.wav').PlaySync()",
  )
})
