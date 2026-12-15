import { computed } from 'vue'
import type { AdPlacement, Advertisement } from '~/types'
import { ADS } from '~/data/ads'
import { persistedRef } from './persist'
import { useToast } from './useToast'

interface AdState {
  ads: Advertisement[]
  hidden: string[]
  reported: string[]
  personalized: boolean
  /** Ad categories the user is happy to see */
  categories: Record<Advertisement['category'], boolean>
}

const state = persistedRef<AdState>('ads', () => ({
  ads: ADS,
  hidden: [],
  reported: [],
  personalized: true,
  categories: { technology: true, shopping: true, events: true, restaurants: true, entertainment: true, education: true },
}))

/**
 * Advertisement placement rules (enforced by where <Sponsored*> components are used):
 *  • never between chat messages, never full-screen, never over chat controls
 *  • max one ad per placement slot, clearly labelled "Sponsored"
 *  • every ad can be hidden or reported
 */
export function useAds() {
  const toast = useToast()

  const eligible = computed(() =>
    state.value.ads.filter(a =>
      a.status === 'active'
      && !state.value.hidden.includes(a.id)
      && !state.value.reported.includes(a.id)
      && state.value.categories[a.category],
    ),
  )

  /** Returns the n-th eligible ad for a placement (rotation by index) */
  function forPlacement(placement: AdPlacement, index = 0): Advertisement | undefined {
    const list = eligible.value.filter(a => a.placements.includes(placement))
    if (!list.length) return undefined
    return list[index % list.length]
  }

  function hide(id: string) {
    state.value.hidden.push(id)
    toast.info('Ad hidden', 'You\'ll see fewer ads like this')
  }

  function report(id: string, reason: string) {
    state.value.reported.push(id)
    toast.success('Ad reported', `Thanks — flagged as "${reason}"`)
  }

  function unhide(id: string) {
    state.value.hidden = state.value.hidden.filter(x => x !== id)
  }

  const isDismissed = (id: string) => state.value.hidden.includes(id) || state.value.reported.includes(id)

  function restoreHidden() {
    state.value.hidden = []
    state.value.reported = []
    toast.success('Hidden ads restored')
  }

  // ── Admin preview actions
  function setStatus(id: string, status: Advertisement['status']) {
    const ad = state.value.ads.find(a => a.id === id)
    if (ad) ad.status = status
  }

  function addAd(ad: Advertisement) {
    state.value.ads.unshift(ad)
  }

  return { state, eligible, forPlacement, hide, unhide, isDismissed, report, restoreHidden, setStatus, addAd }
}

export const AD_REPORT_REASONS = ['Misleading or scam', 'Offensive or inappropriate', 'Not relevant to me', 'Shown too often']
