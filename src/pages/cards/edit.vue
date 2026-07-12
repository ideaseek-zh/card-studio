<template>
    <view class="page">
    <PrivacyAuthorizationModal />
    <view class="topbar">
      <text class="title">{{ form.id ? '智寻名片 - 编辑名片' : '智寻名片 - 新建名片' }}</text>
      <text class="caption">先完善基础信息，再补联系方式和企业绑定。</text>
    </view>

    <view class="section-card">
      <text class="section-title">基础资料</text>
      <view class="upload-grid">
        <view class="upload-card" @tap="chooseSingleImage('logo')">
          <image v-if="form.logoUrl" :src="form.logoUrl" mode="aspectFill" class="upload-preview" />
          <text v-else>上传 Logo</text>
        </view>
        <view class="upload-card" @tap="chooseSingleImage('avatar')">
          <image v-if="form.avatarUrl" :src="form.avatarUrl" mode="aspectFill" class="upload-preview" />
          <text v-else>上传头像</text>
        </view>
        <view class="upload-card" @tap="chooseSingleImage('background')">
          <image v-if="form.backgroundUrl" :src="form.backgroundUrl" mode="aspectFill" class="upload-preview" />
          <text v-else>上传背景</text>
        </view>
      </view>
      <input v-model="form.name" class="input" placeholder="名片名称" />
      <input v-model="form.personName" class="input" placeholder="姓名" />
      <input v-model="form.position" class="input" placeholder="职位" />
      <input v-model="form.companyName" class="input" placeholder="公司名称" />
      <input v-model="form.shortCompanyName" class="input" placeholder="公司简称" />
      <textarea v-model="form.bioHtml" class="textarea" placeholder="业务简介 / 个人简介（当前先以纯文本方式录入）" />
    </view>

    <view class="section-card">
      <text class="section-title">联系方式</text>
      <view class="contact-fixed-item">
        <text class="contact-label">手机号</text>
        <input v-model="contacts[0].content" class="input" placeholder="请填写手机号" />
      </view>
      <view class="contact-fixed-item">
        <text class="contact-label">公司地址</text>
        <input v-model="contacts[1].content" class="input" placeholder="请填写公司地址" />
      </view>
      <view class="contact-fixed-item">
        <text class="contact-label">邮箱</text>
        <input v-model="contacts[2].content" class="input" placeholder="请填写邮箱" />
      </view>
      <view class="contact-fixed-item">
        <text class="contact-label">网址</text>
        <input v-model="contacts[3].content" class="input" placeholder="请填写网址" />
      </view>
      <view class="contact-fixed-item">
        <text class="contact-label">微信号</text>
        <input v-model="contacts[4].content" class="input" placeholder="请填写微信号" />
      </view>
    </view>

    <view class="section-card">
      <view class="row-between">
        <text class="section-title">宣传图片</text>
        <text class="link" @tap="chooseGallery">上传图片</text>
      </view>
      <view class="gallery-list">
        <image
          v-for="(item, index) in mediaList"
          :key="index"
          :src="item.fileUrl"
          mode="aspectFill"
          class="gallery-item"
          @tap="previewGallery(index)"
        />
      </view>
    </view>

    <button class="save-btn" @tap="saveCard">保存名片</button>
  </view>
</template>

<script setup>
import { onLoad } from '@dcloudio/uni-app'
import { reactive, ref } from 'vue'
import { cardApi, uploadApi } from '../../api/modules'
import { getCardsCache, setCardsCache } from '../../utils/auth'
import PrivacyAuthorizationModal from '../../components/privacy-modal/index.vue'
import {
  normalizePrivacyAuthorizationErrorMessage,
  requestPrivacyAuthorization,
} from '../../utils/privacy'

const uploadLimitsKb = {
  logo: 5120,
  avatar: 5120,
  background: 4096,
  gallery: 4096,
}

const uploadCategoryLabels = {
  logo: 'Logo',
  avatar: '头像',
  background: '背景图',
  gallery: '图片',
}

const form = reactive({
  id: '',
  name: '',
  logoUrl: '',
  avatarUrl: '',
  backgroundUrl: '',
  personName: '',
  position: '',
  companyName: '',
  shortCompanyName: '',
  bioHtml: '',
})

const mediaList = ref([])
const initialMediaCount = ref(0)
const contactsDefaultOrder = { mobile: 0, address: 1, email: 2, website: 3, wechat: 4 }

const contacts = ref([
  { type: 'mobile', label: '手机号', content: '', isVisible: true, sortOrder: 0 },
  { type: 'address', label: '公司地址', content: '', isVisible: true, sortOrder: 1 },
  { type: 'email', label: '邮箱', content: '', isVisible: true, sortOrder: 2 },
  { type: 'website', label: '网址', content: '', isVisible: true, sortOrder: 3 },
  { type: 'wechat', label: '微信号', content: '', isVisible: true, sortOrder: 4 },
])

onLoad(async (query) => {
  uni.setNavigationBarTitle({
    title: query.id ? '智寻名片 - 编辑名片' : '智寻名片 - 新增名片',
  })

  if (!query.id) return
  const detail = await cardApi.detail(query.id)
  Object.assign(form, detail, { shortCompanyName: detail.companyShortName || '' })
  mediaList.value = detail.media || []
  initialMediaCount.value = mediaList.value.length

  // 回填已有联系方式到固定字段
  if (detail.contacts?.length) {
    const merged = contacts.value.map((item) => ({ ...item }))
    detail.contacts.forEach((item) => {
      const idx = contactsDefaultOrder[item.type]
      if (idx !== undefined) {
        merged[idx].content = item.content
      }
    })
    contacts.value = merged
  }
})

const uploadSingle = async (tempFilePath, category, field) => {
  const data = await uploadApi.upload(tempFilePath, category)
  form[field] = data.url
}

const showToast = (title, duration = 2500) => {
  uni.showToast({
    title,
    icon: 'none',
    duration,
  })
}

const ensureWithinSizeLimit = (file, category) => {
  const maxSizeKb = uploadLimitsKb[category] || 2048
  const fileSizeKb = Math.ceil((file?.size || 0) / 1024)

  if (fileSizeKb > maxSizeKb) {
    showToast(`${uploadCategoryLabels[category] || '图片'}不能超过 ${Math.ceil(maxSizeKb / 1024)}MB`)
    return false
  }

  return true
}

const isChooseImageCancelled = (error) => {
  const message = String(error?.errMsg || error?.message || '').toLowerCase()
  return message.includes('cancel')
}

const isChooseImagePermissionDenied = (error) => {
  const message = String(error?.errMsg || error?.message || '').toLowerCase()
  return message.includes('auth deny') || message.includes('authorize') || message.includes('permission')
}

const isPrivacyScopeDeclarationMissing = (error) => {
  const message = String(error?.errMsg || error?.message || '').toLowerCase()
  return Number(error?.errno) === 112 || message.includes('api scope is not declared in the privacy agreement')
}

const handleChooseImageFail = (error, category) => {
  if (isChooseImageCancelled(error)) {
    return
  }

  console.error(`choose image failed for ${category}`, error)

  if (isPrivacyScopeDeclarationMissing(error)) {
    uni.showModal({
      title: '需补充隐私声明',
      content: `微信已拦截${uploadCategoryLabels[category] || '图片'}选择接口。请先在微信小程序后台「设置 -> 服务内容声明 -> 用户隐私保护指引」中补充相册/相机或图片选择相关声明，再重新编译上传。`,
      showCancel: false,
    })
    return
  }

  if (isChooseImagePermissionDenied(error)) {
    uni.showModal({
      title: '无法访问相册',
      content: `请在系统设置中允许访问相册后，再上传${uploadCategoryLabels[category] || '图片'}。`,
      confirmText: '去设置',
      success: ({ confirm }) => {
        if (confirm && typeof uni.openSetting === 'function') {
          uni.openSetting({})
        }
      },
    })
    return
  }

  showToast(`选择${uploadCategoryLabels[category] || '图片'}失败，请重试`)
}

const normalizeChosenFiles = (result) => {
  const tempFiles = Array.isArray(result?.tempFiles) ? result.tempFiles : []
  const tempFilePaths = Array.isArray(result?.tempFilePaths)
    ? result.tempFilePaths
    : tempFiles.map((item) => item.tempFilePath || item.path).filter(Boolean)

  return {
    tempFilePaths,
    tempFiles: tempFiles.map((item, index) => ({
      ...item,
      tempFilePath: item.tempFilePath || item.path || tempFilePaths[index] || '',
    })),
  }
}

const chooseImages = async ({ count, category, success }) => {
  try {
    await requestPrivacyAuthorization(`上传${uploadCategoryLabels[category] || '图片'}`)
  } catch (error) {
    if (isPrivacyScopeDeclarationMissing(error)) {
      handleChooseImageFail(error, category)
      return
    }

    showToast(normalizePrivacyAuthorizationErrorMessage(error))
    return
  }

  const fallbackToChooseImage = () => {
    uni.chooseImage({
      count,
      success: (result) => success(normalizeChosenFiles(result)),
      fail: (error) => handleChooseImageFail(error, category),
    })
  }

  if (typeof uni.chooseMedia !== 'function') {
    fallbackToChooseImage()
    return
  }

  uni.chooseMedia({
    count,
    mediaType: ['image'],
    sizeType: ['compressed'],
    sourceType: ['album', 'camera'],
    success: (result) => success(normalizeChosenFiles(result)),
    fail: (error) => {
      if (isChooseImageCancelled(error) || isChooseImagePermissionDenied(error)) {
        handleChooseImageFail(error, category)
        return
      }

      console.warn(`choose media failed for ${category}, fallback to chooseImage`, error)
      fallbackToChooseImage()
    },
  })
}

const chooseSingleImage = (category) => {
  const fieldMap = {
    logo: 'logoUrl',
    avatar: 'avatarUrl',
    background: 'backgroundUrl',
  }

  void chooseImages({
    count: 1,
    category,
    success: async ({ tempFilePaths, tempFiles }) => {
      if (!ensureWithinSizeLimit(tempFiles?.[0], category)) {
        return
      }

      uni.showLoading({ title: '上传中' })
      try {
        await uploadSingle(tempFilePaths[0], category, fieldMap[category])
        showToast('上传成功')
      } catch (error) {
        showToast(error.message || `上传${uploadCategoryLabels[category] || '图片'}失败`)
      } finally {
        uni.hideLoading()
      }
    },
  })
}

const chooseGallery = () => {
  void chooseImages({
    count: 9,
    category: 'gallery',
    success: async ({ tempFilePaths, tempFiles }) => {
      uni.showLoading({ title: '上传中' })
      try {
        for (const [index, filePath] of tempFilePaths.entries()) {
          if (!ensureWithinSizeLimit(tempFiles?.[index], 'gallery')) {
            continue
          }

          const data = await uploadApi.upload(filePath, 'gallery')
          mediaList.value.push({
            mediaType: 'image',
            fileUrl: data.url,
            coverUrl: data.url,
          })
        }
        showToast('上传成功')
      } catch (error) {
        showToast(error.message || '上传图片失败')
      } finally {
        uni.hideLoading()
      }
    },
  })
}

const previewGallery = (index) => {
  uni.previewImage({
    current: index,
    urls: mediaList.value.map((item) => item.fileUrl),
  })
}

const syncLocalCardCache = (savedCard) => {
  const list = [...getCardsCache()]
  const nextCard = {
    ...savedCard,
    name: form.name,
    logoUrl: form.logoUrl,
    avatarUrl: form.avatarUrl,
    backgroundType: form.backgroundUrl ? 'custom' : 'public',
    backgroundUrl: form.backgroundUrl,
    personName: form.personName,
    position: form.position,
    companyName: form.companyName,
    shortCompanyName: form.shortCompanyName,
    bioHtml: form.bioHtml,
    status: 'published',
    contacts: contacts.value.map((item, index) => ({
      ...item,
      isVisible: true,
      sortOrder: index,
    })),
    media: mediaList.value.map((item, index) => ({
      ...item,
      sortOrder: index,
    })),
  }
  const currentIndex = list.findIndex((item) => Number(item.id) === Number(savedCard.id))

  if (currentIndex >= 0) {
    list.splice(currentIndex, 1, nextCard)
  } else {
    list.unshift(nextCard)
  }

  setCardsCache(list)
}

const saveCard = async () => {
  let loadingVisible = false
  const hideLoadingIfVisible = () => {
    if (!loadingVisible) {
      return
    }

    uni.hideLoading()
    loadingVisible = false
  }

  try {
    uni.showLoading({ title: '保存中' })
    loadingVisible = true

    const payload = {
      name: form.name,
      logoUrl: form.logoUrl,
      avatarUrl: form.avatarUrl,
      backgroundType: form.backgroundUrl ? 'custom' : 'public',
      backgroundUrl: form.backgroundUrl,
      personName: form.personName,
      position: form.position,
      companyName: form.companyName,
      shortCompanyName: form.shortCompanyName,
      bioHtml: form.bioHtml,
      status: 'published',
    }

    let saved
    try {
      saved = form.id ? await cardApi.update(form.id, payload) : await cardApi.create(payload)
    } catch (error) {
      throw new Error(error.message || '名片基础信息保存失败')
    }

    form.id = saved.id

    try {
      await cardApi.saveContacts(saved.id, {
        contacts: contacts.value.map((item, index) => ({
          ...item,
          isVisible: true,
          sortOrder: index,
        })),
      })
    } catch (error) {
      throw new Error(error.message || '联系方式保存失败')
    }

    const shouldSyncMedia = mediaList.value.length > 0 || initialMediaCount.value > 0
    if (shouldSyncMedia) {
      try {
        await cardApi.saveMedia(saved.id, {
          media: mediaList.value.map((item, index) => ({
            mediaType: 'image',
            fileUrl: item.fileUrl,
            coverUrl: item.coverUrl || item.fileUrl,
            sortOrder: index,
          })),
        })
      } catch (error) {
        throw new Error(error.message || '宣传图片保存失败')
      }
    }

    syncLocalCardCache(saved)

    hideLoadingIfVisible()
    showToast('保存成功')
    setTimeout(() => uni.navigateBack(), 600)
  } catch (error) {
    hideLoadingIfVisible()
    showToast(error.message || '保存失败')
  } finally {
    hideLoadingIfVisible()
  }
}
</script>

<style lang="scss" scoped>
.page {
  min-height: 100vh;
  padding: 32rpx 32rpx 40rpx;
  box-sizing: border-box;
  background: linear-gradient(180deg, #0f7bff 0%, #5d63ff 42%, #8a43ff 100%);
}

.topbar {
  display: flex;
  flex-direction: column;
  gap: 10rpx;
}

.title {
  display: block;
  font-size: 48rpx;
  font-weight: 700;
  color: #fff;
}

.caption {
  display: block;
  color: rgba(255, 255, 255, 0.8);
  font-size: 24rpx;
  line-height: 1.6;
}

.section-card {
  margin-top: 28rpx;
  padding: 28rpx;
  border-radius: 28rpx;
  background: #fff;
  box-shadow: 0 18rpx 48rpx rgba(29, 28, 26, 0.06);
}

.section-title {
  display: block;
  margin-bottom: 18rpx;
  font-size: 30rpx;
  font-weight: 600;
  color: #1d1c1a;
}

.upload-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 16rpx;
  margin-bottom: 16rpx;
}

.upload-card {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 160rpx;
  border-radius: 20rpx;
  background: #f5f7ff;
  color: #8e96ad;
  border: 2rpx dashed rgba(160, 166, 178, 0.7);
  overflow: hidden;
}

.upload-preview {
  width: 100%;
  height: 100%;
}

.input,
.textarea,
.picker {
  margin-bottom: 16rpx;
  padding: 0 20rpx;
  border-radius: 20rpx;
  background: #f5f7ff;
  font-size: 28rpx;
  color: #1d1c1a;
}

.input,
.picker {
  height: 84rpx;
  line-height: 84rpx;
}

.textarea {
  min-height: 180rpx;
  padding-top: 18rpx;
}

.row-between {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20rpx;
}

.link {
  color: #4c63ff;
  font-size: 24rpx;
  font-weight: 600;
}

.contact-fixed-item {
  margin-bottom: 18rpx;
}

.contact-label {
  display: block;
  font-size: 26rpx;
  font-weight: 600;
  color: #1d1c1a;
  margin-bottom: 8rpx;
}

.gallery-list {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 12rpx;
}

.gallery-item {
  width: 100%;
  height: 180rpx;
  border-radius: 16rpx;
}

.compact {
  margin-top: 12rpx;
}

.save-btn {
  margin-top: 28rpx;
  border-radius: 999rpx;
  min-width: 300rpx;
  height: 92rpx;
  line-height: 92rpx;
  color: #fff;
  background: linear-gradient(100deg, #1786ff 0%, #8a43ff 100%);
  box-shadow: 0 18rpx 34rpx rgba(58, 119, 255, 0.22);
  font-weight: 600;
  font-size: 28rpx;
}
</style>
