<template>
  <view class="create-deceased">
    <view class="form">
      <input v-model="form.name" placeholder="姓名 *" class="input" />
      <picker mode="date" @change="(e: any) => form.birthDate = e.detail.value">
        <view class="picker">{{ form.birthDate || '出生日期' }}</view>
      </picker>
      <picker mode="date" @change="(e: any) => form.deathDate = e.detail.value">
        <view class="picker">{{ form.deathDate || '逝世日期' }}</view>
      </picker>
      <input v-model="form.relationTag" placeholder="与您的关系（如：父亲）" class="input" />
      <textarea v-model="form.biography" placeholder="生平简介..." class="textarea" />
    </view>

    <button class="submit" @click="submit">创建档案</button>
  </view>
</template>

<script setup lang="ts">
import { reactive } from 'vue'
import { createDeceased } from '@/api/index'

const form = reactive({
  name: '',
  birthDate: '',
  deathDate: '',
  relationTag: '',
  biography: '',
})

async function submit() {
  if (!form.name) { uni.showToast({ title: '请输入姓名', icon: 'none' }); return }
  try {
    await createDeceased(form)
    uni.showToast({ title: '创建成功' })
    setTimeout(() => uni.navigateBack(), 1000)
  } catch (e) { /* 已由 request 统一提示 */ }
}
</script>

<style scoped>
.create-deceased { padding: 24rpx; }
.form { background: #fff; border-radius: 20rpx; padding: 24rpx; }
.input { height: 80rpx; font-size: 30rpx; border-bottom: 1rpx solid #f0ebe4; margin-bottom: 16rpx; }
.picker { padding: 20rpx 0; font-size: 28rpx; color: #9b8a7a; border-bottom: 1rpx solid #f0ebe4; margin-bottom: 16rpx; }
.textarea { width: 100%; height: 200rpx; font-size: 28rpx; padding: 16rpx 0; }
.submit { background: #6b5b4e; color: #fff; border: none; border-radius: 40rpx; margin-top: 40rpx; padding: 24rpx; font-size: 32rpx; }
</style>
