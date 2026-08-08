import { defineStore } from 'pinia'
import { ref } from 'vue'

interface UserInfo {
  id: number
  nickname: string
  avatarUrl: string
  phone: string
}

export const useUserStore = defineStore('user', () => {
  const token = ref<string>(uni.getStorageSync('token') || '')
  const userInfo = ref<UserInfo | null>(null)

  function setToken(t: string) {
    token.value = t
    uni.setStorageSync('token', t)
  }

  function setUserInfo(info: UserInfo) {
    userInfo.value = info
  }

  function logout() {
    token.value = ''
    userInfo.value = null
    uni.removeStorageSync('token')
    uni.reLaunch({ url: '/pages/index/index' })
  }

  function isLogin() {
    return !!token.value
  }

  return { token, userInfo, setToken, setUserInfo, logout, isLogin }
})
