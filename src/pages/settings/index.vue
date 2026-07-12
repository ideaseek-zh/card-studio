<template>
  <view class="page">
    <view class="hero">
      <text class="hero-title">智寻名片 - 设置</text>
      <text class="hero-copy">这里用于管理名片系统的开放能力、账号权限说明与后续功能配置。</text>
    </view>

    <view class="panel">
      <text class="section-title">账号与权限</text>
      <text class="section-copy">当前版本已开放名片制作能力，登录用户均可正常创建、编辑和分享名片。</text>
      <text class="section-copy">后续如需补充企业级账号权限、管理员配置或更细粒度的角色控制，可在这里继续扩展。</text>

      <view class="placeholder-block">
        <text class="placeholder-tag">开放版</text>
        <text class="placeholder-copy">当前产品以快速创建与传播名片为主，设置页会持续补充更多管理能力。</text>
      </view>
    </view>
  </view>
</template>

<script setup>
import { onShow } from '@dcloudio/uni-app'

onShow(() => {
  uni.showTabBar()
})
// 当前设置页先承接开放版说明，后续可继续扩展账号、企业与系统管理能力。
</script>

<style lang="scss" scoped>
.page {
  min-height: 100vh;
  padding: 32rpx 28rpx 32rpx;
  box-sizing: border-box;
  background:
    radial-gradient(circle at 14% 14%, rgba(50, 138, 255, 0.26), transparent 24%),
    radial-gradient(circle at 84% 10%, rgba(138, 67, 255, 0.22), transparent 22%),
    linear-gradient(180deg, #f3f7ff 0%, #f7f2ff 52%, #ffffff 100%);
}

.hero,
.panel {
  border-radius: 32rpx;
  box-shadow: 0 24rpx 60rpx rgba(76, 94, 255, 0.12);
}

.hero {
  padding: 40rpx 36rpx;
  background: linear-gradient(135deg, #1a6dff 0%, #5c63ff 48%, #8a43ff 100%);
  color: #fff;
}

.hero-title {
  display: block;
  font-size: 48rpx;
  font-weight: 700;
}

.hero-copy {
  display: block;
  margin-top: 16rpx;
  font-size: 26rpx;
  line-height: 1.7;
  color: rgba(255, 255, 255, 0.84);
}

.panel {
  margin-top: 24rpx;
  padding: 34rpx 30rpx;
  background: rgba(255, 255, 255, 0.94);
}

.section-title {
  display: block;
  font-size: 32rpx;
  font-weight: 700;
  color: #1f2754;
}

.section-copy,
.empty-copy {
  display: block;
  margin-top: 16rpx;
  font-size: 26rpx;
  line-height: 1.8;
  color: #5f678a;
}

.placeholder-block {
  margin-top: 24rpx;
  padding: 28rpx 24rpx;
  border-radius: 24rpx;
  background: linear-gradient(180deg, #f6f8ff 0%, #eef3ff 100%);
}

.placeholder-tag {
  display: inline-flex;
  padding: 8rpx 18rpx;
  border-radius: 999rpx;
  font-size: 22rpx;
  font-weight: 600;
  color: #3557ff;
  background: rgba(63, 97, 255, 0.12);
}

.placeholder-copy {
  display: block;
  margin-top: 16rpx;
  font-size: 26rpx;
  line-height: 1.8;
  color: #5f678a;
}
</style>
