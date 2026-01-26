<script setup lang="ts">
import { ref, watch, onUnmounted } from 'vue'
import { NModal, NButton, NFlex, NText, NSpin, NProgress, NIcon } from 'naive-ui'
import { Play, Pause, SkipBack, SkipForward, Volume2, VolumeX } from 'lucide-vue-next'

const props = defineProps<{
  show: boolean
  fileName: string
  audioUrl: string
  isLoading: boolean
}>()

const emit = defineEmits(['update:show'])

const showAudioModal = ref(props.show)
const audioRef = ref<HTMLAudioElement | null>(null)
const isPlaying = ref(false)
const currentTime = ref(0)
const duration = ref(0)
const volume = ref(1)
const isMuted = ref(false)
const playbackRate = ref(1)

const formatTime = (seconds: number): string => {
  const mins = Math.floor(seconds / 60)
  const secs = Math.floor(seconds % 60)
  return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
}

const togglePlay = () => {
  if (!audioRef.value) return
  
  if (isPlaying.value) {
    audioRef.value.pause()
  } else {
    audioRef.value.play()
  }
  isPlaying.value = !isPlaying.value
}

const handleTimeUpdate = () => {
  if (audioRef.value) {
    currentTime.value = audioRef.value.currentTime
    duration.value = audioRef.value.duration
  }
}

const handleSeek = (value: number) => {
  if (audioRef.value) {
    audioRef.value.currentTime = value
  }
}

const toggleMute = () => {
  if (!audioRef.value) return
  isMuted.value = !isMuted.value
  audioRef.value.muted = isMuted.value
}

const changeVolume = (value: number) => {
  if (audioRef.value) {
    volume.value = value
    audioRef.value.volume = value
    if (value === 0) {
      isMuted.value = true
      audioRef.value.muted = true
    } else {
      isMuted.value = false
      audioRef.value.muted = false
    }
  }
}

const skipBackward = () => {
  if (audioRef.value) {
    audioRef.value.currentTime = Math.max(0, audioRef.value.currentTime - 10)
  }
}

const skipForward = () => {
  if (audioRef.value) {
    audioRef.value.currentTime = Math.min(duration.value, audioRef.value.currentTime + 10)
  }
}

const changePlaybackRate = () => {
  if (audioRef.value) {
    const rates = [0.5, 0.75, 1, 1.25, 1.5, 2]
    const currentIndex = rates.indexOf(playbackRate.value)
    const nextIndex = (currentIndex + 1) % rates.length
    playbackRate.value = rates[nextIndex]
    audioRef.value.playbackRate = playbackRate.value
  }
}

const closeAudioModal = () => {
  if (audioRef.value) {
    audioRef.value.pause()
    audioRef.value = null
  }
  showAudioModal.value = false
}

watch(() => props.show, (val) => {
  showAudioModal.value = val
})

watch(showAudioModal, (val) => {
  emit('update:show', val)
})

onUnmounted(() => {
  if (audioRef.value) {
    audioRef.value.pause()
  }
})
</script>

<template>
  <n-modal 
    v-model:show="showAudioModal" 
    preset="card" 
    :title="`音频播放器 - ${fileName}`" 
    style="width: 500px;"
    :mask-closable="false"
    :draggable="true"
  >
    <template #header-extra>
      <n-flex v-if="isLoading" align="center">
        <n-spin size="small" />
        <n-text depth="3" style="font-size: 12px">
          加载音频中...
        </n-text>
      </n-flex>
    </template>
    
    <div v-if="!isLoading && audioUrl" class="audio-player-container">
      <div class="audio-info">
        <n-text strong>{{ fileName }}</n-text>
      </div>
      
      <div class="progress-container">
        <n-progress
          type="line"
          :percentage="duration ? (currentTime / duration) * 100 : 0"
          :show-indicator="false"
          @mousedown="handleSeek($event.offsetX / 300 * duration)"
        />
        <div class="time-display">
          <n-text depth="3" style="font-size: 12px">
            {{ formatTime(currentTime) }}
          </n-text>
          <n-text depth="3" style="font-size: 12px">
            {{ formatTime(duration) }}
          </n-text>
        </div>
      </div>
      
      <div class="audio-controls">
        <n-button
          text
          @click="skipBackward"
          :disabled="isLoading"
        >
          <n-icon :component="SkipBack" size="20" />
        </n-button>
        
        <n-button
          type="primary"
          circle
          @click="togglePlay"
          :disabled="isLoading"
        >
          <n-icon :component="isPlaying ? Pause : Play" size="24" />
        </n-button>
        
        <n-button
          text
          @click="skipForward"
          :disabled="isLoading"
        >
          <n-icon :component="SkipForward" size="20" />
        </n-button>
        
        <n-button
          text
          @click="toggleMute"
          :disabled="isLoading"
        >
          <n-icon :component="isMuted ? VolumeX : Volume2" size="20" />
        </n-button>
        
        <div class="volume-control">
          <n-progress
            type="line"
            :percentage="volume * 100"
            :show-indicator="false"
            :height="8"
            style="width: 80px;"
            @mousedown="changeVolume($event.offsetX / 80)"
          />
        </div>
        
        <n-button
          text
          @click="changePlaybackRate"
          :disabled="isLoading"
        >
          <n-text depth="3" style="font-size: 12px">
            {{ playbackRate.toFixed(2) }}x
          </n-text>
        </n-button>
      </div>
      
      <audio
        ref="audioRef"
        :src="audioUrl"
        @timeupdate="handleTimeUpdate"
        @loadedmetadata="handleTimeUpdate"
        @ended="isPlaying = false"
        @error="console.error('音频加载失败')"
        style="display: none;"
      />
    </div>
    
    <div v-else class="audio-loading-container">
      <n-flex justify="center" align="center" vertical style="height: 150px">
        <n-spin size="large" />
        <n-text>
          {{ isLoading ? '正在加载音频...' : '音频加载失败' }}
        </n-text>
      </n-flex>
    </div>
    
    <template #footer>
      <n-flex justify="end">
        <n-button 
          @click="closeAudioModal()" 
          type="primary"
        >
          关闭
        </n-button>
      </n-flex>
    </template>
  </n-modal>
</template>

<style scoped>
.audio-player-container {
  padding: 16px;
}

.audio-info {
  margin-bottom: 16px;
  text-align: center;
}

.progress-container {
  margin-bottom: 20px;
  position: relative;
  padding-top: 20px;
}

.time-display {
  display: flex;
  justify-content: space-between;
  margin-top: 4px;
}

.audio-controls {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 12px;
  margin-top: 24px;
}

.volume-control {
  margin-left: 12px;
}

.audio-loading-container {
  height: 150px;
  display: flex;
  justify-content: center;
  align-items: center;
}
</style>