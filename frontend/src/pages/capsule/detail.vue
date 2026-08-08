<template>
  <view class="capsule-detail">
    <view class="capsule-body">
      <text class="title">{{ capsule.title }}</text>
      <text class="type-badge">{{ capsule.type === 'voice' ? '🎵 语音' : '🎬 视频' }}</text>
      <text class="message" v-if="capsule.message">{{ capsule.message }}</text>

      <view class="info-row">
        <text>下次推送: {{ capsule.nextTriggerDate }}</text>
        <text>已推送 {{ capsule.deliveryCount || 0 }} 次</text>
      </view>

      <!-- 收件人列表 -->
      <view class="recipients" v-if="recipients.length">
        <text class="section-title">收件人</text>
        <view class="recipient-item" v-for="r in recipients" :key="r.id">
          <text>{{ r.userName }}</text>
          <text :class="{ read: r.isRead }">{{ r.isRead ? '已读' : '未读' }}</text>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'

const capsule = ref<any>({})
const recipients = ref<any[]>([])

onMounted(() => {
  // TODO: 加载胶囊详情
})
</script>

<style scoped>
.capsule-detail { padding: 24rpx; }
.capsule-body { background: #fff; border-radius: 20rpx; padding: 32rpx; }
.title { font-size: 36rpx; font-weight: 700; color: #4a3728; display: block; }
.type-badge { font-size: 24rpx; color: #c4a882; display: inline-block; margin-top: 12rpx; }
.message { font-size: 28rpx; color: #6b5b4e; line-height: 1.8; display: block; margin-top: 24rpx; }
.info-row { display: flex; justify-content: space-between; font-size: 24rpx; color: #9b8a7a; margin-top: 24rpx; padding-top: 24rpx; border-top: 1rpx solid #f0ebe4; }
.section-title { font-size: 28rpx; font-weight: 600; color: #4a3728; display: block; margin: 24rpx 0 16rpx; }
.recipient-item { display: flex; justify-content: space-between; padding: 16rpx 0; border-bottom: 1rpx solid #f0ebe4; font-size: 26rpx; }
.recipient-item .read { color: #2e7d32; }
</style>
