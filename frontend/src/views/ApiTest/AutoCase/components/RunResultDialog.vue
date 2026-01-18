<template>
  <el-dialog v-model="visible" title="用例运行结果" width="85%" :before-close="handleClose" class="run-result-dialog">
    <div class="result-content">
      <TestResultCard :result="runResult"/>
    </div>
    <template #footer>
      <div class="dialog-footer">
        <el-button @click="handleClose" type="danger" icon="CircleCloseFilled">关闭</el-button>
        <el-button type="primary" @click="handleRerun" icon="Promotion">重新运行</el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script setup>
import {ref, watch} from 'vue'
import TestResultCard from '@/components/common/TestResultCard.vue'

// Props
const props = defineProps({
  modelValue: {
    type: Boolean,
    default: false
  },
  runResult: {
    type: Object,
    default: () => ({
      status: 'pending',
      case_name: '',
      case_id: null,
      case_run_id: null,
      environmentName: '',
      start_time: null,
      end_time: null,
      duration: null,
      error_message: null,
      logs: [],
      case_data: {},
      request_info: []
    })
  }
})

// Emits
const emit = defineEmits(['update:modelValue', 'rerun'])

// 响应式数据
const visible = ref(props.modelValue)

// 监听 modelValue 变化
watch(() => props.modelValue, (newVal) => {
  visible.value = newVal
})

// 监听 visible 变化
watch(visible, (newVal) => {
  emit('update:modelValue', newVal)
})

// 方法
const handleClose = () => {
  visible.value = false
}

const handleRerun = () => {
  emit('rerun')
}
</script>

<style scoped>
.result-content {
  padding: 24px;
  max-height: 70vh;
  overflow-y: auto;
}

/* 自定义滚动条 */
.result-content::-webkit-scrollbar {
  width: 6px;
}

.result-content::-webkit-scrollbar-track {
  background: #f1f1f1;
  border-radius: 3px;
}

.result-content::-webkit-scrollbar-thumb {
  background: #c1c1c1;
  border-radius: 3px;
}

.result-content::-webkit-scrollbar-thumb:hover {
  background: #a8a8a8;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .run-result-dialog :deep(.el-dialog) {
    width: 95% !important;
    margin: 0 auto;
  }

  .result-content {
    padding: 16px;
    max-height: 60vh;
  }

  .run-result-dialog :deep(.el-dialog__header) {
    padding: 16px 20px;
  }

  .run-result-dialog :deep(.el-dialog__footer) {
    padding: 12px 20px;
  }
}
</style>