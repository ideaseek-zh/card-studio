<template>
  <view v-if="privacyState.visible" class="privacy-overlay">
    <view class="privacy-dialog" @tap.stop>
      <text class="privacy-dialog-title">{{ privacyState.contractName || '用户服务协议及隐私政策' }}</text>
      <text class="privacy-dialog-copy">
        欢迎使用智寻名片。在继续使用前，请阅读并同意微信官方隐私授权以及我们的《用户服务协议》《隐私政策》。
      </text>
      <text class="privacy-dialog-copy">
        我们会在您创建和展示电子名片时使用您主动填写的信息，并在上传 Logo、头像、背景图、宣传图时使用相册或相机能力选择图片。
      </text>
      <text v-if="privacyState.referrer" class="privacy-dialog-copy muted">
        当前触发授权的能力：{{ privacyState.referrer }}
      </text>
      <text class="privacy-dialog-link" @tap="handleOpenPrivacyContract">查看隐私详情</text>

      <view class="privacy-dialog-checkbox" @tap="togglePrivacyChecked">
        <view :class="['privacy-checkbox', { active: privacyState.checked }]">
          <text v-if="privacyState.checked" class="privacy-checkmark">✓</text>
        </view>
        <text class="privacy-checkbox-label">我已阅读并同意微信官方隐私授权及《用户服务协议》《隐私政策》</text>
      </view>

      <button
        :id="PRIVACY_AGREE_BUTTON_ID"
        :class="['privacy-btn-agree', { 'privacy-btn-agree-disabled': !privacyState.checked }]"
        :disabled="!privacyState.checked"
        open-type="agreePrivacyAuthorization"
        @agreeprivacyauthorization="handleAgree"
      >
        同意并继续
      </button>
      <button class="privacy-btn-decline" @tap="handleDecline">拒绝</button>
    </view>
  </view>
</template>

<script setup>
import {
  PRIVACY_AGREE_BUTTON_ID,
  agreePrivacyAuthorization,
  declinePrivacyAuthorization,
  openPrivacyContract,
  privacyState,
  togglePrivacyChecked,
} from '../../utils/privacy'

const handleAgree = () => {
  if (!privacyState.checked) {
    return
  }

  agreePrivacyAuthorization()
}

const handleDecline = () => {
  declinePrivacyAuthorization()
}

const handleOpenPrivacyContract = async () => {
  await openPrivacyContract()
}
</script>

<style lang="scss" scoped>
.privacy-overlay {
  position: fixed;
  inset: 0;
  z-index: 9999;
  display: flex;
  align-items: flex-end;
  justify-content: center;
  background: rgba(0, 0, 0, 0.55);
}

.privacy-dialog {
  width: 100%;
  max-height: 80vh;
  overflow-y: auto;
  box-sizing: border-box;
  padding: 48rpx 36rpx 60rpx;
  border-radius: 32rpx 32rpx 0 0;
  background: #fff;
}

.privacy-dialog-title {
  display: block;
  text-align: center;
  font-size: 36rpx;
  font-weight: 700;
  color: #1d1c1a;
}

.privacy-dialog-copy {
  display: block;
  margin-top: 20rpx;
  font-size: 26rpx;
  line-height: 1.7;
  color: #555;
}

.privacy-dialog-copy.muted {
  color: #7d84a1;
}

.privacy-dialog-link {
  display: block;
  margin-top: 16rpx;
  font-size: 26rpx;
  color: #1a6dff;
  text-decoration: underline;
}

.privacy-dialog-checkbox {
  display: flex;
  align-items: flex-start;
  gap: 12rpx;
  margin-top: 32rpx;
}

.privacy-checkbox {
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  width: 36rpx;
  height: 36rpx;
  margin-top: 4rpx;
  border: 2rpx solid #ccc;
  border-radius: 8rpx;
}

.privacy-checkbox.active {
  border-color: #1a6dff;
  background: #1a6dff;
}

.privacy-checkmark {
  color: #fff;
  font-size: 24rpx;
  font-weight: 700;
}

.privacy-checkbox-label {
  font-size: 26rpx;
  line-height: 1.6;
  color: #333;
}

.privacy-btn-agree {
  width: 100%;
  height: 88rpx;
  margin-top: 32rpx;
  border: none;
  border-radius: 999rpx;
  background: linear-gradient(100deg, #1786ff 0%, #8a43ff 100%);
  color: #fff;
  text-align: center;
  font-size: 28rpx;
  font-weight: 600;
  line-height: 88rpx;
}

.privacy-btn-agree-disabled {
  opacity: 0.4;
}

.privacy-btn-decline {
  width: 100%;
  height: 72rpx;
  margin-top: 16rpx;
  border: none;
  border-radius: 999rpx;
  background: transparent;
  color: #999;
  text-align: center;
  font-size: 26rpx;
  line-height: 72rpx;
}
</style>
