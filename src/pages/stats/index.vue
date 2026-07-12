<template>
  <view class="page">
    <view class="hero">
      <text class="hero-title">智寻名片 - 数据统计</text>
      <text class="hero-copy">{{ currentCardName ? `当前名片：${currentCardName}` : '自动展示默认名片或第一张名片的数据' }}</text>
    </view>

    <view v-if="!hasCard" class="empty-panel">
      <text class="empty-title">还没有可统计的名片</text>
      <text class="empty-copy">先创建并保存一张名片，统计数据就会自动出现在这里。</text>
    </view>

    <template v-else>
    <view class="summary">
      <view class="metric">
        <text class="metric-value">{{ stats.totalViews || 0 }}</text>
        <text class="metric-label">累计访问</text>
      </view>
      <view class="metric">
        <text class="metric-value">{{ stats.todayViews || 0 }}</text>
        <text class="metric-label">今日访问</text>
      </view>
    </view>

    <view class="panel">
      <text class="section-title">近 7 日趋势</text>
      <view v-for="item in stats.daily || []" :key="item.statDate" class="trend-row">
        <text>{{ item.statDate }}</text>
        <text>{{ item.viewCount }} 次</text>
      </view>
    </view>

      <view class="panel">
      <text class="section-title">最近访客</text>
      <view v-for="item in visitors" :key="item.id" class="visitor-row">
        <view>
          <text class="visitor-name">{{ item.viewerNickname || '匿名访客' }}</text>
          <text class="visitor-meta">{{ item.terminal }} · {{ item.viewedAt }}</text>
          <text class="visitor-city">城市：{{ item.viewerCity || '未知地区' }}</text>
        </view>
        <text class="visitor-mobile">{{ item.viewerMobile || '未授权手机号' }}</text>
      </view>
    </view>
    </template>
  </view>
</template>

<script setup>
import { onLoad, onShow } from '@dcloudio/uni-app'
import { ref } from 'vue'
import { cardApi } from '../../api/modules'

onShow(() => {
  uni.showTabBar()
})

const stats = ref({})
const visitors = ref([])
const currentCardName = ref('')
const hasCard = ref(true)

const resolveTargetCardId = async (queryId) => {
  if (queryId) {
    return queryId
  }

  const cards = await cardApi.list()
  const targetCard = cards.find((item) => item.isDefault) || cards[0]

  if (!targetCard) {
    hasCard.value = false
    return ''
  }

  currentCardName.value = targetCard.name || targetCard.personName || '我的名片'
  return targetCard.id
}

const loadStats = async (queryId) => {
  try {
    hasCard.value = true
    const targetCardId = await resolveTargetCardId(queryId)

    if (!targetCardId) {
      stats.value = {}
      visitors.value = []
      return
    }

    if (!currentCardName.value) {
      const detail = await cardApi.detail(targetCardId)
      currentCardName.value = detail.name || detail.personName || '我的名片'
    }

    stats.value = await cardApi.stats(targetCardId)
    visitors.value = await cardApi.visitors(targetCardId)
  } catch (error) {
    uni.showToast({
      title: error?.message || '统计数据加载失败',
      icon: 'none',
      duration: 2400,
    })
  }
}

onLoad(async (query) => {
  const cachedTargetId = uni.getStorageSync('showCardStatsTargetId') || ''
  const targetId = query.id || cachedTargetId

  if (cachedTargetId) {
    uni.removeStorageSync('showCardStatsTargetId')
  }

  await loadStats(targetId)
})
</script>

<style lang="scss" scoped>
.page {
  min-height: 100vh;
  padding: 28rpx 28rpx 32rpx;
  box-sizing: border-box;
  background:
    radial-gradient(circle at 16% 12%, rgba(69, 148, 255, 0.24), transparent 26%),
    radial-gradient(circle at 82% 10%, rgba(138, 67, 255, 0.2), transparent 22%),
    linear-gradient(180deg, #f2f7ff 0%, #f7f2ff 50%, #ffffff 100%);
}

.hero {
  padding: 34rpx 30rpx;
  border-radius: 30rpx;
  background: linear-gradient(135deg, #1a6dff 0%, #5c63ff 48%, #8a43ff 100%);
  box-shadow: 0 24rpx 56rpx rgba(76, 94, 255, 0.18);
}

.hero-title {
  display: block;
  color: #fff;
  font-size: 44rpx;
  font-weight: 700;
}

.hero-copy {
  display: block;
  margin-top: 12rpx;
  color: rgba(255, 255, 255, 0.82);
  font-size: 24rpx;
  line-height: 1.7;
}

.empty-panel,
.metric,
.panel {
  border-radius: 28rpx;
  background: rgba(255, 255, 255, 0.94);
  box-shadow: 0 18rpx 42rpx rgba(66, 85, 174, 0.1);
}

.empty-panel {
  margin-top: 22rpx;
  padding: 34rpx 28rpx;
}

.empty-title {
  display: block;
  font-size: 32rpx;
  font-weight: 700;
  color: #21295a;
}

.empty-copy {
  display: block;
  margin-top: 14rpx;
  font-size: 25rpx;
  line-height: 1.75;
  color: #5f678a;
}

.summary {
  margin-top: 22rpx;
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 18rpx;
}

.metric,
.panel {
  padding: 28rpx;
}

.metric {
  background: linear-gradient(135deg, #1b71ff 0%, #5d63ff 46%, #8a43ff 100%);
  color: #fff;
}

.metric-value {
  display: block;
  font-size: 52rpx;
  font-weight: 700;
}

.metric-label {
  display: block;
  margin-top: 10rpx;
  font-size: 24rpx;
  opacity: 0.8;
}

.panel {
  margin-top: 22rpx;
}

.section-title {
  display: block;
  margin-bottom: 16rpx;
  font-size: 30rpx;
  font-weight: 600;
}

.trend-row,
.visitor-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 18rpx 0;
  border-bottom: 2rpx solid rgba(29, 28, 26, 0.06);
}

.visitor-name {
  display: block;
  font-weight: 600;
}

.visitor-meta,
.visitor-mobile,
.visitor-city {
  color: #766d61;
  font-size: 24rpx;
}

.visitor-city {
  display: block;
  margin-top: 8rpx;
}
</style>
