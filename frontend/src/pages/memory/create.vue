<template>
  <view class="create-memory">
    <view class="form">
      <input v-model="form.title" placeholder="记忆标题" class="input" />
      <picker mode="date" @change="onDateChange">
        <view class="picker">{{ form.memoryDate || '选择日期' }}</view>
      </picker>
      <textarea v-model="form.content" placeholder="写下这段记忆..." class="textarea" />

      <view class="media-btns">
        <button class="media-btn" @click="chooseImage">📷 添加照片</button>
        <button class="media-btn" @click="chooseVideo">🎬 添加视频</button>
      </view>

      <view class="preview" v-if="previewUrls.length">
        <image v-for="(url, i) in previewUrls" :key="i" :src="url" mode="aspectFill" class="preview-img" />
      </view>
    </view>

    <button class="submit" @click="submit">保存记忆</button>
  </view>
</template>

<script setup lang="ts">
import { ref, reactive } from 'vue'
import { uploadFile } from '@/api/index'

const form = reactive({ title: '', content: '', memoryDate: '', mediaUrls: '' })
const previewUrls = ref<string[]>([])
const uploadedUrls = ref<string[]>([])

function onDateChange(e: any) { form.memoryDate = e.detail.value }

async function chooseImage() {
  const res = await uni.chooseImage({ count: 9, sizeType: ['compressed'] })
  for (const path of res.tempFilePaths) {
    previewUrls.value.push(path)
    const url = await uploadFile(path, 'memory')
    uploadedUrls.value.push(url)
  }
  form.mediaUrls = uploadedUrls.value.join(',')
}

async function chooseVideo() {
  const res = await uni.chooseVideo({ maxDuration: 60 })
  const url = await uploadFile(res.tempFilePath, 'memory')
  uploadedUrls.value.push(url)
  form.mediaUrls = uploadedUrls.value.join(',')
}

async function submit() {
  if (!form.title) { uni.showToast({ title: '请输入标题', icon: 'none' }); return }
  uni.showToast({ title: '已保存' })
  setTimeout(() => uni.navigateBack(), 1000)
  // TODO: 调用 createMemory API
}
</script>

<style scoped>
.create-memory { padding: 24rpx; }
.form { background: #fff; border-radius: 20rpx; padding: 24rpx; }
.input { height: 80rpx; font-size: 30rpx; border-bottom: 1rpx solid #f0ebe4; margin-bottom: 16rpx; }
.picker { padding: 20rpx 0; font-size: 28rpx; color: #9b8a7a; border-bottom: 1rpx solid #f0ebe4; margin-bottom: 16rpx; }
.textarea { width: 100%; height: 200rpx; font-size: 28rpx; padding: 16rpx 0; }
.media-btns { display: flex; gap: 20rpx; margin-top: 24rpx; }
.media-btn { flex: 1; background: #fdf8f3; color: #6b5b4e; font-size: 26rpx; border: none; border-radius: 12rpx; padding: 20rpx; text-align: center; }
.preview { display: flex; flex-wrap: wrap; gap: 12rpx; margin-top: 20rpx; }
.preview-img { width: 160rpx; height: 160rpx; border-radius: 12rpx; background: #f0ebe4; }
.submit { background: #6b5b4e; color: #fff; border: none; border-radius: 40rpx; margin-top: 40rpx; padding: 24rpx; font-size: 32rpx; }
</style>
