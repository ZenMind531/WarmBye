<template>
  <view class="memory-detail">
    <image v-if="detail.mediaUrls" :src="detail.mediaUrls.split(',')[0]" mode="aspectFill" class="cover" />

    <view class="content">
      <text class="title">{{ detail.title || '未命名记忆' }}</text>
      <text class="date">{{ detail.memoryDate }}</text>
      <text class="text" v-if="detail.content">{{ detail.content }}</text>
    </view>

    <!-- 留言区 -->
    <view class="comments">
      <text class="section-title">留言 ({{ commentList.length }})</text>
      <view class="comment-item" v-for="c in commentList" :key="c.id">
        <text class="comment-user">{{ c.userName || '纪念者' }}</text>
        <text class="comment-text">{{ c.content }}</text>
        <text class="comment-time">{{ c.createdAt }}</text>
      </view>

      <view class="comment-input">
        <input v-model="commentText" placeholder="写下你的思念..." />
        <text class="send-btn" @click="sendComment">发送</text>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { getCommentList, createComment } from '@/api/index'

const detail = ref<any>({})
const commentList = ref<any[]>([])
const commentText = ref('')

onMounted(() => {
  // TODO: 加载记忆详情和留言
})

async function sendComment() {
  if (!commentText.value.trim()) return
  // TODO
}
</script>

<style scoped>
.cover { width: 100%; height: 500rpx; background: #f0ebe4; }
.content { padding: 32rpx 24rpx; background: #fff; }
.title { font-size: 36rpx; font-weight: 700; color: #4a3728; display: block; }
.date { font-size: 24rpx; color: #9b8a7a; margin-top: 12rpx; display: block; }
.text { font-size: 28rpx; color: #6b5b4e; margin-top: 24rpx; line-height: 1.8; display: block; }
.comments { padding: 24rpx; }
.section-title { font-size: 30rpx; font-weight: 600; color: #4a3728; display: block; margin-bottom: 20rpx; }
.comment-item { background: #fff; border-radius: 12rpx; padding: 20rpx; margin-bottom: 12rpx; }
.comment-user { font-size: 26rpx; color: #c4a882; }
.comment-text { font-size: 28rpx; color: #4a3728; display: block; margin-top: 8rpx; }
.comment-time { font-size: 22rpx; color: #ccc; display: block; margin-top: 8rpx; }
.comment-input { display: flex; align-items: center; gap: 16rpx; background: #fff; border-radius: 40rpx; padding: 12rpx 24rpx; margin-top: 20rpx; }
.comment-input input { flex: 1; height: 60rpx; font-size: 26rpx; }
.send-btn { color: #6b5b4e; font-size: 28rpx; font-weight: 600; }
</style>
