<template>
  <view class="detail-page">
    <!-- 加载骨架屏 -->
    <view v-if="loading" class="detail-shell skeleton-shell">
      <view class="skeleton-card"></view>
      <view class="skeleton-avatar-row">
        <view class="skeleton-avatar"></view>
        <view class="skeleton-lines">
          <view class="skeleton-line w-60"></view>
          <view class="skeleton-line w-40"></view>
          <view class="skeleton-line w-50"></view>
        </view>
      </view>
      <view class="skeleton-section">
        <view class="skeleton-line w-30 skeleton-title"></view>
        <view class="skeleton-line w-80"></view>
        <view class="skeleton-line w-80"></view>
        <view class="skeleton-line w-80"></view>
      </view>
    </view>

    <view v-else class="detail-shell">
      <view class="card-stage">
        <view class="card-shell" :style="cardShellStyle">
          <view class="card-noise"></view>

          <view v-if="card.logoUrl" class="brand-mark">
            <image :src="card.logoUrl" mode="aspectFit" class="brand-logo" />
          </view>

          <view class="card-top">
            <view class="company-block">
              <text class="company-name">{{ card.companyName || '公司信息待完善' }}</text>
            </view>
          </view>

          <view class="card-middle">
            <view class="identity-block">
              <text class="person-name">{{ card.personName || '示例名片' }}</text>
              <view class="identity-divider"></view>
              <text class="person-job">{{ card.position || '职位待完善' }}</text>
            </view>
          </view>

          <view class="card-bottom">
            <view v-for="(item, index) in primaryContacts" :key="item.id || index" class="contact-line">
              <view class="contact-badge">
                <image v-if="item.type === 'mobile'" src="/static/images/phone.svg" mode="aspectFit" class="contact-icon" />
                <image v-else-if="item.type === 'wechat'" src="/static/images/wechat.svg" mode="aspectFit" class="contact-icon" />
                <image v-else-if="item.type === 'address'" src="/static/images/location.svg" mode="aspectFit" class="contact-icon" />
                <text v-else>{{ contactBadge(item) }}</text>
              </view>
              <text class="contact-text" @tap="handleContactTap(item)">{{ item.content }}</text>
            </view>
          </view>
        </view>
      </view>

      <view class="profile-panel">
        <image v-if="card.avatarUrl" :src="card.avatarUrl" mode="aspectFill" class="profile-avatar" />
        <view v-else class="profile-avatar profile-avatar-placeholder"></view>

        <view class="profile-copy">
          <text class="profile-name">{{ card.personName || '示例名片' }}</text>
          <text class="profile-job">{{ card.position || '职位待完善' }}</text>
          <text class="profile-company">{{ card.companyName || '公司信息待完善' }}</text>
        </view>
      </view>

      <view v-if="profileContactRows.length" class="profile-contact-summary">
        <text class="profile-contact-title">联系方式</text>

        <view
          v-for="(item, index) in profileContactRows"
          :key="`${item.type}-${index}`"
          class="profile-contact-summary-row"
          @tap="handleContactTap(item)"
        >
          <text class="profile-contact-summary-label">{{ item.label }}</text>
          <text class="profile-contact-summary-value">{{ item.content }}</text>
        </view>

        <view class="profile-intro-block">
          <text class="profile-intro-title">公司简介</text>
          <rich-text class="profile-intro-copy" :nodes="profileBioHtml" />
        </view>
      </view>

      <view class="detail-actions">
        <button
          class="detail-share-btn"
          open-type="share"
          :data-token="currentToken"
        >
          分享名片
        </button>
      </view>
    </view>

    <view class="content-stack">
      <view v-if="galleryImages.length" class="panel">
        <view class="panel-head">
          <text class="panel-title">宣传图片</text>
          <text class="panel-tip">{{ galleryImages.length }} 张</text>
        </view>

        <view class="gallery-grid">
          <image
            v-for="(item, index) in galleryImages"
            :key="item.id || index"
            :src="item.coverUrl || item.fileUrl"
            mode="aspectFill"
            class="gallery-item"
            @click="previewGallery(index)"
          />
        </view>
      </view>
    </view>
  </view>
</template>

<script setup>
import { computed, ref } from 'vue'
import { onLoad, onShareAppMessage } from '@dcloudio/uni-app'
import { publicCardApi } from '../../api/modules'

const defaultBioHtml = '<p>这是一张正在开发中的电子名片示例页。</p>'
const fallbackGradient = 'linear-gradient(125deg, #2d68f3 0%, #6b63f6 52%, #b45dff 100%)'

const card = ref({
  personName: '',
  position: '',
  companyName: '',
  companyShortName: '',
  contacts: [],
  media: [],
})
const currentToken = ref('demo-token')
const loading = ref(false)

const cardShellStyle = computed(() => ({
  backgroundImage: card.value.backgroundUrl
    ? `linear-gradient(135deg, rgba(10, 22, 76, 0.18), rgba(79, 25, 121, 0.28)), url(${card.value.backgroundUrl})`
    : fallbackGradient,
  backgroundSize: card.value.backgroundUrl ? 'cover' : 'auto',
  backgroundPosition: 'center',
}))

const profileBioHtml = computed(() => card.value.bioHtml || defaultBioHtml)
const allContacts = computed(() => card.value.contacts || [])
const sortedContacts = computed(() => {
  const list = [...allContacts.value]
  const order = ['mobile', 'wechat', 'address']
  list.sort((a, b) => {
    const ai = order.indexOf(a.type)
    const bi = order.indexOf(b.type)
    return (ai === -1 ? 99 : ai) - (bi === -1 ? 99 : bi)
  })
  return list
})
const primaryContacts = computed(() => sortedContacts.value.slice(0, 3))
const galleryImages = computed(() => (card.value.media || []).filter((item) => item.mediaType === 'image'))
const profileContactRows = computed(() => {
  const preferredTypes = ['mobile', 'wechat', 'email', 'website', 'address']

  return preferredTypes
    .map((type) => allContacts.value.find((item) => item.type === type && item.content))
    .filter(Boolean)
    .map((item) => ({
      type: item.type,
      label: contactName(item.type),
      content: item.content,
    }))
})

const contactName = (type) => {
  const map = {
    mobile: '手机',
    wechat: '微信',
    address: '地址',
    email: '邮箱',
    tel: '电话',
    website: '官网',
    fax: '传真',
    custom: '其他',
  }

  return map[type] || '联系'
}

const contactBadge = (item) => {
  const map = {
    mobile: '电',
    wechat: '微',
    address: '址',
    email: '邮',
    tel: '话',
    website: '网',
    fax: '传',
    custom: '信',
  }

  return map[item?.type] || '联'
}

const previewGallery = (index) => {
  uni.previewImage({
    current: index,
    urls: galleryImages.value.map((item) => item.fileUrl),
  })
}

const contactTypeLabel = (type) => {
  const map = {
    mobile: '手机',
    wechat: '微信',
    address: '地址',
    email: '邮箱',
    tel: '电话',
    website: '网址',
    fax: '传真',
    custom: '信息',
  }
  return map[type] || '信息'
}

const handleContactTap = (item) => {
  const content = (item.content || '').trim()

  if (!content) return

  if (item.type === 'mobile') {
    uni.makePhoneCall({
      phoneNumber: content,
    })
  } else {
    uni.setClipboardData({
      data: content,
      success: () => {
        uni.showToast({ title: `已复制该${contactTypeLabel(item.type)}`, icon: 'none' })
      },
    })
  }
}

onLoad(async (query) => {
  currentToken.value = query.token || 'demo-token'

  if (!query.token || query.token === 'demo-token') {
    card.value = {
      personName: 'IdeaSeek 顾问',
      position: '品牌增长合伙人',
      companyName: 'IdeaSeek Studio',
      companyShortName: 'IdeaSeek',
      bioHtml: '<p>聚焦企业名片、私域增长与品牌展示设计。</p>',
      totalViews: 128,
      contacts: [
        { id: 1, type: 'mobile', label: '手机', content: '13800000000' },
        { id: 2, type: 'wechat', label: '微信', content: 'ideaseek-card' },
        { id: 3, type: 'address', label: '地址', content: '深圳市南山区科技园' },
        { id: 4, type: 'website', label: '官网', content: 'https://example.com' },
        { id: 5, type: 'email', label: '邮箱', content: 'hello@example.com' },
      ],
      media: [],
    }
    return
  }

  loading.value = true
  try {
    card.value = await publicCardApi.detail(query.token)
    // 非阻塞：访问记录不阻塞页面渲染
    publicCardApi.visit(query.token, { terminal: 'miniapp' }).catch(() => {})
  } catch (error) {
    uni.showToast({
      title: error?.message || '名片加载失败',
      icon: 'none',
      duration: 2400,
    })
  } finally {
    loading.value = false
  }
})

onShareAppMessage((options) => {
  const dataset = options?.target?.dataset || {}
  const token = dataset.token || currentToken.value
  const name = card.value.personName || '我的名片'
  const shortCompanyName = card.value.companyShortName || ''

  return {
    title: shortCompanyName ? `${name} - ${shortCompanyName}` : name,
    path: `/pages/card/detail?token=${token || 'demo-token'}`,
  }
})
</script>

<style lang="scss" scoped>
.detail-page {
  min-height: 100vh;
  padding: 24rpx 22rpx 48rpx;
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  background:
    radial-gradient(circle at top right, rgba(99, 111, 255, 0.16), transparent 28%),
    linear-gradient(180deg, #f6efe3 0%, #efe5d7 100%);
}

.detail-shell {
  flex: 1;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  border-radius: 36rpx;
  background: #fff;
  box-shadow: 0 30rpx 70rpx rgba(55, 47, 124, 0.14);
}

.card-stage {
  position: relative;
}

.card-shell {
  position: relative;
  box-sizing: border-box;
  min-height: 382rpx;
  height: 382rpx;
  padding: 40rpx 28rpx 36rpx;
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

.card-noise {
  position: absolute;
  inset: 0;
  background:
    linear-gradient(145deg, rgba(255, 255, 255, 0.12), transparent 45%),
    radial-gradient(circle at bottom left, rgba(255, 255, 255, 0.08), transparent 36%);
}

.card-top,
.card-middle,
.card-bottom {
  position: relative;
  z-index: 1;
}

.card-top {
  padding-right: 240rpx;
}

.company-block {
  max-width: 100%;
}

.company-name {
  display: flex;
  align-items: center;
  color: #fff;
  font-size: 28rpx;
  line-height: 50rpx;
  font-weight: 300;
  word-break: break-word;
  height: 50rpx;
}

.card-middle {
  margin-top: 0;
}

.brand-mark {
  position: absolute;
  top: 40rpx;
  right: 28rpx;
  z-index: 2;
  width: 162rpx;
  height: 50rpx;
  display: flex;
  align-items: center;
  justify-content: center;
}

.brand-logo {
  width: 162rpx;
  height: 50rpx;
}

.identity-block {
  display: flex;
  align-items: center;
  gap: 20rpx;
  color: #fff;
  height: 60rpx;
}

.person-name {
  font-size: 20px;
  line-height: 1;
  font-weight: 500;
  white-space: nowrap;
}

.identity-divider {
  width: 2rpx;
  height: 50rpx;
  background: rgba(255, 255, 255, 0.34);
  flex-shrink: 0;
}

.person-job {
  font-size: 50rpx;
  line-height: 1.08;
  font-weight: 300;
  white-space: nowrap;
}

.card-bottom {
  margin-top: 76rpx;
  padding-top: 0;
  display: grid;
  gap: 8rpx;
}

.contact-line {
  display: flex;
  align-items: center;
  gap: 16rpx;
  color: #fff;
  height: 36rpx;
}

.contact-badge {
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
}

.contact-icon {
  width: 24rpx;
  height: 24rpx;
}

.contact-text {
  flex: 1;
  min-width: 0;
  font-size: 28rpx;
  line-height: 36rpx;
}

.profile-panel {
  display: flex;
  align-items: center;
  gap: 28rpx;
  padding: 32rpx 28rpx 8rpx;
  background: #fff;
}

.profile-avatar {
  width: 136rpx;
  height: 136rpx;
  border-radius: 18rpx;
  flex-shrink: 0;
  background: #eef1f8;
}

.profile-avatar-placeholder {
  background: linear-gradient(135deg, #dfe8ff 0%, #ece7ff 100%);
}

.profile-copy {
  min-width: 0;
  display: flex;
  flex-direction: column;
  justify-content: center;
}

.profile-name {
  font-size: 44rpx;
  line-height: 1.08;
  font-weight: 700;
  color: #000;
  height: 66rpx;
  display: flex;
  align-items: center;
}

.profile-job {
  font-size: 28rpx;
  line-height: 1.35;
  color: #000;
  height: 38rpx;
  display: flex;
  align-items: center;
}

.profile-company {
  font-size: 28rpx;
  line-height: 1.45;
  color: #000;
  word-break: break-word;
  height: 38rpx;
  display: flex;
  align-items: center;
}

.profile-contact-summary {
  flex: 1;
  padding: 48rpx 28rpx 24rpx;
  background: #fff;
}

.profile-contact-title {
  display: block;
  font-size: 32rpx;
  line-height: 1.5;
  font-weight: 700;
  color: #000;
  margin-bottom: 24rpx;
}

.profile-contact-summary-row {
  display: flex;
  align-items: flex-start;
  gap: 10rpx;
  margin-bottom: 10rpx;
}

.profile-contact-summary-row:last-child {
  margin-bottom: 0;
}

.profile-contact-summary-label {
  flex-shrink: 0;
  width: 72rpx;
  font-size: 32rpx;
  line-height: 1.5;
  font-weight: 500;
  color: rgba(0, 0, 0, 0.7);
}

.profile-contact-summary-value {
  flex: 1;
  min-width: 0;
  font-size: 32rpx;
  line-height: 1.5;
  font-weight: 500;
  color: rgba(0, 0, 0, 0.7);
  word-break: break-word;
}

.profile-intro-block {
  margin-top: 60rpx;
}

.profile-intro-title {
  display: block;
  font-size: 32rpx;
  line-height: 1.5;
  font-weight: 700;
  color: #000;
  margin-bottom: 24rpx;
}

.profile-intro-copy {
  color: rgba(0, 0, 0, 0.7);
  font-size: 32rpx;
  line-height: 1.8;
  font-weight: 500;
}

.content-stack {
  margin-top: 20rpx;
  position: relative;
  z-index: 2;
  display: grid;
  gap: 24rpx;
}

.detail-actions {
  padding: 8rpx 28rpx 34rpx;
  background: #fff;
}

.detail-share-btn {
  height: 88rpx;
  line-height: 88rpx;
  border-radius: 999rpx;
  border: none;
  font-size: 28rpx;
  font-weight: 600;
  color: #fff;
  background: linear-gradient(100deg, #1a74ff 0%, #3e67ff 52%, #8a43ff 100%);
  box-shadow: 0 16rpx 30rpx rgba(58, 119, 255, 0.2);
}

.detail-share-btn::after {
  border: none;
}

.panel {
  padding: 30rpx 28rpx;
  border-radius: 32rpx;
  background: rgba(255, 251, 245, 0.96);
  box-shadow: 0 20rpx 44rpx rgba(80, 62, 43, 0.08);
}

.panel-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20rpx;
  margin-bottom: 18rpx;
}

.panel-title {
  font-size: 32rpx;
  font-weight: 700;
  color: #231f1a;
}

.panel-tip {
  color: #8a7d6f;
  font-size: 24rpx;
}

.contact-row {
  padding: 20rpx 0;
  border-bottom: 2rpx solid rgba(48, 40, 31, 0.08);
}

.contact-row:last-child {
  border-bottom: none;
  padding-bottom: 0;
}

.contact-meta {
  display: flex;
  align-items: center;
  gap: 14rpx;
  margin-bottom: 12rpx;
}

.contact-dot {
  width: 42rpx;
  height: 42rpx;
  border-radius: 14rpx;
  background: linear-gradient(135deg, #325cf4, #9d66ff);
  color: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 22rpx;
  font-weight: 700;
  flex-shrink: 0;
}

.contact-label {
  color: #7d7164;
  font-size: 24rpx;
}

.contact-value {
  display: block;
  color: #1d1a16;
  font-size: 30rpx;
  line-height: 1.45;
  word-break: break-all;
}

.gallery-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 18rpx;
}

.gallery-item {
  width: 100%;
  height: 220rpx;
  border-radius: 24rpx;
}

@media (max-width: 420px) {
  .card-shell {
    min-height: 382rpx;
    padding: 40rpx 30rpx 34rpx;
  }

  .card-top {
    padding-right: 206rpx;
  }

  .card-middle {
    margin-top: 0;
  }

  .person-name {
    font-size: 54rpx;
  }

  .person-job {
    font-size: 46rpx;
  }

  .card-bottom {
    padding-top: 0;
    gap: 8rpx;
  }

  .contact-text {
    font-size: 26rpx;
  }

  .profile-avatar {
    width: 136rpx;
    height: 136rpx;
  }

  .profile-name {
    font-size: 44rpx;
  }

  .profile-job,
  .profile-company {
    font-size: 26rpx;
  }

  .profile-contact-title {
    font-size: 30rpx;
  }

  .profile-intro-title {
    font-size: 28rpx;
  }

  .profile-contact-summary-label,
  .profile-contact-summary-value,
  .profile-intro-copy {
    font-size: 26rpx;
  }
}

/* 骨架屏样式 */
.skeleton-shell {
  padding: 0;
  background: #fff;
}

.skeleton-card {
  height: 382rpx;
  background: linear-gradient(110deg, #ececec 8%, #f5f5f5 18%, #ececec 33%);
  background-size: 200% 100%;
  border-radius: 36rpx 36rpx 0 0;
  animation: skeleton-shimmer 1.5s ease-in-out infinite;
}

.skeleton-avatar-row {
  display: flex;
  align-items: center;
  gap: 28rpx;
  padding: 32rpx 28rpx 8rpx;
  background: #fff;
}

.skeleton-avatar {
  width: 136rpx;
  height: 136rpx;
  border-radius: 18rpx;
  background: linear-gradient(110deg, #ececec 8%, #f5f5f5 18%, #ececec 33%);
  background-size: 200% 100%;
  animation: skeleton-shimmer 1.5s ease-in-out infinite;
  flex-shrink: 0;
}

.skeleton-lines {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 16rpx;
}

.skeleton-line {
  height: 32rpx;
  border-radius: 8rpx;
  background: linear-gradient(110deg, #ececec 8%, #f5f5f5 18%, #ececec 33%);
  background-size: 200% 100%;
  animation: skeleton-shimmer 1.5s ease-in-out infinite;
}

.skeleton-line.w-30 { width: 30%; }
.skeleton-line.w-40 { width: 40%; }
.skeleton-line.w-50 { width: 50%; }
.skeleton-line.w-60 { width: 60%; }
.skeleton-line.w-80 { width: 80%; }

.skeleton-title {
  height: 36rpx;
  margin-bottom: 8rpx;
}

.skeleton-section {
  padding: 48rpx 28rpx 24rpx;
  background: #fff;
  display: flex;
  flex-direction: column;
  gap: 16rpx;
  border-radius: 0 0 36rpx 36rpx;
}

@keyframes skeleton-shimmer {
  0% { background-position: -200% 0; }
  100% { background-position: 200% 0; }
}
</style>
