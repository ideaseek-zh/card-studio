<template>
  <view class="entry-page">
    <PrivacyAuthorizationModal />
    <view class="hero">
      <text class="eyebrow">IdeaSeek Show Card</text>
      <text class="title">智寻科技 - 电子名片</text>
      <text class="subtitle">快速创建、展示并分享你的电子名片，让客户更高效地认识你。</text>
    </view>

    <view class="panel">
      <text class="panel-title">开始使用</text>
      <text class="panel-copy">使用微信登录后即可进入名片工作台，创建、管理并分享你的专属电子名片。</text>

      <button
        class="primary-btn"
        :loading="loggingIn"
        @tap="handleLogin"
      >
        开始制作名片
      </button>

      <text class="panel-tip">登录后可继续完善头像、联系方式、企业信息与名片展示内容。</text>

      <view v-if="userState.loggedIn" class="status-card">
        <text class="status-title">当前状态</text>
        <text class="status-copy">登录状态：已登录</text>
        <text class="status-copy">可制作名片：{{ userState.canCreateCard ? '是' : '否' }}</text>
      </view>
    </view>
  </view>
</template>

<script setup>
import { onShow } from '@dcloudio/uni-app'
import { reactive, ref } from 'vue'
import { authApi } from '../../api/modules'
import { getUserProfile, setDebugUserId, setToken, setUserProfile } from '../../utils/auth'
import PrivacyAuthorizationModal from '../../components/privacy-modal/index.vue'
import {
  normalizePrivacyAuthorizationErrorMessage,
  requestPrivacyAuthorization,
} from '../../utils/privacy'

const form = reactive({
  baseUrl: uni.getStorageSync('showCardBaseUrl') || 'https://card.ideaseek.cn/api',
})

const existingUser = getUserProfile() || {}
const loggingIn = ref(false)
const userState = reactive({
  loggedIn: !!existingUser.id,
  canCreateCard: existingUser.canCreateCard !== false,
})

onShow(() => {
  uni.hideTabBar()
})

const normalizeLoginErrorMessage = (error) => {
  const message = String(error?.message || error?.errMsg || '')
  const lowerMessage = message.toLowerCase()

  if (lowerMessage.includes('timeout')) {
    return '微信登录超时。若当前是微信开发者工具游客模式，请先登录开发者工具后再重试'
  }

  if (lowerMessage.includes('invalid code') || message.includes('code 无效') || message.includes('code 已失效')) {
    return '当前微信登录 code 无效。请退出游客模式或先登录微信开发者工具，再重新进入小程序重试'
  }

  return message || '登录失败，请稍后重试'
}

const getWechatCode = () =>
  new Promise((resolve, reject) => {
    uni.login({
      provider: 'weixin',
      success: ({ code }) => {
        if (!code) {
          reject(new Error('未获取到微信登录 code，请重试'))
          return
        }

        resolve(code)
      },
      fail: (error) => {
        reject(new Error(error?.errMsg || '微信登录失败，请检查开发者工具登录状态'))
      },
    })
  })

const updateUserState = (user) => {
  userState.loggedIn = !!user?.id
  userState.canCreateCard = user?.canCreateCard !== false
}

const handleLogin = async () => {
  if (loggingIn.value) {
    return
  }

  try {
    await requestPrivacyAuthorization('创建电子名片')
  } catch (error) {
    uni.showToast({
      title: normalizePrivacyAuthorizationErrorMessage(error),
      icon: 'none',
      duration: 2600,
    })
    return
  }

  await doLogin()
}

const doLogin = async () => {
  loggingIn.value = true
  uni.showLoading({ title: '登录中' })
  let loadingVisible = true
  const hideLoadingIfVisible = () => {
    if (!loadingVisible) {
      return
    }

    uni.hideLoading()
    loadingVisible = false
  }

  try {
    uni.setStorageSync('showCardBaseUrl', form.baseUrl)
    setDebugUserId('')

    const code = await getWechatCode()
    const data = await authApi.login({ code })

    setToken(data.token)
    setUserProfile(data.user)
    updateUserState(data.user)

    hideLoadingIfVisible()
    uni.switchTab({ url: '/pages/cards/index' })
  } catch (error) {
    hideLoadingIfVisible()
    uni.showToast({
      title: normalizeLoginErrorMessage(error),
      icon: 'none',
      duration: 2600,
    })
  } finally {
    loggingIn.value = false
    hideLoadingIfVisible()
  }
}
</script>

<style lang="scss" scoped>
.entry-page {
  min-height: 100vh;
  padding: 40rpx 36rpx 32rpx;
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  justify-content: center;
  background:
    radial-gradient(circle at 18% 16%, rgba(56, 145, 255, 0.34), transparent 26%),
    radial-gradient(circle at 82% 22%, rgba(138, 67, 255, 0.28), transparent 24%),
    radial-gradient(circle at 72% 78%, rgba(91, 97, 255, 0.22), transparent 22%),
    linear-gradient(135deg, #eef4ff 0%, #f5efff 48%, #eef2ff 100%);
}

.hero {
  padding: 42rpx 40rpx;
  border-radius: 40rpx;
  background: linear-gradient(135deg, #1a6dff 0%, #5c63ff 48%, #8a43ff 100%);
  color: #fff;
  box-shadow: 0 30rpx 80rpx rgba(76, 94, 255, 0.24);
}

.eyebrow {
  display: block;
  font-size: 22rpx;
  letter-spacing: 6rpx;
  text-transform: uppercase;
  opacity: 0.72;
}

.title {
  display: block;
  margin-top: 20rpx;
  font-size: 54rpx;
  line-height: 1.18;
  font-weight: 700;
}

.subtitle {
  display: block;
  margin-top: 20rpx;
  font-size: 26rpx;
  line-height: 1.7;
  color: rgba(255, 255, 255, 0.82);
}

.panel {
  margin-top: 24rpx;
  padding: 40rpx 32rpx 32rpx;
  border-radius: 32rpx;
  background: rgba(255, 255, 255, 0.88);
  box-shadow: 0 24rpx 60rpx rgba(76, 94, 255, 0.12);
  backdrop-filter: blur(12rpx);
}

.panel-title {
  display: block;
  font-size: 32rpx;
  font-weight: 700;
  color: #24304f;
}

.panel-copy {
  display: block;
  margin-top: 16rpx;
  color: #5f678a;
  font-size: 26rpx;
  line-height: 1.7;
}

.primary-btn {
  margin-top: 28rpx;
  min-width: 300rpx;
  height: 96rpx;
  line-height: 96rpx;
  border-radius: 999rpx;
  font-size: 28rpx;
  font-weight: 600;
  color: #fff;
  background: linear-gradient(100deg, #1786ff 0%, #8a43ff 100%);
  box-shadow: 0 18rpx 34rpx rgba(58, 119, 255, 0.22);
}

.panel-tip {
  display: block;
  margin-top: 20rpx;
  font-size: 24rpx;
  line-height: 1.7;
  color: #7d84a1;
}

.status-card {
  margin-top: 26rpx;
  padding: 24rpx 24rpx 20rpx;
  border-radius: 24rpx;
  background: rgba(240, 245, 255, 0.9);
}

.status-title {
  display: block;
  font-size: 28rpx;
  font-weight: 700;
  color: #24304f;
}

.status-copy {
  display: block;
  margin-top: 10rpx;
  font-size: 24rpx;
  line-height: 1.6;
  color: #5f678a;
}
</style>
