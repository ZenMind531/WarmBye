<template>
  <view class="memorial-page">
    <view class="card" @click="goOrder('book')">
      <view class="card-icon">📖</view>
      <view class="card-info">
        <text class="card-title">纪念册</text>
        <text class="card-desc">将数字记忆排版成精美纪念册，寄送到家</text>
        <text class="card-price">¥199 起</text>
      </view>
      <text class="arrow">›</text>
    </view>

    <view class="card" @click="goOrder('card')">
      <view class="card-icon">💳</view>
      <view class="card-info">
        <text class="card-title">二维码纪念卡</text>
        <text class="card-desc">扫码即可查看记忆，随身携带的思念</text>
        <text class="card-price">¥29 起</text>
      </view>
      <text class="arrow">›</text>
    </view>

    <!-- 历史订单 -->
    <view class="section" v-if="orders.length">
      <text class="section-title">我的订单</text>
      <view class="order-item" v-for="o in orders" :key="o.id">
        <text class="order-no">{{ o.orderNo }}</text>
        <text class="order-status">{{ o.status }}</text>
        <text class="order-amount">¥{{ o.amount }}</text>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref } from 'vue'

const orders = ref<any[]>([])

function goOrder(type: string) {
  uni.navigateTo({ url: `/pages/memorial/order?type=${type}` })
}
</script>

<style scoped>
.memorial-page { padding: 24rpx; }
.card { display: flex; align-items: center; gap: 24rpx; background: #fff; border-radius: 20rpx; padding: 32rpx 24rpx; margin-bottom: 20rpx; box-shadow: 0 2rpx 12rpx rgba(0,0,0,0.04); }
.card-icon { font-size: 56rpx; }
.card-info { flex: 1; }
.card-title { font-size: 32rpx; font-weight: 600; color: #4a3728; display: block; }
.card-desc { font-size: 24rpx; color: #9b8a7a; margin-top: 6rpx; display: block; }
.card-price { font-size: 26rpx; color: #c4a882; font-weight: 600; margin-top: 8rpx; display: block; }
.arrow { font-size: 36rpx; color: #ccc; }
.section { margin-top: 40rpx; }
.section-title { font-size: 30rpx; font-weight: 600; color: #4a3728; margin-bottom: 16rpx; display: block; }
.order-item { background: #fff; border-radius: 16rpx; padding: 24rpx; margin-bottom: 12rpx; display: flex; justify-content: space-between; }
.order-no { font-size: 24rpx; color: #6b5b4e; }
.order-status { font-size: 24rpx; color: #c4a882; }
.order-amount { font-size: 24rpx; color: #4a3728; font-weight: 600; }
</style>
