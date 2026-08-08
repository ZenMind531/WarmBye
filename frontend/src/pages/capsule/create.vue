<template>
  <view class="create-capsule">
    <view class="form">
      <input v-model="form.title" placeholder="给这颗胶囊起个名字" class="input" />

      <view class="type-chooser">
        <view class="type-btn" :class="{ active: form.type === 'voice' }" @click="form.type = 'voice'">
          <text class="type-icon">🎵</text>
          <text>录音</text>
        </view>
        <view class="type-btn" :class="{ active: form.type === 'video' }" @click="form.type = 'video'">
          <text class="type-icon">🎬</text>
          <text>录像</text>
        </view>
      </view>

      <textarea v-model="form.message" placeholder="附上一段话（选填）" class="textarea" />

      <!-- 触发设置 -->
      <view class="label">触发时间</view>
      <picker mode="selector" :range="triggerOptions" @change="onTriggerChange">
        <view class="picker">{{ triggerOptions[triggerIndex] }}</view>
      </picker>

      <view class="label">重复</view>
      <picker mode="selector" :range="repeatOptions" @change="onRepeatChange">
        <view class="picker">{{ repeatOptions[repeatIndex] }}</view>
      </picker>
    </view>

    <button class="submit" @click="submit">💊 封存胶囊</button>
  </view>
</template>

<script setup lang="ts">
import { ref, reactive } from 'vue'

const triggerOptions = ['生日', '忌日', '春节', '中秋', '自定义']
const repeatOptions = ['每年', '仅一次']
const triggerIndex = ref(0)
const repeatIndex = ref(0)

const form = reactive({
  title: '',
  type: 'voice',
  message: '',
  triggerRule: 'birthday',
  repeatType: 'yearly',
})

function onTriggerChange(e: any) {
  triggerIndex.value = e.detail.value
  const map = ['birthday', 'death_anniversary', 'spring_festival', 'mid_autumn', 'custom']
  form.triggerRule = map[e.detail.value]
}

function onRepeatChange(e: any) {
  repeatIndex.value = e.detail.value
  form.repeatType = e.detail.value === 0 ? 'yearly' : 'once'
}

async function submit() {
  if (!form.title) { uni.showToast({ title: '请输入标题', icon: 'none' }); return }
  uni.showToast({ title: '胶囊已封存' })
  setTimeout(() => uni.navigateBack(), 1000)
  // TODO: 调用 createCapsule API
}
</script>

<style scoped>
.create-capsule { padding: 24rpx; }
.form { background: #fff; border-radius: 20rpx; padding: 24rpx; }
.input { height: 80rpx; font-size: 30rpx; border-bottom: 1rpx solid #f0ebe4; margin-bottom: 24rpx; }
.type-chooser { display: flex; gap: 20rpx; margin-bottom: 24rpx; }
.type-btn { flex: 1; text-align: center; padding: 24rpx; border-radius: 16rpx; background: #f5f0eb; font-size: 28rpx; color: #9b8a7a; }
.type-btn.active { background: #6b5b4e; color: #fff; }
.type-icon { display: block; font-size: 40rpx; margin-bottom: 8rpx; }
.textarea { width: 100%; height: 160rpx; font-size: 28rpx; padding: 16rpx 0; }
.label { font-size: 26rpx; color: #9b8a7a; margin: 20rpx 0 8rpx; }
.picker { padding: 20rpx 0; font-size: 28rpx; color: #4a3728; border-bottom: 1rpx solid #f0ebe4; }
.submit { background: #6b5b4e; color: #fff; border: none; border-radius: 40rpx; margin-top: 40rpx; padding: 24rpx; font-size: 32rpx; }
</style>
