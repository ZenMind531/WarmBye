<template>
  <view class="order-page">
    <view class="form">
      <text class="page-title">{{ orderType === 'book' ? '定制纪念册' : '定制二维码纪念卡' }}</text>
      <input v-model="form.receiverName" placeholder="收件人姓名" class="input" />
      <input v-model="form.receiverPhone" placeholder="收件人电话" class="input" />
      <input v-model="form.receiverAddress" placeholder="收件地址" class="input" />

      <view class="price-row">
        <text>预估价格</text>
        <text class="price">¥{{ orderType === 'book' ? '199' : '29' }} 起</text>
      </view>
    </view>

    <button class="submit" @click="submit">提交订单</button>
  </view>
</template>

<script setup lang="ts">
import { ref, reactive } from 'vue'
import { onLoad } from '@dcloudio/uni-app'

const orderType = ref('book')

onLoad((opt: any) => {
  orderType.value = opt?.type || 'book'
})

const form = reactive({
  receiverName: '',
  receiverPhone: '',
  receiverAddress: '',
})

async function submit() {
  if (!form.receiverName || !form.receiverPhone || !form.receiverAddress) {
    uni.showToast({ title: '请填写完整信息', icon: 'none' })
    return
  }
  uni.showToast({ title: '订单已提交' })
  setTimeout(() => uni.navigateBack(), 1000)
  // TODO: 调用下单 API + 微信支付
}
</script>

<style scoped>
.order-page { padding: 24rpx; }
.page-title { font-size: 32rpx; font-weight: 700; color: #4a3728; display: block; margin-bottom: 24rpx; }
.form { background: #fff; border-radius: 20rpx; padding: 32rpx 24rpx; }
.input { height: 80rpx; font-size: 28rpx; border-bottom: 1rpx solid #f0ebe4; margin-bottom: 16rpx; }
.price-row { display: flex; justify-content: space-between; padding-top: 24rpx; font-size: 28rpx; color: #4a3728; }
.price { font-weight: 700; color: #c4a882; }
.submit { background: #6b5b4e; color: #fff; border: none; border-radius: 40rpx; margin-top: 40rpx; padding: 24rpx; font-size: 32rpx; }
</style>
