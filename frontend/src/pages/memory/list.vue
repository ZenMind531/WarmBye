<template>
  <view class="memory-wall">
    <!-- 逝者选择 -->
    <scroll-view scroll-x class="deceased-bar" v-if="deceasedList.length">
      <view class="deceased-item"
            v-for="d in deceasedList" :key="d.id"
            :class="{ active: currentDeceasedId === d.id }"
            @click="switchDeceased(d.id)">
        <image :src="d.avatarUrl || '/static/default-avatar.png'" mode="aspectFill" class="avatar" />
        <text class="name">{{ d.name }}</text>
      </view>
    </scroll-view>

    <!-- 时间轴 -->
    <view class="timeline">
      <view class="timeline-item" v-for="m in memories" :key="m.id" @click="goDetail(m.id)">
        <view class="timeline-dot" />
        <view class="timeline-card">
          <image v-if="m.mediaUrls" :src="m.mediaUrls.split(',')[0]" mode="aspectFill" class="card-img" />
          <view class="card-body">
            <text class="card-title">{{ m.title }}</text>
            <text class="card-date">{{ m.memoryDate }}</text>
            <text class="card-content" v-if="m.content">{{ m.content.substring(0, 60) }}...</text>
          </view>
        </view>
      </view>
    </view>

    <!-- 空状态 -->
    <view class="empty" v-if="!memories.length && !loading">
      <text class="empty-icon">🌿</text>
      <text class="empty-text">还没有记忆，添加第一条吧</text>
    </view>

    <!-- 添加按钮 -->
    <view class="fab" @click="goCreate">
      <text class="fab-text">+</text>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { getDeceasedList, getMemoryList } from '@/api/index'

const deceasedList = ref<any[]>([])
const currentDeceasedId = ref<number>(0)
const memories = ref<any[]>([])
const loading = ref(true)

onMounted(async () => {
  try {
    const res = await getDeceasedList()
    deceasedList.value = res.data || []
    if (deceasedList.value.length) {
      currentDeceasedId.value = deceasedList.value[0].id
      await loadMemories()
    }
  } catch (e) { /* 静默处理 */ }
  loading.value = false
})

async function loadMemories() {
  if (!currentDeceasedId.value) return
  const res = await getMemoryList(currentDeceasedId.value)
  memories.value = res.data?.records || []
}

async function switchDeceased(id: number) {
  currentDeceasedId.value = id
  await loadMemories()
}

function goDetail(id: number) { uni.navigateTo({ url: `/pages/memory/detail?id=${id}` }) }
function goCreate() { uni.navigateTo({ url: '/pages/memory/create' }) }
</script>

<style scoped>
.memory-wall { padding-bottom: 120rpx; }
.deceased-bar { white-space: nowrap; padding: 20rpx 24rpx; background: #fff; }
.deceased-item { display: inline-flex; flex-direction: column; align-items: center; margin-right: 32rpx; }
.deceased-item .avatar { width: 80rpx; height: 80rpx; border-radius: 50%; background: #f0ebe4; }
.deceased-item .name { font-size: 22rpx; color: #9b8a7a; margin-top: 8rpx; }
.deceased-item.active .name { color: #6b5b4e; font-weight: 600; }
.deceased-item.active .avatar { border: 3rpx solid #6b5b4e; }
.timeline { padding: 32rpx 24rpx 0 48rpx; border-left: 2rpx solid #e8e0d8; margin-left: 48rpx; }
.timeline-item { position: relative; margin-bottom: 32rpx; }
.timeline-dot { position: absolute; left: -39rpx; top: 24rpx; width: 16rpx; height: 16rpx; border-radius: 50%; background: #c4a882; }
.timeline-card { background: #fff; border-radius: 16rpx; overflow: hidden; box-shadow: 0 2rpx 12rpx rgba(0,0,0,0.04); }
.card-img { width: 100%; height: 320rpx; background: #f5f0eb; }
.card-body { padding: 20rpx 24rpx; }
.card-title { font-size: 30rpx; font-weight: 600; color: #4a3728; display: block; }
.card-date { font-size: 24rpx; color: #9b8a7a; margin-top: 8rpx; display: block; }
.card-content { font-size: 26rpx; color: #6b5b4e; margin-top: 12rpx; display: block; }
.empty { text-align: center; padding: 200rpx 0; }
.empty-icon { font-size: 80rpx; display: block; margin-bottom: 20rpx; }
.empty-text { color: #9b8a7a; font-size: 28rpx; }
.fab { position: fixed; right: 40rpx; bottom: 120rpx; width: 96rpx; height: 96rpx; background: #6b5b4e; border-radius: 50%; display: flex; align-items: center; justify-content: center; box-shadow: 0 8rpx 24rpx rgba(107,91,78,0.3); }
.fab-text { color: #fff; font-size: 48rpx; line-height: 1; }
</style>
