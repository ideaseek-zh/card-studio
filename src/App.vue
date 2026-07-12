<template>
  <view class="app-shell">
    <slot />
  </view>
</template>

<script setup>
import { onLaunch } from '@dcloudio/uni-app'
import { registerPrivacyAuthorization } from './utils/privacy'

const defaultBaseUrl = 'https://card.ideaseek.cn/api'
const legacyBaseUrls = ['http://127.0.0.1:8000/api', 'http://localhost:8000/api']

onLaunch(() => {
  const savedBaseUrl = uni.getStorageSync('showCardBaseUrl')
  if (!savedBaseUrl || legacyBaseUrls.includes(savedBaseUrl)) {
    uni.setStorageSync('showCardBaseUrl', defaultBaseUrl)
  }

  registerPrivacyAuthorization()
})
</script>

<style lang="scss">
page {
  background:
    radial-gradient(circle at top left, rgba(249, 202, 119, 0.28), transparent 35%),
    linear-gradient(180deg, #f9f5ee 0%, #f2ede4 100%);
  color: #1d1c1a;
  font-family: "Avenir Next", "PingFang SC", "Helvetica Neue", sans-serif;
}

.app-shell {
  min-height: 100vh;
}
</style>
