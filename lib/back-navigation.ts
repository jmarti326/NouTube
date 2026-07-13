import { getPageType } from './page-type'

export type BackAction = { type: 'minimize-home' } | { type: 'back' }

/**
 * Decide what the Android hardware back button should do for the active page.
 *
 * On a YouTube video (watch) page, when the mini-player is enabled, pressing
 * back minimizes the current video into the mini-player and jumps back to the
 * root of the tab's history in a single step — instead of walking back through
 * previously watched suggested videos one at a time.
 *
 * Every other case keeps the default single-step back behavior.
 */
export function resolveBackAction(params: { pageUrl: string; miniPlayerEnabled: boolean }): BackAction {
  const pageType = getPageType(params.pageUrl)
  const isYouTubeWatch = pageType?.home === 'yt' && pageType.type === 'watch'
  if (params.miniPlayerEnabled && isYouTubeWatch) {
    return { type: 'minimize-home' }
  }
  return { type: 'back' }
}

/**
 * Script injected into the YouTube web view to perform the "minimize + go home"
 * action:
 *   1. Enter the mini-player so the current video keeps playing in a corner
 *      (a no-op when the mini-player setting is disabled).
 *   2. Jump back to the root of the tab's session history in a single step,
 *      preserving the home feed. When there is no history to go back to (e.g.
 *      the app was opened directly on a video), fall back to loading home.
 */
export const MINIMIZE_AND_GO_HOME_SCRIPT = `;(function () {
  try {
    window.NouTube && window.NouTube.enterMini && window.NouTube.enterMini()
  } catch (e) {}
  try {
    var steps = (window.history.length || 1) - 1
    if (steps > 0) {
      window.history.go(-steps)
    } else {
      window.location.assign(window.location.origin + '/')
    }
  } catch (e) {}
})();`
