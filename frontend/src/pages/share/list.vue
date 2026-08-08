<template>
  <view class="share-list">
    <view class="deceased-card" v-for="d in deceasedList" :key="d.id" @click="goMemory(d.id)">
      <image :src="d.coverUrl || d.avatarUrl || '/static/default-avatar.png'" mode="aspectFill" class="cover" />
      <view class="info">
        <text class="name">{{ d.name }}</text>
        <text class="dates">{{ d.birthDate }} ~ {{ d.deathDate }}</text>
        <text class="relation">{{ d.relationTag }}</text>
      </view>
      <text class="arrow">›</text>
    </view>

    <view class="add-card" @click="goCreate">
      <text class="add-icon">+</text>
      <text class="add-text">创建逝者档案</text>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { getDeceasedList } from '@/api/index'

const deceasedList = ref<any[]>([])

onMounted(async () => {
  try {
    const res = await getDeceasedList()
    deceasedList.value = res.data || []
  } catch (e) { /* 静默处理 */ }
})

function goMemory(id: number) { uni.navigateTo({ url: `/pages/memory/list?deceasedId=${id}` }) }
function goCreate() { uni.navigateTo({ url: '/pages/share/create' }) }
</script>

<style scoped>
.share-list { padding: 24rpx; }
.deceased-card { display: flex; align-items: center; gap: 20rpx; background: #fff; border-radius: 20rpx; padding: 24rpx; margin-bottom: 20rpx; box-shadow: 0 2rpx 12rpx rgba(0,0,0,0.04); }
.cover { width: 100rpx; height: 100rpx; border-radius: 16rpx; background: #f0ebe4; }
.info { flex: 1; }
.name { font-size: 32rpx; font-weight: 600; color: #4a3728; display: block; }
.dates { font-size: 24rpx; color: #9b8a7a; margin-top: 6rpx; display: block; }
.relation { font-size: 22rpx; color: #c4a882; margin-top: 4rpx; display: block; }
.arrow { font-size: 36rpx; color: #ccc; }
.add-card { display: flex; align-items: center; justify-content: center; gap: 12rpx; background: #fff; border: 2rpx dashed #e8e0d8; border-radius: 20rpx; padding: 40rpx; }
.add-icon { font-size: 40rpx; color: #c4a882; }
.add-text { font-size: 28rpx; color: #9b8a7a; }
</style>
