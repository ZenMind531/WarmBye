<template>
  <view class="capsule-list">
    <view class="capsule-item" v-for="c in capsules" :key="c.id" @click="goDetail(c.id)">
      <view class="capsule-card">
        <view class="capsule-type">
          <text>{{ c.type === 'voice' ? '🎵' : '🎬' }}</text>
        </view>
        <view class="capsule-body">
          <text class="capsule-title">{{ c.title || '未命名胶囊' }}</text>
          <text class="capsule-trigger">下次推送: {{ c.nextTriggerDate }}</text>
          <text class="capsule-status" :class="c.status">
            {{ c.status === 'pending' ? '等待中' : c.status === 'delivered' ? '已送达' : '已过期' }}
          </text>
        </view>
      </view>
    </view>

    <view class="empty" v-if="!capsules.length">
      <text class="empty-icon">💊</text>
      <text class="empty-text">创建第一颗时光胶囊</text>
      <text class="empty-desc">录制一段话，在未来的某个日子送给家人</text>
    </view>

    <view class="fab" @click="goCreate">
      <text class="fab-text">+</text>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { getCapsuleList } from '@/api/index'

const capsules = ref<any[]>([])

onMounted(async () => {
  try {
    const res = await getCapsuleList()
    capsules.value = res.data || []
  } catch (e) { /* 静默处理 */ }
})

function goDetail(id: number) { uni.navigateTo({ url: `/pages/capsule/detail?id=${id}` }) }
function goCreate() { uni.navigateTo({ url: '/pages/capsule/create' }) }
</script>

<style scoped>
.capsule-list { padding: 24rpx; padding-bottom: 120rpx; }
.capsule-item { margin-bottom: 20rpx; }
.capsule-card { display: flex; gap: 20rpx; background: #fff; border-radius: 20rpx; padding: 24rpx; box-shadow: 0 2rpx 12rpx rgba(0,0,0,0.04); }
.capsule-type { width: 80rpx; height: 80rpx; background: #fdf8f3; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 36rpx; }
.capsule-body { flex: 1; }
.capsule-title { font-size: 30rpx; font-weight: 600; color: #4a3728; display: block; }
.capsule-trigger { font-size: 24rpx; color: #9b8a7a; margin-top: 8rpx; display: block; }
.capsule-status { font-size: 22rpx; padding: 4rpx 16rpx; border-radius: 20rpx; display: inline-block; margin-top: 8rpx; }
.capsule-status.pending { background: #fff3e0; color: #e65100; }
.capsule-status.delivered { background: #e8f5e9; color: #2e7d32; }
.empty { text-align: center; padding: 200rpx 0; }
.empty-icon { font-size: 80rpx; display: block; margin-bottom: 20rpx; }
.empty-text { color: #6b5b4e; font-size: 32rpx; font-weight: 600; display: block; }
.empty-desc { color: #9b8a7a; font-size: 26rpx; margin-top: 12rpx; display: block; }
.fab { position: fixed; right: 40rpx; bottom: 120rpx; width: 96rpx; height: 96rpx; background: #6b5b4e; border-radius: 50%; display: flex; align-items: center; justify-content: center; box-shadow: 0 8rpx 24rpx rgba(107,91,78,0.3); }
.fab-text { color: #fff; font-size: 48rpx; line-height: 1; }
</style>
