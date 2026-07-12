<template>
  <view class="page">
    <view class="topbar">
      <view>
        <text class="title">智寻名片 - 我的名片</text>
        <text class="caption">最多可创建 5 张，默认名片将优先对外展示。</text>
      </view>
    </view>

    <view v-if="cards.length" class="card-list">
      <view v-for="item in cards" :key="item.id" class="card-item" :data-token="item.shareToken" :data-person-name="item.personName" :data-company-short-name="item.companyShortName || ''" @tap="handleCardTap">
        <view class="card-head">
          <view>
            <text class="card-name">{{ item.name }}</text>
            <text class="card-meta">{{ item.personName }} · {{ item.position || '待完善职位' }}</text>
          </view>
          <text v-if="item.isDefault" class="badge">默认</text>
        </view>

        <view class="stats">
          <text>{{ item.companyName || '未绑定企业' }}</text>
          <text>总访问 {{ item.totalViews }}</text>
          <text>今日 {{ item.todayViews }}</text>
        </view>

        <view class="actions">
          <view class="action-btn" :data-id="item.id" @tap.stop="handleEdit">编辑</view>
          <view class="action-btn" :data-token="item.shareToken" @tap.stop="handlePreview">查看详情</view>
          <view v-if="!item.isDefault" class="action-btn" :data-id="item.id" @tap.stop="handleSetDefault">设默认</view>
          <view class="action-btn" :data-id="item.id" @tap.stop="handleStats">统计</view>
          <view class="action-btn action-danger" :data-id="item.id" @tap.stop="handleRemove">删除</view>
        </view>
      </view>
    </view>

    <view class="create-entry" :class="{ 'create-entry-after-list': cards.length }" @tap="goCreate">
      <view class="create-entry-inner">
        <view class="create-icon">+</view>
        <text class="create-label">制作新名片</text>
      </view>
    </view>
  </view>
</template>

<script setup>
import { onShareAppMessage, onShow } from '@dcloudio/uni-app'
import { ref } from 'vue'
import { cardApi } from '../../api/modules'
import { getCardsCache, getUserProfile, setCardsCache } from '../../utils/auth'

const cards = ref(getCardsCache())
const persistCards = (list) => {
  cards.value = list
  setCardsCache(list)
}

const fetchCards = async () => {
  try {
    const list = await cardApi.list()
    persistCards(Array.isArray(list) ? list : [])
  } catch (error) {
    uni.showToast({ title: error.message || '加载失败', icon: 'none' })
  }
}

onShow(() => {
  uni.showTabBar()
  fetchCards()
})

const goCreate = () => {
  const user = getUserProfile()

  if (!user?.id) {
    uni.showToast({ title: '请先在首页登录', icon: 'none' })
    return
  }

  uni.navigateTo({ url: '/pages/cards/edit' })
}

const getDataset = (event) => event?.currentTarget?.dataset || {}

const handleCardTap = (event) => {
  const { token } = getDataset(event)
  if (token) {
    uni.navigateTo({ url: `/pages/card/detail?token=${token}` })
  }
}

const handleEdit = (event) => {
  const { id } = getDataset(event)
  uni.navigateTo({ url: `/pages/cards/edit?id=${id}` })
}

const handlePreview = (event) => {
  const { token } = getDataset(event)

  if (!token) {
    uni.showToast({ title: '当前名片缺少分享标识', icon: 'none' })
    return
  }

  uni.navigateTo({ url: `/pages/card/detail?token=${token}` })
}

const handleSetDefault = async (event) => {
  const { id } = getDataset(event)
  await cardApi.setDefault(id)
  persistCards(
    cards.value.map((item) => ({
      ...item,
      isDefault: Number(item.id) === Number(id),
    }))
  )
  uni.showToast({ title: '已设为默认', icon: 'none' })
  fetchCards()
}

const handleStats = (event) => {
  const { id } = getDataset(event)
  if (id) {
    uni.setStorageSync('showCardStatsTargetId', String(id))
  }

  uni.switchTab({ url: '/pages/stats/index' })
}

const handleRemove = (event) => {
  const { id } = getDataset(event)
  uni.showModal({
    title: '删除名片',
    content: '删除后将从列表移除，是否继续？',
    success: async ({ confirm }) => {
      if (!confirm) return
      await cardApi.remove(id)
      persistCards(cards.value.filter((item) => Number(item.id) !== Number(id)))
      uni.showToast({ title: '已删除', icon: 'none' })
      fetchCards()
    },
  })
}

onShareAppMessage((options) => {
  const dataset = options?.target?.dataset || {}
  const token = dataset.token
  const name = dataset.name || dataset.personName || '我的名片'
  const companyShortName = dataset.companyShortName || ''

  if (!token) {
    return {
      title: '智寻科技 - 电子名片',
      path: '/pages/entry/index',
    }
  }

  return {
    title: companyShortName ? `${name} - ${companyShortName}` : name,
    path: `/pages/card/detail?token=${token}`,
  }
})
</script>

<style lang="scss" scoped>
.page {
  min-height: 100vh;
  padding: 32rpx 32rpx 32rpx;
  box-sizing: border-box;
  background: linear-gradient(180deg, #0f7bff 0%, #5d63ff 42%, #8a43ff 100%);
}

.topbar {
  display: flex;
  align-items: flex-start;
  gap: 20rpx;
}

.title {
  display: block;
  font-size: 48rpx;
  font-weight: 700;
  color: #fff;
}

.caption {
  display: block;
  margin-top: 10rpx;
  color: rgba(255, 255, 255, 0.8);
  font-size: 24rpx;
  line-height: 1.6;
}

.card-list {
  margin-top: 28rpx;
  display: grid;
  gap: 22rpx;
}

.create-entry {
  margin-top: 28rpx;
  min-height: 220rpx;
  border-radius: 28rpx;
  border: 2rpx dashed rgba(160, 166, 178, 0.9);
  background: rgba(255, 255, 255, 0.96);
  box-shadow: 0 18rpx 48rpx rgba(29, 28, 26, 0.06);
  display: flex;
  align-items: center;
  justify-content: center;
}

.create-entry-after-list {
  margin-top: 24rpx;
}

.create-entry-inner {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 14rpx;
  color: #a2a7b3;
}

.create-icon {
  width: 42rpx;
  height: 42rpx;
  border-radius: 50%;
  border: 2rpx solid currentColor;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 30rpx;
  line-height: 1;
  font-weight: 500;
  box-sizing: border-box;
}

.create-label {
  font-size: 28rpx;
  line-height: 1;
  font-weight: 500;
}

.card-item {
  padding: 28rpx;
  border-radius: 28rpx;
  background: #fff;
  box-shadow: 0 18rpx 48rpx rgba(29, 28, 26, 0.06);
}

.card-head,
.stats,
.actions {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.card-name {
  display: block;
  font-size: 34rpx;
  font-weight: 600;
}

.card-meta,
.stats {
  margin-top: 10rpx;
  color: #746c62;
  font-size: 24rpx;
}

.stats {
  gap: 20rpx;
  justify-content: flex-start;
}

.actions {
  margin-top: 22rpx;
  justify-content: flex-start;
  gap: 12rpx;
  flex-wrap: wrap;
}

.action-btn {
  min-width: 120rpx;
  border-radius: 999rpx;
  background: linear-gradient(100deg, #1786ff 0%, #8a43ff 100%);
  color: #fff;
  box-shadow: 0 12rpx 24rpx rgba(58, 119, 255, 0.18);
  border: none;
  padding: 0 24rpx;
  min-height: 58rpx;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 24rpx;
  line-height: 1;
  font-weight: 600;
  box-sizing: border-box;
}

.action-danger {
  background: linear-gradient(100deg, #ff6b6b 0%, #ff8b5e 100%);
  box-shadow: 0 12rpx 24rpx rgba(255, 107, 107, 0.18);
}

.badge {
  padding: 8rpx 18rpx;
  border-radius: 999rpx;
  background: #edd2b5;
  color: #7d461a;
  font-size: 22rpx;
}

</style>
