import { describe, expect, it } from 'bun:test'
import { MINIMIZE_AND_GO_HOME_SCRIPT, resolveBackAction } from './back-navigation'

describe('resolveBackAction', () => {
  it('minimizes to home on a YouTube watch page when the mini-player is enabled', () => {
    expect(
      resolveBackAction({ pageUrl: 'https://m.youtube.com/watch?v=abc', miniPlayerEnabled: true }),
    ).toEqual({ type: 'minimize-home' })
  })

  it('falls back to a normal back step on a watch page when the mini-player is disabled', () => {
    expect(
      resolveBackAction({ pageUrl: 'https://m.youtube.com/watch?v=abc', miniPlayerEnabled: false }),
    ).toEqual({ type: 'back' })
  })

  it('does a normal back step on non-watch pages even with the mini-player enabled', () => {
    expect(
      resolveBackAction({ pageUrl: 'https://m.youtube.com/results?search_query=test', miniPlayerEnabled: true }),
    ).toEqual({ type: 'back' })
    expect(resolveBackAction({ pageUrl: 'https://m.youtube.com/', miniPlayerEnabled: true })).toEqual({
      type: 'back',
    })
    expect(resolveBackAction({ pageUrl: 'https://m.youtube.com/@demo', miniPlayerEnabled: true })).toEqual({
      type: 'back',
    })
  })

  it('does not minimize on YouTube Music watch pages (mini-player only runs on m.youtube.com)', () => {
    expect(
      resolveBackAction({ pageUrl: 'https://music.youtube.com/watch?v=abc', miniPlayerEnabled: true }),
    ).toEqual({ type: 'back' })
  })

  it('does a normal back step for empty or invalid urls', () => {
    expect(resolveBackAction({ pageUrl: '', miniPlayerEnabled: true })).toEqual({ type: 'back' })
    expect(resolveBackAction({ pageUrl: 'not a url', miniPlayerEnabled: true })).toEqual({ type: 'back' })
  })
})

describe('MINIMIZE_AND_GO_HOME_SCRIPT', () => {
  it('enters the mini-player and walks history back to its root', () => {
    expect(MINIMIZE_AND_GO_HOME_SCRIPT).toContain('enterMini')
    expect(MINIMIZE_AND_GO_HOME_SCRIPT).toContain('window.history.go(-steps)')
  })
})
