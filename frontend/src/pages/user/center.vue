<template>
  <view class="user-center">
    <view class="header" v-if="userStore.isLogin()">
      <image :src="userStore.userInfo?.avatarUrl || '/static/default-avatar.png'" mode="aspectFill" class="avatar" />
      <text class="nickname">{{ userStore.userInfo?.nickname || '纪念者' }}</text>
    </view>

    <view class="header" v-else>
      <button class="login-btn" open-type="getPhoneNumber" @getphonenumber="handleLogin">
        微信登录
      </button>
    </view>

    <view class="menu">
      <view class="menu-item" @click="goShare">
        <text>管理逝者档案</text>
        <text class="arrow">›</text>
      </view>
      <view class="menu-item" @click="goMemory">
        <text>我的记忆</text>
        <text class="arrow">›</text>
      </view>
      <view class="menu-item">
        <text>关于我们</text>
        <text class="arrow">›</text>
      </view>
    </view>

    <view class="logout" v-if="userStore.isLogin()" @click="userStore.logout()">
      <text>退出登录</text>
    </view>
  </view>
</template>

<script setup lang="ts">
import { useUserStore } from '@/store/user'
import { wxLogin } from '@/api/index'

const userStore = useUserStore()

async function handleLogin(e: any) {
  try {
    const { code } = await uni.login({ provider: 'weixin' })
    const res = await wxLogin({ code })
    userStore.setToken(res.data.token)
    userStore.setUserInfo(res.data.user)
  } catch (err) {
    console.error('登录失败', err)
  }
}

function goShare() { uni.navigateTo({ url: '/pages/share/list' }) }
function goMemory() { uni.navigateTo({ url: '/pages/memory/list' }) }
</script>

<style scoped>
.user-center { min-height: 100vh; background: #f5f5f5; }
.header { display: flex; flex-direction: column; align-items: center; padding: 60rpx 0 40rpx; background: #fff; margin-bottom: 20rpx; }
.avatar { width: 120rpx; height: 120rpx; border-radius: 50%; background: #f0ebe4; }
.nickname { font-size: 32rpx; color: #4a3728; margin-top: 16rpx; }
.login-btn { background: #6b5b4e; color: #fff; border: none; border-radius: 40rpx; padding: 20rpx 60rpx; font-size: 30rpx; }
.menu { background: #fff; border-radius: 16rpx; margin: 0 24rpx; }
.menu-item { display: flex; justify-content: space-between; padding: 28rpx 24rpx; border-bottom: 1rpx solid #f0ebe4; font-size: 28rpx; color: #4a3728; }
.menu-item:last-child { border-bottom: none; }
.arrow { color: #ccc; }
.logout { text-align: center; padding: 40rpx; color: #999; font-size: 28rpx; }
</style>
