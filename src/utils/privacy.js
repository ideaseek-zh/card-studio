import { reactive } from 'vue'

export const PRIVACY_AGREE_BUTTON_ID = 'global-privacy-agree-btn'

const DEFAULT_PRIVACY_CONTRACT_NAME = '用户隐私保护指引'

export const privacyState = reactive({
  visible: false,
  checked: false,
  contractName: DEFAULT_PRIVACY_CONTRACT_NAME,
  referrer: '',
})

let hasRegisteredPrivacyListener = false
const pendingResolvers = []

const isFunction = (value) => typeof value === 'function'

const normalizePrivacySetting = (setting) => ({
  needAuthorization: Boolean(setting?.needAuthorization),
  privacyContractName: setting?.privacyContractName || DEFAULT_PRIVACY_CONTRACT_NAME,
})

const updatePrivacyModal = ({ visible, checked = privacyState.checked, contractName, referrer = '' }) => {
  privacyState.visible = visible
  privacyState.checked = checked
  privacyState.contractName = contractName || DEFAULT_PRIVACY_CONTRACT_NAME
  privacyState.referrer = referrer
}

const showPrivacyModal = async (referrer = '') => {
  const setting = normalizePrivacySetting(await getPrivacySetting())
  updatePrivacyModal({
    visible: true,
    checked: false,
    contractName: setting.privacyContractName,
    referrer,
  })
}

const flushPendingResolvers = (payload) => {
  while (pendingResolvers.length) {
    const resolve = pendingResolvers.shift()

    try {
      resolve(payload)
    } catch (error) {
      console.warn('resolve privacy authorization failed', error)
    }
  }
}

export const getPrivacySetting = () =>
  new Promise((resolve) => {
    if (!isFunction(uni?.getPrivacySetting)) {
      resolve(normalizePrivacySetting())
      return
    }

    uni.getPrivacySetting({
      success: (result) => resolve(normalizePrivacySetting(result)),
      fail: () => resolve(normalizePrivacySetting()),
    })
  })

export const registerPrivacyAuthorization = () => {
  if (hasRegisteredPrivacyListener || !isFunction(uni?.onNeedPrivacyAuthorization)) {
    return
  }

  hasRegisteredPrivacyListener = true

  uni.onNeedPrivacyAuthorization((resolve, eventInfo = {}) => {
    pendingResolvers.push(resolve)
    void showPrivacyModal(eventInfo?.referrer || '')
  })
}

export const requestPrivacyAuthorization = async (referrer = '') => {
  registerPrivacyAuthorization()

  const setting = await getPrivacySetting()
  if (!setting.needAuthorization) {
    return true
  }

  if (!isFunction(uni?.requirePrivacyAuthorize)) {
    await showPrivacyModal(referrer)
    throw new Error('当前微信版本过低，暂不支持官方隐私授权')
  }

  return new Promise((resolve, reject) => {
    uni.requirePrivacyAuthorize({
      success: () => resolve(true),
      fail: (error) => reject(error),
    })
  })
}

export const agreePrivacyAuthorization = () => {
  updatePrivacyModal({
    visible: false,
    checked: false,
    contractName: privacyState.contractName,
  })

  flushPendingResolvers({
    event: 'agree',
    buttonId: PRIVACY_AGREE_BUTTON_ID,
  })
}

export const declinePrivacyAuthorization = () => {
  updatePrivacyModal({
    visible: false,
    checked: false,
    contractName: privacyState.contractName,
  })

  flushPendingResolvers({
    event: 'disagree',
  })
}

export const togglePrivacyChecked = () => {
  privacyState.checked = !privacyState.checked
}

export const openPrivacyContract = () =>
  new Promise((resolve) => {
    if (isFunction(uni?.openPrivacyContract)) {
      uni.openPrivacyContract({
        success: () => resolve(true),
        fail: () => {
          uni.navigateTo({ url: '/pages/privacy/index' })
          resolve(false)
        },
      })
      return
    }

    uni.navigateTo({ url: '/pages/privacy/index' })
    resolve(false)
  })

export const normalizePrivacyAuthorizationErrorMessage = (error) => {
  const message = String(error?.errMsg || error?.message || '')
  const lowerMessage = message.toLowerCase()

  if (Number(error?.errno) === 112 || lowerMessage.includes('api scope is not declared in the privacy agreement')) {
    return '微信小程序后台的用户隐私保护指引尚未生效，请等待审核通过后再试'
  }

  if (lowerMessage.includes('privacy permission is not authorized') || lowerMessage.includes('disagree')) {
    return '需要同意微信官方隐私授权后才能继续使用'
  }

  return message || '隐私授权失败，请稍后重试'
}
