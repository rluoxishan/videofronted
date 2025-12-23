<template>
  <div class="upload-modal-overlay" v-if="visible" @click.self="handleClose">
    <div class="upload-modal">
      <div class="modal-header">
        <h3 class="modal-title">上传新作品</h3>
        <button class="close-btn" @click="handleClose">
          <i class="el-icon-close"></i>
        </button>
      </div>

      <div class="modal-body">
        <!-- 作品名称 -->
        <div class="form-item">
          <label class="form-label required">作品名称</label>
          <el-input
            v-model="form.content"
            placeholder="请输入作品名称（必填）"
            maxlength="50"
            show-word-limit
            @input="validateForm"
          ></el-input>
          <span v-if="!nameValid" class="error-tip">请输入作品名称（2-50个字）</span>
        </div>

        <!-- 作品类型 -->
        <div class="form-item">
          <label class="form-label required">作品类型</label>
          <el-select
            v-model="form.type"
            placeholder="请选择作品类型（必填）"
            @change="validateForm"
          >
            <el-option label="图片" value="image"></el-option>
            <el-option label="视频" value="video"></el-option>
          </el-select>
          <span v-if="!typeValid" class="error-tip">请选择作品类型</span>
        </div>

        <!-- 文件上传 -->
        <div class="form-item">
          <label class="form-label required">作品文件</label>
          <el-upload
            class="upload-demo"
            :action="uploadUrl"
            :headers="uploadHeaders"
            :file-list="fileList"
            :before-upload="beforeUpload"
            :on-success="handleUploadSuccess"
            :on-error="handleUploadError"
            :limit="1"
            :accept="acceptType"
            drag
          >
            <i class="el-icon-upload"></i>
            <div class="el-upload__text">
              拖放文件到此处，或<em>点击上传</em>
            </div>
            <div class="el-upload__tip" slot="tip">
              <span v-if="form.type === 'image'">支持上传 jpg/png/gif/webp 格式，单文件最大 10MB</span>
              <span v-if="form.type === 'video'">支持上传 mp4/mov/webm 格式，单文件最大 100MB</span>
              <span v-if="!form.type">请先选择作品类型</span>
            </div>
          </el-upload>
          <span v-if="!fileValid" class="error-tip">请上传对应的作品文件</span>
        </div>

        <!-- 作品标签 -->
        <div class="form-item">
          <label class="form-label">作品标签</label>
          <el-input
            v-model="form.tags"
            placeholder="请输入作品标签（多个标签用逗号分隔）"
            maxlength="100"
            show-word-limit
          ></el-input>
          <div class="form-tip">标签用于分类展示，建议不超过5个</div>
        </div>
      </div>

      <div class="modal-footer">
        <button class="btn btn-cancel" @click="handleClose">取消</button>
        <button 
          class="btn btn-confirm" 
          @click="handleSubmit"
          :disabled="!formValid || uploading"
        >
          <i v-if="uploading" class="el-icon-loading"></i>
          {{ uploading ? '上传中...' : '确认上传' }}
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
// 导入必要的依赖和API
import { ref, computed, watch } from 'vue';
import { ElUpload, ElInput, ElSelect, ElOption, ElMessage } from 'element-plus';
import { apiRequest } from '../../../utils/request'; // 导入封装的请求方法

// 定义所有需要的类型
// 上传文件成功响应类型
interface UploadFileResponse {
  code: number;
  msg: string;
  data: {
    url: string;
    cover?: string; // 视频封面
    id: string;
  };
}

// 提交作品响应类型（保持原定义，id 嵌套在 data 中）
interface SubmitContentResponse {
  id(arg0: string, id: any): unknown;
  code: number;
  msg: string;
  data: {
    id: string; // 作品ID
  };
}

// 表单数据类型
interface UploadForm {
  content: string; // 作品名称
  type: string;    // 作品类型（image/video）
  tags: string;    // 作品标签
  resourceUrl?: string; // 上传后的文件URL
  coverUrl?: string;    // 视频封面URL
}

// Props 定义
const props = defineProps<{
  visible: boolean; // 弹窗是否显示
}>();

// Emits 定义
const emit = defineEmits<{
  (e: 'close'): void;
  (e: 'success', id: string): void;
}>();

// 响应式数据
const form = ref<UploadForm>({
  content: '',
  type: '',
  tags: ''
});
const fileList = ref<any[]>([]);      // 上传文件列表
const uploading = ref(false);        // 是否正在上传
const uploadUrl = ref('');           // 上传接口地址
const uploadHeaders = ref({         // 上传请求头（带token）
  Authorization: localStorage.getItem('admin-token') || ''
});

// 计算属性：根据作品类型动态设置上传接受类型
const acceptType = computed(() => {
  if (form.value.type === 'image') return 'image/*';
  if (form.value.type === 'video') return 'video/*';
  return '';
});

// 表单验证相关
const nameValid = ref(false);   // 名称是否合法
const typeValid = ref(false);   // 类型是否选择
const fileValid = ref(false);   // 文件是否上传
const formValid = computed(() => {
  return nameValid.value && typeValid.value && fileValid.value;
});

// 监听作品类型变化，更新上传地址
watch(
  () => form.value.type,
  (type) => {
    if (type === 'image') {
      uploadUrl.value = import.meta.env.VITE_API_BASE + '/upload/image';
    } else if (type === 'video') {
      uploadUrl.value = import.meta.env.VITE_API_BASE + '/upload/video';
    } else {
      uploadUrl.value = '';
    }
    // 类型变化时重置文件列表和验证
    fileList.value = [];
    fileValid.value = false;
    validateForm();
  }
);

// 监听弹窗显示状态，重置表单
watch(
  () => props.visible,
  (newVal) => {
    if (newVal) {
      // 弹窗打开时重置所有状态
      form.value = { content: '', type: '', tags: '' };
      fileList.value = [];
      uploading.value = false;
      nameValid.value = false;
      typeValid.value = false;
      fileValid.value = false;
    }
  },
  { immediate: true }
);

// 表单验证
const validateForm = () => {
  // 名称验证：2-50个字
  nameValid.value = form.value.content.trim().length >= 2 && form.value.content.trim().length <= 50;
  // 类型验证：已选择
  typeValid.value = !!form.value.type;
  // 文件验证：已上传
  fileValid.value = fileList.value.length > 0 && fileList.value[0].status === 'success';
};

// 文件上传前校验
const beforeUpload = (file: File) => {
  // 校验文件大小
  const maxSize = form.value.type === 'image' ? 10 * 1024 * 1024 : 100 * 1024 * 1024;
  if (file.size > maxSize) {
    ElMessage.error(`文件大小不能超过${form.value.type === 'image' ? '10MB' : '100MB'}`);
    return false;
  }
  uploading.value = true;
  return true;
};

// 文件上传成功回调
const handleUploadSuccess = (response: UploadFileResponse) => {
  uploading.value = false;
  if (response.code === 200) {
    form.value.resourceUrl = response.data.url;
    form.value.coverUrl = response.data.cover; // 视频封面
    fileValid.value = true;
    ElMessage.success('文件上传成功');
  } else {
    fileValid.value = false;
    ElMessage.error(`文件上传失败：${response.msg || '未知错误'}`);
  }
  validateForm();
};

// 文件上传失败回调
const handleUploadError = (error: any) => {
  uploading.value = false;
  fileValid.value = false;
  ElMessage.error(`文件上传失败：${error.message || '网络异常'}`);
  validateForm();
};

// 提交作品（最终上传）
const handleSubmit = async () => {
  if (!formValid.value) return;

  try {
    uploading.value = true;
    const submitData = {
      content: form.value.content.trim(),
      type: form.value.type,
      tags: form.value.tags.split(',').map(tag => tag.trim()).filter(tag => tag),
      resource_url: form.value.resourceUrl,
      cover_url: form.value.coverUrl
    };

    const response = await apiRequest.post<SubmitContentResponse>('/content/create', submitData);
    
    if (response.code === 200) {
      ElMessage.success('作品上传成功');
      // ✅ 合规修复：unknown 桥接 + string 转换
      emit('success', (response.data.id as unknown) as string); 
      handleClose();
    } else {
      ElMessage.error(`作品提交失败：${response.msg || '未知错误'}`);
    }
  } catch (error) {
    ElMessage.error(`作品提交失败：${(error as Error).message || '网络异常'}`);
  } finally {
    uploading.value = false;
  }
};

// 关闭弹窗
const handleClose = () => {
  emit('close');
};
</script>

<style scoped>
/* 遮罩层 */
.upload-modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.6);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1500;
  padding: 20px;
  backdrop-filter: blur(2px);
}

/* 弹窗容器 */
.upload-modal {
  background-color: #fff;
  border-radius: 8px;
  width: 100%;
  max-width: 600px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.15);
  position: relative;
}

/* 弹窗头部 */
.modal-header {
  padding: 20px 24px;
  border-bottom: 1px solid #e5e7eb;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.modal-title {
  font-size: 18px;
  font-weight: 600;
  color: #303133;
  margin: 0;
}

.close-btn {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  border: none;
  background-color: transparent;
  color: #909399;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: color 0.3s, background-color 0.3s;
}

.close-btn:hover {
  color: #303133;
  background-color: #f9fafb;
}

/* 弹窗内容区 */
.modal-body {
  padding: 24px;
}

.form-item {
  margin-bottom: 20px;
}

.form-label {
  display: block;
  margin-bottom: 8px;
  font-size: 14px;
  color: #606266;
  font-weight: 500;
}

.form-label.required::after {
  content: '*';
  color: #f56c6c;
  margin-left: 4px;
}

.error-tip {
  display: block;
  margin-top: 4px;
  font-size: 12px;
  color: #f56c6c;
}

.form-tip {
  display: block;
  margin-top: 4px;
  font-size: 12px;
  color: #909399;
}

/* 上传组件样式 */
:deep(.el-upload) {
  width: 100%;
}

:deep(.el-upload-dragger) {
  width: 100%;
  padding: 30px 0;
}

/* 弹窗底部 */
.modal-footer {
  padding: 16px 24px;
  border-top: 1px solid #e5e7eb;
  display: flex;
  justify-content: flex-end;
  gap: 12px;
}

.btn {
  padding: 10px 20px;
  border-radius: 4px;
  border: none;
  cursor: pointer;
  font-size: 14px;
  font-weight: 500;
  transition: background-color 0.3s;
  display: flex;
  align-items: center;
  gap: 8px;
}

.btn-cancel {
  background-color: #f9fafb;
  color: #606266;
}

.btn-cancel:hover {
  background-color: #f3f4f6;
}

.btn-confirm {
  background-color: #409eff;
  color: #fff;
}

.btn-confirm:disabled {
  background-color: #b3d8ff;
  cursor: not-allowed;
}

.btn-confirm:not(:disabled):hover {
  background-color: #3399ff;
}
</style>