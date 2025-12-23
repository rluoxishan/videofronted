// utils/video-uploader.js
export default class VideoUploader {
  constructor(options = {}) {
    // 分片大小配置（微信小程序建议5MB）
    this.chunkSize = options.chunkSize || 5 * 1024 * 1024;
    // 分片阈值（超过50MB进行分片）
    this.thresholdSize = options.thresholdSize || 50 * 1024 * 1024;
    // 并发数（小程序建议3-5个）
    this.concurrency = options.concurrency || 3;
    // 上传地址
    this.uploadUrl = options.uploadUrl;
    this.mergeUrl = options.mergeUrl;
    
    // 上传状态
    this.uploadId = null;
    this.fileName = null;
    this.totalChunks = 0;
    this.uploadedChunks = new Set();
    this.failedChunks = new Map();
    
    // 进度回调
    this.onProgress = options.onProgress || (() => {});
    this.onComplete = options.onComplete || (() => {});
    this.onError = options.onError || (() => {});
  }
  
  /**
   * 选择并上传视频
   */
  async selectAndUpload() {
    try {
      // 1. 选择视频
      const videoInfo = await this.chooseVideo();
      
      // 2. 获取文件信息
      const fileInfo = await this.getFileInfo(videoInfo.tempFilePath);
      
      // 3. 判断是否需要分片
      if (fileInfo.size > this.thresholdSize) {
        await this.multipartUpload(videoInfo.tempFilePath, fileInfo.size);
      } else {
        await this.singleUpload(videoInfo.tempFilePath);
      }
    } catch (error) {
      console.error('选择或上传失败:', error);
      this.onError(error);
    }
  }
  
  /**
   * 选择视频（小程序专用）
   */
  chooseVideo() {
    return new Promise((resolve, reject) => {
      uni.chooseVideo({
        sourceType: ['album', 'camera'],
        maxDuration: 180, // 3分钟
        camera: 'back',
        compressed: true,
        success: resolve,
        fail: reject
      });
    });
  }
  
  /**
   * 获取文件信息（小程序专用）
   */
  getFileInfo(filePath) {
    return new Promise((resolve, reject) => {
      uni.getFileInfo({
        filePath,
        success: (res) => {
          resolve({
            size: res.size,
            digest: res.digest
          });
        },
        fail: reject
      });
    });
  }
  
  /**
   * 单文件上传
   */
  async singleUpload(filePath) {
    uni.showLoading({ title: '上传中...', mask: true });
    
    try {
      const result = await this.uploadFileRequest(filePath, {
        isMultipart: 'false',
        type: 'video'
      });
      
      uni.hideLoading();
      this.onComplete(result);
      return result;
    } catch (error) {
      uni.hideLoading();
      throw error;
    }
  }
  
  /**
   * 分片上传主逻辑
   */
  async multipartUpload(filePath, fileSize) {
    try {
      // 显示上传进度弹窗
      this.showUploadProgress();
      
      // 1. 初始化分片上传
      await this.initMultipartUpload(filePath, fileSize);
      
      // 2. 计算分片
      this.totalChunks = Math.ceil(fileSize / this.chunkSize);
      
      // 3. 准备上传队列
      const uploadQueue = this.createUploadQueue(filePath, fileSize);
      
      // 4. 并发上传
      await this.processUploadQueue(uploadQueue);
      
      // 5. 合并分片
      const result = await this.completeMultipartUpload();
      
      // 6. 完成
      this.hideUploadProgress();
      this.onComplete(result);
      return result;
      
    } catch (error) {
      this.hideUploadProgress();
      this.onError(error);
      throw error;
    }
  }
  
  /**
   * 初始化分片上传
   */
  async initMultipartUpload(filePath, fileSize) {
    // 生成唯一文件名
    const timestamp = Date.now();
    const randomStr = Math.random().toString(36).substr(2, 8);
    this.fileName = `videos/${timestamp}_${randomStr}.mp4`;
    
    try {
      const res = await uni.request({
        url: `${this.uploadUrl}/init`,
        method: 'POST',
        data: {
          fileName: this.fileName,
          fileSize,
          type: 'video'
        },
        header: {
          'Content-Type': 'application/json'
        }
      });
      
      if (res.statusCode === 200 && res.data.code === 200) {
        this.uploadId = res.data.data.uploadId;
        return res.data.data;
      } else {
        throw new Error('初始化分片上传失败');
      }
    } catch (error) {
      console.error('初始化失败:', error);
      throw error;
    }
  }
  
  /**
   * 创建上传队列
   */
  createUploadQueue(filePath, fileSize) {
    const queue = [];
    
    for (let i = 0; i < this.totalChunks; i++) {
      const start = i * this.chunkSize;
      const end = Math.min(fileSize, start + this.chunkSize);
      
      queue.push({
        index: i + 1, // 分片序号从1开始
        start,
        end,
        size: end - start
      });
    }
    
    return queue;
  }
  
  /**
   * 处理上传队列（带并发控制）
   */
  async processUploadQueue(queue) {
    const results = [];
    const running = [];
    
    for (let i = 0; i < queue.length; i++) {
      const chunk = queue[i];
      
      // 如果已上传，跳过
      if (this.uploadedChunks.has(chunk.index)) {
        continue;
      }
      
      // 创建上传任务
      const task = this.uploadChunk(chunk)
        .then(result => {
          // 从运行队列中移除
          const index = running.indexOf(task);
          if (index > -1) {
            running.splice(index, 1);
          }
          return result;
        });
      
      running.push(task);
      results.push(task);
      
      // 控制并发数
      if (running.length >= this.concurrency) {
        await Promise.race(running);
      }
      
      // 更新进度
      this.updateProgress(i + 1);
    }
    
    // 等待所有任务完成
    await Promise.allSettled(results);
    
    // 检查是否有失败的分片需要重试
    await this.retryFailedChunks();
  }
  
  /**
   * 上传单个分片
   */
  async uploadChunk(chunkInfo) {
    const { index, start, end, size } = chunkInfo;
    const maxRetries = 3;
    let retryCount = 0;
    
    while (retryCount < maxRetries) {
      try {
        // 1. 读取分片数据
        const chunkData = await this.readFileChunk(start, end);
        
        // 2. 生成临时文件路径
        const tempFilePath = await this.saveChunkToTemp(chunkData, index);
        
        // 3. 上传分片
        const result = await this.uploadChunkRequest(tempFilePath, index, size);
        
        // 4. 标记为已上传
        this.uploadedChunks.add(index);
        
        // 5. 删除临时文件
        this.deleteTempFile(tempFilePath);
        
        return result;
        
      } catch (error) {
        retryCount++;
        
        if (retryCount === maxRetries) {
          // 记录失败的分片
          this.failedChunks.set(index, {
            chunkInfo,
            error,
            retryCount
          });
          throw error;
        }
        
        // 等待后重试
        await this.sleep(1000 * retryCount);
      }
    }
  }
  
  /**
   * 读取文件分片（微信小程序专用）
   */
  readFileChunk(start, end) {
    return new Promise((resolve, reject) => {
      // 获取文件系统管理器
      const fs = wx.getFileSystemManager();
      
      fs.readFile({
        filePath: this.currentFilePath,
        position: start,
        length: end - start,
        success: (res) => {
          resolve(res.data);
        },
        fail: (err) => {
          reject(new Error(`读取分片失败: ${err.errMsg}`));
        }
      });
    });
  }
  
  /**
   * 将分片保存为临时文件
   */
  saveChunkToTemp(arrayBuffer, index) {
    return new Promise((resolve, reject) => {
      const tempFilePath = `${wx.env.USER_DATA_PATH}/temp_chunk_${this.uploadId}_${index}.dat`;
      
      const fs = wx.getFileSystemManager();
      fs.writeFile({
        filePath: tempFilePath,
        data: arrayBuffer,
        encoding: 'binary',
        success: () => resolve(tempFilePath),
        fail: (err) => reject(new Error(`保存临时文件失败: ${err.errMsg}`))
      });
    });
  }
  
  /**
   * 删除临时文件
   */
  deleteTempFile(tempFilePath) {
    try {
      const fs = wx.getFileSystemManager();
      fs.unlinkSync(tempFilePath);
    } catch (error) {
      console.warn('删除临时文件失败:', error);
    }
  }
  
  /**
   * 上传分片请求
   */
  uploadChunkRequest(tempFilePath, chunkNumber, chunkSize) {
    return new Promise((resolve, reject) => {
      uni.uploadFile({
        url: this.uploadUrl,
        filePath: tempFilePath,
        name: 'chunk',
        formData: {
          uploadId: this.uploadId,
          fileName: this.fileName,
          chunkNumber,
          chunkSize,
          totalChunks: this.totalChunks
        },
        success: (res) => {
          const data = typeof res.data === 'string' ? JSON.parse(res.data) : res.data;
          if (data.code === 200) {
            resolve(data.data);
          } else {
            reject(new Error(data.message || '分片上传失败'));
          }
        },
        fail: (err) => {
          reject(new Error(`上传请求失败: ${err.errMsg}`));
        }
      });
    });
  }
  
  /**
   * 重试失败的分片
   */
  async retryFailedChunks() {
    if (this.failedChunks.size === 0) return;
    
    console.log(`开始重试 ${this.failedChunks.size} 个失败分片`);
    
    const failedArray = Array.from(this.failedChunks.entries());
    
    for (const [index, data] of failedArray) {
      try {
        await this.uploadChunk(data.chunkInfo);
        this.failedChunks.delete(index);
      } catch (error) {
        console.error(`分片 ${index} 重试失败:`, error);
      }
    }
    
    if (this.failedChunks.size > 0) {
      throw new Error(`${this.failedChunks.size} 个分片上传失败`);
    }
  }
  
  /**
   * 合并分片
   */
  async completeMultipartUpload() {
    const uploadedParts = Array.from(this.uploadedChunks)
      .sort((a, b) => a - b)
      .map(index => ({ partNumber: index }));
    
    const res = await uni.request({
      url: this.mergeUrl,
      method: 'POST',
      data: {
        uploadId: this.uploadId,
        fileName: this.fileName,
        uploadedParts
      },
      header: {
        'Content-Type': 'application/json'
      }
    });
    
    if (res.statusCode === 200 && res.data.code === 200) {
      return res.data.data;
    } else {
      throw new Error('合并分片失败');
    }
  }
  
  /**
   * 更新上传进度
   */
  updateProgress(current) {
    const progress = Math.round((current / this.totalChunks) * 100);
    this.onProgress({
      progress,
      uploaded: current,
      total: this.totalChunks
    });
  }
  
  /**
   * 显示上传进度弹窗
   */
  showUploadProgress() {
    // 可以在这里创建自定义的上传进度弹窗
    uni.showLoading({
      title: '上传中 0%',
      mask: true
    });
  }
  
  /**
   * 隐藏上传进度
   */
  hideUploadProgress() {
    uni.hideLoading();
  }
  
  /**
   * 通用文件上传请求
   */
  uploadFileRequest(filePath, formData) {
    return new Promise((resolve, reject) => {
      uni.uploadFile({
        url: this.uploadUrl,
        filePath,
        name: 'file',
        formData,
        success: (res) => {
          const data = typeof res.data === 'string' ? JSON.parse(res.data) : res.data;
          if (data.code === 200) {
            resolve(data.data);
          } else {
            reject(new Error(data.message || '上传失败'));
          }
        },
        fail: (err) => {
          reject(new Error(`上传失败: ${err.errMsg}`));
        }
      });
    });
  }
  
  /**
   * 工具函数：延时
   */
  sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
  
  /**
   * 取消上传
   */
  cancelUpload() {
    // 这里可以实现取消逻辑
    console.log('上传已取消');
  }
  
  /**
   * 清理临时数据
   */
  cleanup() {
    this.uploadId = null;
    this.fileName = null;
    this.totalChunks = 0;
    this.uploadedChunks.clear();
    this.failedChunks.clear();
  }
}