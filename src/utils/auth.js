export const getToken = () => uni.getStorageSync('showCardToken') || ''

const CARDS_CACHE_PREFIX = 'showCardCardsCache'

export const setToken = (token) => {
  uni.setStorageSync('showCardToken', token)
}

export const clearToken = () => {
  uni.removeStorageSync('showCardToken')
}

export const getBaseUrl = () => uni.getStorageSync('showCardBaseUrl') || 'https://card.ideaseek.cn/api'

export const getDebugUserId = () => uni.getStorageSync('showCardDebugUserId') || ''

export const setDebugUserId = (userId) => {
  if (userId) {
    uni.setStorageSync('showCardDebugUserId', String(userId))
    return
  }

  uni.removeStorageSync('showCardDebugUserId')
}

export const getUserProfile = () => uni.getStorageSync('showCardUser') || null

export const setUserProfile = (profile) => {
  uni.removeStorageSync(CARDS_CACHE_PREFIX)
  uni.setStorageSync('showCardUser', profile)
}

export const clearUserProfile = () => {
  uni.removeStorageSync('showCardUser')
}

const resolveCardsCacheKey = (profile = getUserProfile()) => {
  const identity = profile?.id || profile?.userId || profile?.mobile || profile?.openid || ''

  return identity ? `${CARDS_CACHE_PREFIX}:${identity}` : CARDS_CACHE_PREFIX
}

export const getCardsCache = (profile) => {
  const cached = uni.getStorageSync(resolveCardsCacheKey(profile))
  return Array.isArray(cached) ? cached : []
}

export const setCardsCache = (list, profile) => {
  uni.removeStorageSync(CARDS_CACHE_PREFIX)
  uni.setStorageSync(resolveCardsCacheKey(profile), Array.isArray(list) ? list : [])
}

export const clearCardsCache = (profile) => {
  uni.removeStorageSync(CARDS_CACHE_PREFIX)
  uni.removeStorageSync(resolveCardsCacheKey(profile))
}

export const clearAuth = () => {
  clearToken()
  clearCardsCache()
  clearUserProfile()
}
