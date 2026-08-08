<template>
  <view class="home">
    <!-- 顶部氛围 -->
    <view class="hero">
      <text class="hero-title">让告别有温度</text>
      <text class="hero-sub">在时光里，爱与记忆永不消逝</text>
    </view>

    <!-- 功能入口 -->
    <view class="grid">
      <view class="grid-item" @click="goMemory">
        <view class="grid-icon">📷</view>
        <text class="grid-label">时光记忆墙</text>
      </view>
      <view class="grid-item" @click="goCapsule">
        <view class="grid-icon">💊</view>
        <text class="grid-label">时光胶囊</text>
      </view>
      <view class="grid-item" @click="goShare">
        <view class="grid-icon">🤝</view>
        <text class="grid-label">共忆空间</text>
      </view>
      <view class="grid-item" @click="goMemorial">
        <view class="grid-icon">📖</view>
        <text class="grid-label">实体纪念</text>
      </view>
    </view>

    <!-- 最近记忆 -->
    <view class="section" v-if="memories.length">
      <text class="section-title">最近记忆</text>
      <view class="memory-item" v-for="m in memories" :key="m.id" @click="goMemoryDetail(m.id)">
        <image v-if="m.mediaUrls" :src="m.mediaUrls.split(',')[0]" mode="aspectFill" class="thumb" />
        <view class="memory-info">
          <text class="memory-title">{{ m.title || '未命名记忆' }}</text>
          <text class="memory-date">{{ m.memoryDate }}</text>
        </view>
      </view>
    </view>

    <!-- 未登录引导 -->
    <view class="login-guide" v-if="!userStore.isLogin()">
      <button class="login-btn" open-type="getPhoneNumber" @getphonenumber="handleLogin">
        微信一键登录
      </button>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useUserStore } from '@/store/user'
import { wxLogin, getMemoryList } from '@/api/index'

const userStore = useUserStore()
const memories = ref<any[]>([])

// 微信登录
async function handleLogin(e: any) {
  try {
    const { code } = await uni.login({ provider: 'weixin' })
    const res = await wxLogin({ code })
    userStore.setToken(res.data.token)
    userStore.setUserInfo(res.data.user)
    loadMemories()
  } catch (err) {
    console.error('登录失败', err)
  }
}

function loadMemories() {
  // TODO: 获取最近记忆
}

function goMemory() { uni.navigateTo({ url: '/pages/memory/list' }) }
function goCapsule() { uni.switchTab({ url: '/pages/capsule/list' }) }
function goShare() { uni.navigateTo({ url: '/pages/share/list' }) }
function goMemorial() { uni.switchTab({ url: '/pages/memorial/list' }) }
function goMemoryDetail(id: number) { uni.navigateTo({ url: `/pages/memory/detail?id=${id}` }) }
</script>

<style scoped>
.home {
  padding: 32rpx 24rpx;
  min-height: 100vh;
  background: linear-gradient(180deg, #fdf8f3 0%, #fff 30%);
}
.hero {
  padding: 60rpx 0 40rpx;
  text-align: center;
}
.hero-title {
  display: block;
  font-size: 44rpx;
  font-weight: 700;
  color: #4a3728;
  margin-bottom: 12rpx;
}
.hero-sub {
  font-size: 28rpx;
  color: #9b8a7a;
}
.grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 24rpx;
  margin: 40rpx 0;
}
.grid-item {
  background: #fff;
  border-radius: 20rpx;
  padding: 40rpx 0;
  text-align: center;
  box-shadow: 0 4rpx 20rpx rgba(0,0,0,0.04);
}
.grid-icon { font-size: 48rpx; margin-bottom: 12rpx; }
.grid-label { font-size: 28rpx; color: #4a3728; font-weight: 500; }
.section { margin-top: 40rpx; }
.section-title { font-size: 32rpx; font-weight: 600; color: #4a3728; margin-bottom: 20rpx; display: block; }
.memory-item { display: flex; align-items: center; gap: 20rpx; background: #fff; padding: 20rpx; border-radius: 16rpx; margin-bottom: 16rpx; box-shadow: 0 2rpx 12rpx rgba(0,0,0,0.03); }
.thumb { width: 120rpx; height: 120rpx; border-radius: 12rpx; background: #f0ebe4; }
.memory-info { flex: 1; }
.memory-title { font-size: 28rpx; color: #4a3728; }
.memory-date { font-size: 24rpx; color: #9b8a7a; display: block; margin-top: 8rpx; }
.login-guide { margin-top: 60rpx; display: flex; justify-content: center; }
.login-btn { background: #6b5b4e; color: #fff; border: none; border-radius: 40rpx; padding: 20rpx 60rpx; font-size: 30rpx; }
</style>
