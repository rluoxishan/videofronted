<template>
  <section class="content-management-container">
    <!-- 详情弹窗 -->
    <div class="detail-modal-overlay" v-if="detailVisible">
      <div class="detail-modal">
        <div class="detail-modal-header">
          <div class="header-left">
            <h2 class="detail-title">{{ currentContent?.content || '作品详情' }}</h2>
            <p class="detail-subtitle">ID: {{ currentContent?.id || '无' }}</p>
          </div>
          <button class="close-btn" @click="detailVisible = false">
            <i class="el-icon-close"></i>
          </button>
        </div>
        <div class="detail-modal-body">
          <div class="detail-content-wrapper">
            <div class="detail-sidebar">
              <!-- 核心修改1：多图片展示容器 -->
              <div class="multi-resource-container">
                <!-- 视频资源（单条） -->
                <div v-if="isVideoResource(currentContent?.resources?.[0])" class="video-cover-container">
                  <img 
                    :src="getVideoCoverSync(currentContent?.resources?.[0])" 
                    alt="视频封面" 
                    class="detail-cover"
                    @click="openMediaPreview(currentContent?.resources?.[0])"
                  >
                  <div class="video-play-icon">
                    <i class="el-icon-video-play"></i>
                  </div>
                </div>
                <!-- 图片资源（多条） -->
                <div v-else class="image-grid-container">
                  <div 
                    v-for="(resource, idx) in currentContent?.resources || []" 
                    :key="idx" 
                    class="image-grid-item"
                  >
                    <img 
                      :src="getFullResourceUrl(resource?.url)" 
                      :alt="`作品图片${idx+1}`" 
                      class="detail-cover"
                      @click="openMediaPreview(resource)"
                    >
                  </div>
                </div>
                <div class="cover-overlay">
                  <span class="category-tag">{{ currentContent?.tags?.[0]?.name || '未分类' }}</span>
                </div>
              </div>
              <div class="info-card">
                <h3 class="info-card-title">作品信息</h3>
                <ul class="info-list">
                  <li class="info-item">
                    <span class="info-label">作者</span>
                    <span class="info-value">{{ getAuthorText(currentContent?.publisher) }}</span>
                  </li>
                  <li class="info-item">
                    <span class="info-label">发布时间</span>
                    <span class="info-value">{{ formatDate(currentContent?.publish_time) }}</span>
                  </li>
                  <li class="info-item">
                    <span class="info-label">状态</span>
                    <span class="info-value">
                      <span :class="['tag', getStatusTagClass(currentContent?.status_1)]">
                        {{ getStatusText(currentContent?.status_1) }}
                      </span>
                    </span>
                  </li>
                  <li class="info-item">
                    <span class="info-label">点赞数</span>
                    <span class="info-value">{{ currentContent?.like_count || 0 }}</span>
                  </li>
                  <li class="info-item">
                    <span class="info-label">评论数</span>
                    <span class="info-value">{{ currentContent?.comment_count || 0 }}</span>
                  </li>
                  <li class="info-item">
                    <span class="info-label">浏览数</span>
                    <span class="info-value">{{ currentContent?.view_count || 0 }}</span>
                  </li>
                  <li class="info-item">
                    <span class="info-label">收藏数</span>
                    <span class="info-value">{{ currentContent?.collect_count || 0 }}</span>
                  </li>
                </ul>
              </div>
            </div>
            <div class="detail-main">
              <div class="detail-section">
                <h3 class="section-title">
                  <i class="el-icon-tags"></i> 作品标签
                </h3>
                <div class="tag-list">
                  <span v-for="tag in currentContent?.tags || []" :key="tag.id" class="tag tag-info">{{ tag.name }}</span>
                  <span v-if="!(currentContent?.tags && currentContent.tags.length)" class="empty-text">暂无标签</span>
                </div>
              </div>
              <div class="detail-section">
                <h3 class="section-title">
                  <i class="el-icon-data-analysis"></i> 数据统计
                </h3>
                <div class="stats-grid">
                  <div class="stat-item">
                    <span class="stat-value">{{ currentContent?.like_count || 0 }}</span>
                    <span class="stat-label">点赞数</span>
                  </div>
                  <div class="stat-item">
                    <span class="stat-value">{{ currentContent?.comment_count || 0 }}</span>
                    <span class="stat-label">评论数</span>
                  </div>
                  <div class="stat-item">
                    <span class="stat-value">{{ currentContent?.view_count || 0 }}</span>
                    <span class="stat-label">浏览数</span>
                  </div>
                  <div class="stat-item">
                    <span class="stat-value">{{ currentContent?.collect_count || 0 }}</span>
                    <span class="stat-label">收藏数</span>
                  </div>
                </div>
              </div>
              <div class="detail-section">
                <h3 class="section-title">
                  <i class="el-icon-timer"></i> 操作日志
                </h3>
                <div class="log-list">
                  <div class="log-item" v-if="currentContent?.publish_time">
                    <span class="log-time">{{ formatDate(currentContent.publish_time) }}</span>
                    <span class="log-action">作品创建/发布</span>
                    <span class="log-operator">{{ getAuthorText(currentContent.publisher) }}</span>
                  </div>
                  <div class="log-item" v-if="currentContent?.status_1 === 1">
                    <span class="log-time">{{ formatDate(new Date(Date.now() - 86400000).toISOString()) }}</span>
                    <span class="log-action">审核通过/允许发布</span>
                    <span class="log-operator">管理员</span>
                  </div>
                  <div class="log-item" v-if="currentContent?.status_1 === 2">
                    <span class="log-time">{{ formatDate(new Date(Date.now() - 43200000).toISOString()) }}</span>
                    <span class="log-action">审核驳回</span>
                    <span class="log-operator">管理员</span>
                  </div>
                  <div class="log-item" v-if="currentContent?.rejectReason">
                    <span class="log-time">{{ formatDate(new Date(Date.now() - 43200000).toISOString()) }}</span>
                    <span class="log-action">驳回原因：{{ currentContent.rejectReason }}</span>
                    <span class="log-operator">管理员</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div class="detail-modal-footer">
          <div class="footer-left">
            <button class="btn btn-text" @click="detailVisible = false">
              <i class="el-icon-arrow-left"></i> 返回列表
            </button>
          </div>
          <div class="footer-right">
            <button 
              v-if="currentContent?.status_1 === 0"
              class="btn btn-success" 
              @click="handleAllowPublish(currentContent)"
            >
              <i class="el-icon-check"></i> 允许发布
            </button>
            <button 
              v-if="currentContent?.status_1 === 0 || currentContent?.status_1 === 1"
              class="btn btn-warning" 
              @click="openRejectModal(currentContent)"
            >
              <i class="el-icon-circle-close"></i> 驳回
            </button>
            <button 
              class="btn btn-danger" 
              @click="handleDelete(currentContent)"
              v-if="currentContent"
            >
              <i class="el-icon-delete"></i> 删除作品
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- 媒体预览弹窗（修复视频播放+统一图片尺寸） -->
    <!-- 媒体预览弹窗（修复视频播放+统一图片尺寸） -->
  <div class="media-preview-overlay" v-if="mediaPreviewVisible" @click="mediaPreviewVisible = false">
    <div class="media-preview-container" @click.stop>
      <button class="media-preview-close" @click="mediaPreviewVisible = false">
        <i class="el-icon-close"></i>
      </button>
        <!-- 图片预览（统一尺寸） -->
        <img 
          v-if="previewMediaType === 'image'"
          :src="previewMediaUrl" 
          alt="作品预览" 
          class="preview-img"
        >
        <!-- 视频预览（修复播放问题） -->
        <video 
          v-if="previewMediaType === 'video'"
          :src="previewMediaUrl" 
          controls 
          class="preview-video"
          :poster="previewMediaPoster"
          preload="auto"
          playsinline
          webkit-playsinline
          x5-playsinline
          muted
          @loadeddata="handleVideoLoaded"
          @error="handleVideoError"
          @canplay="handleVideoCanPlay"
        >
          您的浏览器不支持HTML5视频播放
        </video>
      </div>
    </div>

    <!-- 驳回弹窗 -->
    <div class="detail-modal-overlay" v-if="rejectVisible">
      <div class="detail-modal reject-modal">
        <div class="detail-modal-header">
          <div class="header-left">
            <h2 class="detail-title">驳回作品</h2>
            <p class="detail-subtitle">ID: {{ currentContent?.id || '无' }}</p>
          </div>
          <button class="close-btn" @click="rejectVisible = false">
            <i class="el-icon-close"></i>
          </button>
        </div>
        <div class="detail-modal-body">
          <div class="reject-form">
            <div class="form-group">
              <label class="form-label">驳回原因 <span class="required">*</span></label>
              <textarea 
                v-model="rejectReason" 
                class="form-textarea" 
                placeholder="请输入驳回原因..."
              ></textarea>
            </div>
          </div>
        </div>
        <div class="detail-modal-footer">
          <button class="btn btn-text" @click="rejectVisible = false">取消</button>
          <button class="btn btn-danger" @click="confirmReject">确认驳回</button>
        </div>
      </div>
    </div>

    <!-- 页面头部 -->
    <div class="page-header">
      <div class="header-content">
        <h1 class="page-title">作品管理</h1>
        <p class="page-desc">管理平台所有作品信息、状态及审核</p>
      </div>
      <div class="header-actions">
        <button class="btn btn-primary" @click="openUploadModal = true">
          <i class="el-icon-upload"></i> 上传作品
        </button>
      </div>
    </div>

    <!-- 作品上传弹窗（支持图片/视频） -->
    <div class="detail-modal-overlay" v-if="openUploadModal">
      <div class="detail-modal upload-modal">
        <div class="detail-modal-header">
          <div class="header-left">
            <h2 class="detail-title">上传新作品</h2>
          </div>
          <button class="close-btn" @click="openUploadModal = false">
            <i class="el-icon-close"></i>
          </button>
        </div>
        <div class="detail-modal-body">
          <!-- 拖放上传区域 -->
          <div 
            class="drop-area"
            @dragenter.prevent
            @dragover.prevent
            @drop="handleDrop"
            :class="{ 'drop-area-active': isDragOver }"
          >
            <input type="file" ref="fileInput" accept="image/*,video/*" @change="handleFileSelect" hidden>
            <div class="drop-area-content">
              <i class="el-icon-upload el-icon--big"></i>
              <p class="drop-text">拖放文件到此处，或<span class="click-text" @click="triggerFileInput">点击上传</span></p>
              <p class="drop-tip">支持 JPG/PNG/WebP 图片，MP4(H.264) 视频，单文件不超过 50MB</p>
            </div>
            <!-- 已选择文件预览 -->
            <div class="file-preview" v-if="selectedFile">
              <div v-if="selectedFile.type.startsWith('image/')" class="preview-content">
                <img :src="filePreviewUrl" alt="预览图" class="preview-img">
              </div>
              <div v-if="selectedFile.type.startsWith('video/')" class="preview-content">
                <video :src="filePreviewUrl" controls class="preview-video" :poster="getVideoPreviewPoster()"></video>
              </div>
              <div class="file-info">
                <span class="file-name">{{ selectedFile.name }}</span>
                <span class="file-size">{{ formatFileSize(selectedFile.size) }}</span>
              </div>
              <button class="remove-file" @click="clearFile">
                <i class="el-icon-delete"></i>
              </button>
            </div>
          </div>

          <!-- 作品信息表单 -->
          <div class="upload-form" v-if="selectedFile">
            <div class="form-group">
              <label class="form-label">作品名称 <span class="required">*</span></label>
              <input 
                v-model="uploadForm.content" 
                type="text" 
                class="form-input" 
                placeholder="请输入作品名称"
              >
            </div>
            <div class="form-group">
              <label class="form-label">作品标签 <span class="required">*</span></label>
              <select v-model="uploadForm.tag" class="custom-select">
                <option value="">请选择标签</option>
                <option value="前端">前端</option>
                <option value="后端">后端</option>
                <option value="UI/UX">UI/UX</option>
                <option value="面试">面试</option>
                <option value="性能优化">性能优化</option>
                <option value="实战教程">实战教程</option>
              </select>
            </div>
          </div>
        </div>
        <div class="detail-modal-footer" v-if="openUploadModal">
          <button class="btn btn-text" @click="openUploadModal = false">取消</button>
          <button 
            class="btn btn-primary" 
            @click="handleUpload"
            :disabled="!selectedFile || !uploadForm.content || !uploadForm.tag"
          >
            <i class="el-icon-check"></i> 确认上传
          </button>
        </div>
      </div>
    </div>

    <!-- 筛选区域 -->
    <div class="filter-card card-shadow">
      <div class="filter-header">
        <h3 class="filter-title">筛选条件</h3>
      </div>
      <div class="filter-body">
        <div class="filter-grid">
          <!-- 标签筛选 -->
          <div class="filter-group">
            <label class="filter-label">作品标签</label>
            <div class="select-wrapper">
              <select v-model="filters.tag" class="custom-select">
                <option value="">全部</option>
                <option value="前端">前端</option>
                <option value="后端">后端</option>
                <option value="UI/UX">UI/UX</option>
                <option value="面试">面试</option>
                <option value="性能优化">性能优化</option>
                <option value="实战教程">实战教程</option>
              </select>
            </div>
          </div>

          <!-- 点赞数范围 -->
          <div class="filter-group">
            <label class="filter-label required-label">点赞数范围</label>
            <div class="range-input-group">
              <input
                type="number"
                v-model="filters.likeMin"
                placeholder="最小"
                class="range-input"
                min="0"
              >
              <span class="range-separator">-</span>
              <input
                type="number"
                v-model="filters.likeMax"
                placeholder="最大"
                class="range-input"
                min="0"
              >
            </div>
          </div>

          <!-- 评论数范围 -->
          <div class="filter-group">
            <label class="filter-label required-label">评论数范围</label>
            <div class="range-input-group">
              <input
                type="number"
                v-model="filters.commentMin"
                placeholder="最小"
                class="range-input"
                min="0"
              >
              <span class="range-separator">-</span>
              <input
                type="number"
                v-model="filters.commentMax"
                placeholder="最大"
                class="range-input"
                min="0"
              >
            </div>
          </div>

          <!-- 浏览量范围 -->
          <div class="filter-group">
            <label class="filter-label required-label">浏览量范围</label>
            <div class="range-input-group">
              <input
                type="number"
                v-model="filters.viewMin"
                placeholder="最小"
                class="range-input"
                min="0"
              >
              <span class="range-separator">-</span>
              <input
                type="number"
                v-model="filters.viewMax"
                placeholder="最大"
                class="range-input"
                min="0"
              >
            </div>
          </div>

          <!-- 发布日期（单日期） -->
          <div class="filter-group">
            <label class="filter-label">发布日期</label>
            <div class="date-input-wrapper">
              <input
                type="date"
                v-model="filters.publishDate"
                class="date-input"
              >
            </div>
          </div>

          <!-- 作品状态 -->
          <div class="filter-group">
            <label class="filter-label">作品状态</label>
            <div class="select-wrapper">
              <select v-model="filters.status" class="custom-select">
                <option value="">全部</option>
                <option value="0">审核中</option>
                <option value="1">正常</option>
                <option value="2">驳回</option>
              </select>
            </div>
          </div>

          <!-- 媒体类型筛选 -->
          <div class="filter-group">
            <label class="filter-label">媒体类型</label>
            <div class="select-wrapper">
              <select v-model="filters.mediaType" class="custom-select">
                <option value="">全部</option>
                <option value="image">图片</option>
                <option value="video">视频</option>
              </select>
            </div>
          </div>
        </div>
        <div class="filter-actions">
          <button class="btn btn-primary" @click="handleFilter">
            <i class="el-icon-search"></i> 查询
          </button>
          <button class="btn btn-outline" @click="resetFilter">
            <i class="el-icon-refresh"></i> 重置
          </button>
        </div>
      </div>
    </div>

    <!-- 内容列表区域 -->
    <div class="list-card card-shadow">
      <div class="list-header">
        <h3 class="list-title">作品列表</h3>
      </div>
      <div class="table-container">
        <table class="data-table">
          <thead>
            <tr class="table-header-row">
              <th>ID</th>
              <!-- 核心修改3：列表封面列支持多图展示 -->
              <th>封面/资源</th>
              <th>内容</th>
              <th>标签</th>
              <th>作者</th>
              <th>点赞数</th>
              <th>评论数</th>
              <th>浏览数</th>
              <th>发布时间</th>
              <th>媒体类型</th>
              <th>作品状态</th>
              <th>操作</th>
            </tr>
          </thead>
          <tbody>
            <tr 
              v-for="(content, index) in contentList" 
              :key="content.id" 
              class="table-body-row"
              :class="index % 2 === 0 ? 'row-block-light-blue' : 'row-block-dark-blue'"
            >
              <td class="table-cell">{{ content.id }}</td>
              <td class="table-cell">
                <!-- 列表中多资源展示容器 -->
                <div class="table-resource-container">
                  <!-- 视频资源 -->
                  <div v-if="isVideoResource(content.resources?.[0])" class="video-cover-container table-video-container">
                    <img 
                      :src="getVideoCoverSync(content.resources?.[0])" 
                      alt="视频封面" 
                      class="cover-img"
                      @click="openMediaPreview(content.resources?.[0])"
                    >
                    <div class="video-play-icon-sm">
                      <i class="el-icon-video-play"></i>
                    </div>
                  </div>
                  <!-- 图片资源（多图） -->
                  <div v-else class="table-image-grid">
                    <div 
                      v-for="(resource, idx) in (content.resources || []).slice(0, 4)" 
                      :key="idx" 
                      class="table-image-item"
                    >
                      <img 
                        :src="getFullResourceUrl(resource?.url)" 
                        :alt="`图片${idx+1}`" 
                        class="cover-img"
                        @click="openMediaPreview(resource)"
                      >
                    </div>
                    <!-- 多图数量提示 -->
                    <div v-if="(content.resources?.length || 0) > 4" class="table-image-more">
                      +{{ (content.resources?.length || 0) - 4 }}
                    </div>
                  </div>
                </div>
              </td>
              <td class="table-cell content-title">{{ content.content }}</td>
              <td class="table-cell">
                <span v-for="tag in content.tags?.slice(0, 2) || []" :key="tag.id" class="tag tag-info">{{ tag.name }}</span>
                <span v-if="(content.tags?.length || 0) > 2" class="tag tag-gray">+{{ (content.tags?.length || 0) - 2 }}</span>
              </td>
              <td class="table-cell">{{ getAuthorText(content.publisher) }}</td>
              <td class="table-cell">{{ content.like_count || 0 }}</td>
              <td class="table-cell">{{ content.comment_count || 0 }}</td>
              <td class="table-cell">{{ content.view_count || 0 }}</td>
              <td class="table-cell">{{ formatDate(content.publish_time) }}</td>
              <td class="table-cell">
                <span class="tag" :class="isVideoResource(content.resources?.[0]) ? 'tag-warning' : 'tag-info'">
                  {{ isVideoResource(content.resources?.[0]) ? '视频' : `图片(${content.resources?.length || 1})` }}
                </span>
              </td>
              <td class="table-cell">
                <span :class="['tag', getStatusTagClass(content.status_1)]">
                  {{ getStatusText(content.status_1) }}
                </span>
              </td>
              <td class="table-cell operation-cell">
                <div class="operation-buttons">
                  <!-- 详情按钮 -->
                  <button 
                    class="btn btn-icon btn-info"
                    @click="openDetailModal(content)"
                    title="查看详情"
                  >
                    <i class="el-icon-view"></i>
                    <span class="btn-text">详情</span>
                  </button>
                  
                  <!-- 删除按钮 -->
                  <button 
                    class="btn btn-icon btn-danger"
                    @click="handleDelete(content)"
                    title="删除作品"
                  >
                    <i class="el-icon-delete"></i>
                    <span class="btn-text">删除</span>
                  </button>
                  
                  <!-- 审核按钮（下拉菜单） -->
                  <div class="audit-dropdown" v-if="content.status_1 === 0">
                    <button class="btn btn-icon btn-primary audit-trigger" @click="toggleAuditMenu(content.id || '')">
                      <i class="el-icon-check"></i>
                      <span class="btn-text">审核</span>
                    </button>
                    <div class="audit-menu" v-show="activeAuditMenuId === (content.id || '')">
                      <button 
                        class="btn btn-icon audit-allow-btn"
                        @click="handleAllowPublish(content); toggleAuditMenu('')"
                      >
                        <span class="btn-text">正常</span>
                      </button>
                      <button 
                        class="btn btn-icon audit-reject-btn"
                        @click="openRejectModal(content); toggleAuditMenu('')"
                      >
                        <span class="btn-text">驳回</span>
                      </button>
                    </div>
                  </div>
                </div>
              </td>
            </tr>
            <tr v-if="contentList.length === 0" class="empty-row">
              <td colspan="12" class="empty-cell">
                <div class="empty-state">
                  <i class="el-icon-file-text empty-icon"></i>
                  <p class="empty-text">暂无作品数据</p>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- 原有分页区域（隐藏） -->
      <div class="pagination-container" style="display: none;">
        <div class="pagination-info">
          <span class="pagination-text">
            共 <strong>{{ total }}</strong> 条数据，当前显示第 
            <strong>{{ contentList.length > 0 ? (currentPage - 1) * pageSize + 1 : 0 }}</strong> 
            至 <strong>{{ Math.min(currentPage * pageSize, total) }}</strong> 条
          </span>
        </div>
        <div class="pagination-controls">
          <button
            class="pagination-btn"
            :disabled="currentPage === 1"
            @click="handlePrevPage"
            :class="{ 'pagination-btn-disabled': currentPage === 1 }"
            title="上一页"
          >
            <i class="el-icon-arrow-left"></i>
            <span class="pagination-btn-text">上一页</span>
          </button>
          <div class="pagination-numbers">
            <button
              v-for="p in pageList"
              :key="p"
              class="pagination-number-btn"
              :class="{ 'pagination-btn-active': p === currentPage }"
              @click="jumpToPage(p)"
            >
              {{ p }}
            </button>
          </div>
          <button
            class="pagination-btn"
            :disabled="!nextCursor"
            @click="handleNextPage"
            :class="{ 'pagination-btn-disabled': !nextCursor }"
            title="下一页"
          >
            <span class="pagination-btn-text">下一页</span>
            <i class="el-icon-arrow-right"></i>
          </button>
        </div>
      </div>

      <!-- 无限滚动加载提示 -->
      <div class="load-more-container" v-if="!isNoMoreData">
        <span v-if="isLoading" class="loading-spinner"></span>
        <span v-if="isLoading">加载中...</span>
        <span v-else-if="!hasMoreData">没有更多作品了</span>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, watch, onUnmounted } from 'vue';
import axios from 'axios';

// ========== 接口类型定义 ==========
interface Request {
  code: number;
  data: Data;
  msg: string;
  [property: string]: any;
}

interface Data {
  hasmore: string;
  list: List[];
  nextCursor: string;
  [property: string]: any;
}

interface List {
  collect_count?: number;
  comment_count?: number;
  content?: string;
  id?: string;
  like_count?: number;
  publish_time?: string;
  publisher?: Publisher;
  resources?: Resource[];
  status_1?: number;
  tags?: Tag[];
  view_count?: number;
  rejectReason?: string;
  [property: string]: any;
}

interface Publisher {
  avatar: null | string;
  id: number;
  name: string;
  [property: string]: any;
}

interface Resource {
  sort?: number;
  type?: number; // 1=图片，2=视频
  url?: string;
  coverUrl?: string; // 视频封面地址
  [property: string]: any;
}

interface Tag {
  id?: string;
  name?: string;
  [property: string]: any;
}

// ========== 全局状态 ==========
const activeAuditMenuId = ref('');
const API_BASE_URL = 'http://localhost:8080';

// ========== 上传相关状态 ==========
const openUploadModal = ref(false);
const fileInput = ref<HTMLInputElement | null>(null);
const selectedFile = ref<File | null>(null);
const filePreviewUrl = ref('');
const isDragOver = ref(false);
const uploadForm = ref({
  content: '',
  tag: ''
});

// ========== 媒体预览相关状态（修复视频封面和播放问题） ==========
const mediaPreviewVisible = ref(false);
const previewMediaUrl = ref('');
const previewMediaType = ref<'image' | 'video'>('image');
const previewMediaPoster = ref(''); // 新增：视频预览封面

// ========== 状态管理 ==========
const defaultCover = 'https://picsum.photos/200/200?random=1';
const detailVisible = ref(false);
const rejectVisible = ref(false);
const rejectReason = ref('');
const currentContent = ref<List | null>(null);
const currentPage = ref(1);
const pageSize = ref(10);
const total = ref(0);
const nextCursor = ref('');
const contentListData = ref<List[]>([]);
const allContentList = ref<List[]>([]);

// ========== 无限滚动相关状态（核心新增） ==========
const isLoading = ref(false);         // 是否正在加载数据
const hasMoreData = ref(true);        // 是否还有更多数据
const isNoMoreData = computed(() => !hasMoreData.value && allContentList.value.length > 0);
const loadedContentIds = ref<Set<string>>(new Set()); // 已加载的作品ID，防止重复

// ========== 视频封面缓存相关（修复TS 2801报错） ==========
const videoCovers = ref<Record<string, string>>({}); // 缓存视频封面
const coverLoadingMap = ref<Record<string, boolean>>({}); // 标记是否正在加载（boolean类型）

// ========== 筛选条件（增加媒体类型） ==========
interface FilterParams {
  tag: string;
  likeMin: number | '';
  likeMax: number | '';
  commentMin: number | '';
  commentMax: number | '';
  viewMin: number | '';
  viewMax: number | '';
  publishDate: string;
  status: '' | '0' | '1' | '2';
  mediaType: '' | 'image' | 'video'; // 新增：媒体类型筛选
}
const filters = ref<FilterParams>({
  tag: '',
  likeMin: '',
  likeMax: '',
  commentMin: '',
  commentMax: '',
  viewMin: '',
  viewMax: '',
  publishDate: '',
  status: '',
  mediaType: ''
});

// ========== 请求配置 ==========
const request = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json;charset=UTF-8'
  }
});

// 请求拦截器
request.interceptors.request.use(
  (config: any) => {
    const token = localStorage.getItem('admin-token');
    if (token && config.headers) {
      config.headers.Authorization = token;
    }
    return config;
  },
  (error: any) => {
    return Promise.reject(error);
  }
);

// 响应拦截器
request.interceptors.response.use(
  (response: any) => {
    const res = response.data as Request;
    if (res.code === 401) {
      localStorage.removeItem('admin-token');
      window.location.href = '/login';
      throw new Error('登录已过期，请重新登录');
    }
    
    const successCodes = [0, 200];
    if (!successCodes.includes(res.code)) {
      alert(res.msg || '请求失败');
      throw new Error(res.msg || '请求失败');
    }
    
    return response;
  },
  (error: any) => {
    console.error('接口请求错误:', error);
    alert('网络异常，请稍后重试');
    return Promise.reject(error);
  }
);

// ========== 工具函数 ==========
/**
 * 格式化日期
 */
const formatDate = (dateStr?: string): string => {
  if (!dateStr) return '无';
  const date = new Date(dateStr);
  return `${date.getFullYear()}-${(date.getMonth() + 1).toString().padStart(2, '0')}-${date.getDate().toString().padStart(2, '0')}`;
};

/**
 * 获取作者名称
 */
const getAuthorText = (publisher?: Publisher): string => {
  return publisher?.name || '未知作者';
};

/**
 * 获取状态文本
 */
const getStatusText = (status?: number): string => {
  const statusMap: Record<number, string> = {
    0: '审核中',
    1: '正常',
    2: '驳回'
  };
  return statusMap[status || -1] || '未知';
};

/**
 * 获取状态标签样式类
 */
const getStatusTagClass = (status?: number): string => {
  const classMap: Record<number, string> = {
    0: 'tag-warning',
    1: 'tag-success',
    2: 'tag-danger'
  };
  return classMap[status || -1] || 'tag-gray';
};

/**
 * 拼接完整的资源URL
 */
const getFullResourceUrl = (url?: string): string => {
  if (!url) return defaultCover;
  return url.startsWith('http') ? url : `${API_BASE_URL}${url}`;
};

/**
 * 格式化文件大小
 */
const formatFileSize = (bytes: number): string => {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  if (bytes < 1024 * 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  return `${(bytes / (1024 * 1024 * 1024)).toFixed(1)} GB`;
};

/**
 * 判断是否为视频资源
 */
const isVideoResource = (resource?: Resource): boolean => {
  if (!resource) return false;
  // 方式1：通过type字段判断（1=图片，2=视频）
  if (resource.type === 2) return true;
  // 方式2：通过URL后缀判断（兜底方案）
  if (resource.url) {
    const videoExtensions = ['.mp4']; // 仅支持H.264编码的MP4
    return videoExtensions.some(ext => resource.url?.toLowerCase().endsWith(ext));
  }
  return false;
};

/**
 * 同步获取视频封面（供模板 src 直接绑定）
 * @param resource 视频资源
 * @returns 封面URL（string类型）
 */
const getVideoCoverSync = (resource?: Resource): string => {
  if (!resource) return defaultCover;

  // 1. 优先使用已缓存的封面
  const videoUrl = getFullResourceUrl(resource.url);
  if (videoCovers.value[videoUrl]) {
    return videoCovers.value[videoUrl];
  }

  // 2. 其次使用后端返回的封面
  if (resource.coverUrl) {
    const coverUrl = getFullResourceUrl(resource.coverUrl);
    videoCovers.value[videoUrl] = coverUrl; // 缓存后端封面
    return coverUrl;
  }

  // 3. 最后返回默认封面，并触发异步加载真实封面
  getVideoCoverAsync(resource);
  return defaultCover;
};

/**
 * 异步获取视频封面（内部使用，生成后更新缓存）
 * @param resource 视频资源
 * @returns 封面URL
 */
const getVideoCoverAsync = async (resource?: Resource): Promise<string> => {
  if (!resource) return defaultCover;

  const videoUrl = getFullResourceUrl(resource.url);
  // 缓存命中，直接返回
  if (videoCovers.value[videoUrl]) {
    return videoCovers.value[videoUrl];
  }

  // 修复TS 2801：判断boolean类型的加载状态
  if (coverLoadingMap.value[videoUrl]) {
    // 等待加载完成（最多等待5秒）
    let waitCount = 0;
    while (coverLoadingMap.value[videoUrl] && waitCount < 100) {
      await new Promise(resolve => setTimeout(resolve, 50));
      waitCount++;
    }
    return videoCovers.value[videoUrl] || defaultCover;
  }

  // 定义异步截取逻辑
  const loadCover = async (): Promise<string> => {
    try {
      return new Promise((resolve) => {
        const video = document.createElement('video');
        video.src = videoUrl;
        video.preload = 'metadata';
        video.crossOrigin = 'anonymous'; // 解决跨域问题
        video.muted = true; // 静音避免自动播放限制

        // 元数据加载完成后截取第一帧
        video.onloadedmetadata = () => {
          // 跳转到第0.5秒（避免开头黑屏）
          video.currentTime = Math.max(0.5, video.duration * 0.05) || 0.5;
        };

        // 帧加载完成后绘制canvas
        video.onseeked = () => {
          const canvas = document.createElement('canvas');
          canvas.width = video.videoWidth || 200;
          canvas.height = video.videoHeight || 200;
          const ctx = canvas.getContext('2d');
          if (ctx) {
            ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
            const coverUrl = canvas.toDataURL('image/jpeg');
            videoCovers.value[videoUrl] = coverUrl; // 更新缓存
            resolve(coverUrl);
          } else {
            resolve(defaultCover);
          }
        };

        // 加载失败返回默认封面
        video.onerror = () => {
          console.error('视频封面加载失败：', videoUrl);
          resolve(defaultCover);
        };
      });
    } catch (error) {
      console.error('截取视频封面失败：', error);
      return defaultCover;
    } finally {
      // 标记为加载完成
      coverLoadingMap.value[videoUrl] = false;
    }
  };

  // 标记为正在加载
  coverLoadingMap.value[videoUrl] = true;
  const result = await loadCover();
  return result;
};

/**
 * 获取视频预览封面（上传预览用）
 */
const getVideoPreviewPoster = () => {
  if (!selectedFile.value || !selectedFile.value.type.startsWith('video/')) {
    return defaultCover;
  }
  
  // 同步返回默认封面，异步生成真实封面
  setTimeout(() => {
    const video = document.createElement('video');
    video.preload = 'metadata';
    video.src = filePreviewUrl.value;
    video.muted = true;
    
    video.onloadedmetadata = () => {
      const canvas = document.createElement('canvas');
      canvas.width = video.videoWidth || 200;
      canvas.height = video.videoHeight || 200;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        video.currentTime = 0.5;
        video.onseeked = () => {
          ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
          filePreviewUrl.value = canvas.toDataURL('image/jpeg');
        };
      }
    };
  }, 100);
  
  return defaultCover;
};

// ========== 视频播放修复方法 ==========
const handleVideoError = (e: Event) => {
  const video = e.target as HTMLVideoElement;
  console.error('视频播放错误：', e, video.src);
  alert('视频播放失败，请检查：\n1. 视频格式是否为MP4(H.264编码)\n2. 视频地址是否可访问\n3. 浏览器是否支持HTML5视频播放');
  mediaPreviewVisible.value = false;
};

const handleVideoLoaded = (e: Event) => {
  const video = e.target as HTMLVideoElement;
  // 强制加载视频帧，修复黑屏
  video.currentTime = 0.1;
  video.load(); // 重新加载确保帧渲染
};

const handleVideoCanPlay = (e: Event) => {
  const video = e.target as HTMLVideoElement;
  // 视频可播放时，强制渲染第一帧
  video.currentTime = 0.01;
};

// ========== 上传相关方法 ==========
const triggerFileInput = () => {
  fileInput.value?.click();
};

const handleFileSelect = (e: Event) => {
  const target = e.target as HTMLInputElement;
  const files = target.files;
  if (files && files.length > 0) {
    handleFiles(files);
  }
  target.value = '';
};

const handleDrop = (e: DragEvent) => {
  e.preventDefault();
  isDragOver.value = false;
  const files = e.dataTransfer?.files;
  if (files && files.length > 0) {
    handleFiles(files);
  }
};

const handleFiles = (files: FileList) => {
  const file = files[0];
  // 校验文件类型（仅支持MP4视频）
  if (!file.type.startsWith('image/') && !(file.type === 'video/mp4')) {
    alert('请上传图片或MP4格式的视频文件（推荐H.264编码）');
    return;
  }
  // 校验文件大小（图片5MB，视频50MB）
  const maxSize = file.type.startsWith('image/') ? 5 * 1024 * 1024 : 50 * 1024 * 1024;
  if (file.size > maxSize) {
    alert(`文件大小不能超过${file.type.startsWith('image/') ? '5MB' : '50MB'}`);
    return;
  }
  
  // 保存文件并生成预览地址
  selectedFile.value = file;
  filePreviewUrl.value = URL.createObjectURL(file);
};

const clearFile = () => {
  selectedFile.value = null;
  filePreviewUrl.value = '';
  uploadForm.value.content = '';
  uploadForm.value.tag = '';
};

const handleUpload = async () => {
  if (!selectedFile.value) return;
  
  const formData = new FormData();
  formData.append('file', selectedFile.value);
  formData.append('content', uploadForm.value.content);
  formData.append('tag', uploadForm.value.tag);
  // 标记文件类型
  formData.append('mediaType', selectedFile.value.type.startsWith('image/') ? 'image' : 'video');
  
  try {
    const response = await axios.post(`${API_BASE_URL}/admin/works/upload`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
        'Authorization': localStorage.getItem('admin-token') || ''
      }
    });
    
    const res = response.data as Request;
    if (res.code === 200) {
      alert('作品上传成功！');
      openUploadModal.value = false;
      clearFile();
      fetchContentList(true);
    } else {
      alert(`上传失败：${res.msg || '未知错误'}`);
    }
  } catch (error) {
    console.error('上传失败：', error);
    alert('网络异常，上传失败，请稍后重试');
  }
};

// ========== 媒体预览方法（修复视频播放和封面问题） ==========
const openMediaPreview = async (resource?: Resource) => {
  if (!resource || !resource.url) return;
  
  console.log('视频资源数据：', resource); // 调试日志
  previewMediaUrl.value = getFullResourceUrl(resource.url);
  previewMediaType.value = isVideoResource(resource) ? 'video' : 'image';
  
  // 视频预览：异步获取封面并更新
  if (previewMediaType.value === 'video') {
    // 先显示默认封面
    previewMediaPoster.value = getVideoCoverSync(resource);
    try {
      // 异步加载真实封面，完成后更新
      const realCover = await getVideoCoverAsync(resource);
      previewMediaPoster.value = realCover;
      console.log('封面地址：', previewMediaPoster.value); // 调试日志
    } catch (error) {
      console.error('加载视频预览封面失败：', error);
    }
  }
  
  mediaPreviewVisible.value = true;
};

// ========== 接口请求（改造为无限滚动加载） ==========
const fetchContentList = async (reset: boolean = true): Promise<void> => {
  // 如果正在加载，直接返回
  if (isLoading.value) return;
  
  try {
    isLoading.value = true;
    
    if (reset) {
      allContentList.value = [];
      currentPage.value = 1;
      nextCursor.value = '';
      hasMoreData.value = true;
      loadedContentIds.value.clear(); // 重置已加载ID
    }
    
    const response = await request.get(`/visit/recommend`, {
      params: {
        cursor: nextCursor.value || '',
        pageSize: pageSize.value,
        ...filters.value
      }
    });
    const res = response.data as Request;
    
    const newList = res.data.list || [];
    
    // 过滤重复数据（核心修复：防止作品重复）
    const uniqueNewList = newList.filter(item => {
      const id = item.id || '';
      if (id && !loadedContentIds.value.has(id)) {
        loadedContentIds.value.add(id);
        return true;
      }
      return false;
    });
    
    if (reset) {
      allContentList.value = uniqueNewList;
    } else {
      allContentList.value = [...allContentList.value, ...uniqueNewList];
    }
    
    nextCursor.value = res.data.nextCursor || '';
    contentListData.value = [...allContentList.value];
    total.value = allContentList.value.length;
    
    // 判断是否还有更多数据
    hasMoreData.value = res.data.hasmore === 'true' && !!nextCursor.value && uniqueNewList.length > 0;
    
  } catch (error) {
    console.error('获取作品列表失败:', error);
  } finally {
    isLoading.value = false;
  }
};

// ========== 无限滚动加载方法（核心新增） ==========
const handleScroll = () => {
  // 距离底部200px时加载更多
  const scrollTop = document.documentElement.scrollTop || document.body.scrollTop;
  const scrollHeight = document.documentElement.scrollHeight || document.body.scrollHeight;
  const clientHeight = document.documentElement.clientHeight || window.innerHeight;
  
  if (
    scrollTop + clientHeight >= scrollHeight - 200 && 
    !isLoading.value && 
    hasMoreData.value
  ) {
    fetchContentList(false);
  }
};

// ========== 审核相关方法 ==========
const handleAllowPublish = (content: List): void => {
  if (!content.id) {
    alert('作品ID不能为空');
    return;
  }
  
  request.post('/audit/allow', {
    id: content.id
  }).then((response: any) => {
    const res = response.data as Request;
    if (res.code === 200) {
      const index = allContentList.value.findIndex(item => item.id === content.id);
      if (index !== -1) {
        allContentList.value[index].status_1 = 1;
        allContentList.value[index].rejectReason = '';
        contentListData.value = [...allContentList.value];
      }
      detailVisible.value = false;
      alert('发布成功');
    }
  }).catch((error: any) => {
    console.error('发布失败:', error);
  });
};

const confirmReject = (): void => {
  if (!rejectReason.value) {
    alert('请输入驳回原因');
    return;
  }
  if (!currentContent.value || !currentContent.value.id) {
    alert('未选中要驳回的作品');
    return;
  }
  
  request.post('/admin/audit/reject', {
    id: currentContent.value.id,
    reason: rejectReason.value
  }).then((response: any) => {
    const res = response.data as Request;
    if (res.code === 200) {
      const index = allContentList.value.findIndex(item => item.id === currentContent.value!.id);
      if (index !== -1) {
        allContentList.value[index].status_1 = 2;
        allContentList.value[index].rejectReason = rejectReason.value;
        contentListData.value = [...allContentList.value];
      }
      rejectVisible.value = false;
      detailVisible.value = false;
      alert('驳回成功');
    }
  }).catch((error: any) => {
    console.error('驳回失败:', error);
  });
};

const handleDelete = (content: List | null): void => {
  if (!content || !content.id) {
    alert('作品ID不能为空');
    return;
  }
  if (!confirm(`确定要删除作品【${content.content || '未知作品'}】吗？`)) return;
  
  request.delete(`/admin/content/${content.id}`).then((response: any) => {
    const res = response.data as Request;
    if (res.code === 200) {
      // 从列表和已加载ID中移除
      allContentList.value = allContentList.value.filter(item => item.id !== content.id);
      loadedContentIds.value.delete(content.id || '');
      contentListData.value = [...allContentList.value];
      total.value = allContentList.value.length;
      alert('删除成功');
    }
  }).catch((error: any) => {
    console.error('删除失败:', error);
  });
};

// ========== 分页逻辑（保留但隐藏） ==========
const handlePrevPage = (): void => {
  if (currentPage.value > 1) {
    currentPage.value -= 1;
    fetchContentList(false);
  }
};

const handleNextPage = (): void => {
  if (nextCursor.value) {
    currentPage.value += 1;
    fetchContentList(false);
  }
};

const jumpToPage = (page: number): void => {
  currentPage.value = page;
  fetchContentList(false);
};

// ========== 筛选逻辑（增加媒体类型筛选） ==========
const contentList = computed((): List[] => {
  let list = [...contentListData.value];
  
  // 标签筛选
  if (filters.value.tag) {
    list = list.filter(item => item.tags?.some(tag => tag.name === filters.value.tag));
  }
  
  // 点赞数筛选
  if (filters.value.likeMin !== '') {
    list = list.filter(item => (item.like_count || 0) >= Number(filters.value.likeMin));
  }
  if (filters.value.likeMax !== '') {
    list = list.filter(item => (item.like_count || 0) <= Number(filters.value.likeMax));
  }
  
  // 评论数筛选
  if (filters.value.commentMin !== '') {
    list = list.filter(item => (item.comment_count || 0) >= Number(filters.value.commentMin));
  }
  if (filters.value.commentMax !== '') {
    list = list.filter(item => (item.comment_count || 0) <= Number(filters.value.commentMax));
  }
  
  // 浏览数筛选
  if (filters.value.viewMin !== '') {
    list = list.filter(item => (item.view_count || 0) >= Number(filters.value.viewMin));
  }
  if (filters.value.viewMax !== '') {
    list = list.filter(item => (item.view_count || 0) <= Number(filters.value.viewMax));
  }
  
  // 发布日期筛选
  if (filters.value.publishDate) {
    list = list.filter(item => {
      const itemDate = formatDate(item.publish_time);
      return itemDate === filters.value.publishDate;
    });
  }
  
  // 状态筛选
  if (filters.value.status) {
    list = list.filter(item => item.status_1 === Number(filters.value.status));
  }
  
  // 媒体类型筛选
  if (filters.value.mediaType) {
    list = list.filter(item => {
      const isVideo = isVideoResource(item.resources?.[0]);
      return filters.value.mediaType === 'image' ? !isVideo : isVideo;
    });
  }
  
  return list;
});

// 计算总页数
const totalPages = computed((): number => Math.ceil(total.value / pageSize.value));

// 生成页码列表
const pageList = computed((): number[] => {
  const pages: number[] = [];
  const maxPage = Math.min(totalPages.value, 5);
  for (let i = 1; i <= maxPage; i++) {
    pages.push(i);
  }
  return pages;
});

// ========== 弹窗&菜单逻辑 ==========
const openDetailModal = (content: List): void => {
  currentContent.value = content;
  detailVisible.value = true;
};

const openRejectModal = (content: List): void => {
  currentContent.value = content;
  rejectReason.value = content.rejectReason || '';
  rejectVisible.value = true;
};

const toggleAuditMenu = (id: string): void => {
  activeAuditMenuId.value = id === activeAuditMenuId.value ? '' : id;
};

const handleFilter = (): void => {
  currentPage.value = 1;
  nextCursor.value = '';
  fetchContentList(true);
};

const resetFilter = (): void => {
  filters.value = {
    tag: '',
    likeMin: '',
    likeMax: '',
    commentMin: '',
    commentMax: '',
    viewMin: '',
    viewMax: '',
    publishDate: '',
    status: '',
    mediaType: ''
  };
  currentPage.value = 1;
  nextCursor.value = '';
  fetchContentList(true);
};

// ========== 监听拖拽状态 ==========
watch(isDragOver, (val) => {
  // 拖拽动画效果
});

// ========== 初始化和清理 ==========
onMounted(() => {
  fetchContentList();
  // 添加滚动监听
  window.addEventListener('scroll', handleScroll);
});

onUnmounted(() => {
  // 移除滚动监听，防止内存泄漏
  window.removeEventListener('scroll', handleScroll);
});

// 暴露变量
defineExpose({
  activeAuditMenuId,
  nextCursor
});
</script>


<style scoped>
:root {
  --radius-sm: 4px;
  --radius-md: 6px;
  --radius-lg: 8px;
  --radius-xl: 12px;
  --transition-fast: 0.2s ease;
  --transition-normal: 0.3s ease;
  
  /* 主色调：蓝色系 */
  --primary-color: #165DFF;
  --primary-light: #E8F3FF;
  --primary-dark: #0E42CC;
  
  /* 辅助色 */
  --success-color: #00B42A;
  --success-light: #E6FFE9;
  --warning-color: #FF7D00;
  --warning-light: #FFF2E8;
  --danger-color: #F53F3F;
  --danger-light: #FFEBEB;
  --info-color: #1890FF;
  --info-light: #E6F7FF;
  
  --purple-color: #722ED1;
  --purple-light: #F3E8FF;
  --green-color: #00B42A;
  --green-light: #E6FFE9;
  --blue-color: #165DFF;
  --blue-light: #E8F3FF;
  --pink-color: #F73164;
  --pink-light: #FFE6EB;
  --orange-color: #FF7D00;
  --orange-light: #FFF2E8;
  --gray-color: #86909C;
  --gray-light: #F2F3F5;
  --gray-dark: #4E5969;
  
  --text-primary: #000000;
  --text-secondary: #4E5969;
  --text-placeholder: #86909C;
  --border-light: #E5E6EB;
  --border-normal: #C9CDD4;
  --border-dark: #86909C;
  --bg-page: #F5F7FA;
  --bg-card: #FFFFFF;
  --bg-hover: #F8F9FA;
  
  --shadow-sm: 0 2px 8px rgba(0, 0, 0, 0.1);
  --shadow-md: 0 4px 12px rgba(0, 0, 0, 0.15);
  --shadow-lg: 0 8px 24px rgba(0, 0, 0, 0.2);
}

/* 页面容器 */
.content-management-container {
  padding: 24px;
  background-color: var(--bg-page);
  min-height: calc(100vh - 60px);
  position: relative;
}

/* ---------------- 增强版详情弹窗样式 ---------------- */
.detail-modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.6);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  padding: 20px;
  backdrop-filter: blur(2px);
  animation: fadeIn 0.3s ease;
}

@keyframes fadeIn {
  from { opacity: 0; }
  to { opacity: 1; }
}

.detail-modal {
  background-color: var(--bg-card);
  border-radius: var(--radius-xl);
  width: 100%;
  max-width: 1000px;
  max-height: 90vh;
  overflow-y: auto;
  box-shadow: var(--shadow-lg);
  border: 1px solid var(--border-light);
  animation: slideUp 0.3s ease;
}

@keyframes slideUp {
  from { 
    opacity: 0;
    transform: translateY(20px);
  }
  to { 
    opacity: 1;
    transform: translateY(0);
  }
}

/* 弹窗头部 */
.detail-modal-header {
  padding: 24px 32px;
  border-bottom: 1px solid var(--border-light);
  background: linear-gradient(135deg, var(--primary-light), #f8fbff);
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.header-left {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.detail-title {
  font-size: 24px;
  font-weight: 700;
  color: var(--primary-color);
  margin: 0;
  line-height: 1.3;
}

.detail-subtitle {
  font-size: 14px;
  color: var(--text-secondary);
  margin: 0;
  font-weight: 500;
}

.header-right {
  display: flex;
  align-items: center;
  gap: 16px;
}

.status-badge {
  padding: 8px 16px;
  border-radius: 20px;
  font-size: 14px;
  font-weight: 600;
  white-space: nowrap;
}

.badge-success {
  background-color: var(--success-light);
  color: var(--success-color);
  border: 1px solid var(--success-color);
}

.badge-warning {
  background-color: var(--warning-light);
  color: var(--warning-color);
  border: 1px solid var(--warning-color);
}

.badge-danger {
  background-color: var(--danger-light);
  color: var(--danger-color);
  border: 1px solid var(--danger-color);
}

.badge-gray {
  background-color: var(--gray-light);
  color: var(--gray-color);
  border: 1px solid var(--gray-color);
}

.close-btn {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  border: none;
  background-color: var(--gray-light);
  color: var(--text-secondary);
  font-size: 18px;
  cursor: pointer;
  transition: all var(--transition-fast);
  display: flex;
  align-items: center;
  justify-content: center;
}

.close-btn:hover {
  background-color: var(--danger-light);
  color: var(--danger-color);
  transform: rotate(90deg);
}

/* 弹窗主体 */
.detail-modal-body {
  padding: 0;
}

.detail-content-wrapper {
  display: grid;
  grid-template-columns: 320px 1fr;
  gap: 0;
}

/* 侧边栏 */
.detail-sidebar {
  padding: 32px;
  border-right: 1px solid var(--border-light);
  background-color: #fafbfc;
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.cover-container {
  position: relative;
  border-radius: var(--radius-lg);
  overflow: hidden;
  box-shadow: var(--shadow-md);
  border: 1px solid var(--border-light);
  cursor: pointer;
}

/* 视频封面容器样式 */
.video-cover-container {
  position: relative;
  width: 100%;
  height: 200px;
  background-color: #000;
}

/* 视频播放图标样式 */
.video-play-icon {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  width: 60px;
  height: 60px;
  background-color: rgba(22, 93, 255, 0.8);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-size: 24px;
  z-index: 10;
  transition: all var(--transition-fast);
}
.video-play-icon::after {
  content: '▶';
  font-size: 20px;
  margin-left: 5px;
}

.video-play-icon:hover {
  background-color: var(--primary-color);
  transform: translate(-50%, -50%) scale(1.1);
}

/* 列表中视频封面的小播放图标 */
.video-play-icon-sm {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  width: 30px;
  height: 30px;
  background-color: rgba(22, 93, 255, 0.8);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-size: 14px;
  z-index: 10;
}
.video-play-icon-sm::after {
  content: '▶';
  font-size: 10px;
  margin-left: 3px;
}

.detail-cover {
  width: 100%;
  height: 200px;
  object-fit: cover;
  transition: transform 0.3s ease;
}

/* 视频封面特殊处理 */
.video-cover-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  opacity: 0.85;
}

.cover-container:hover .detail-cover {
  transform: scale(1.02);
}

.cover-overlay {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  padding: 12px 16px;
  background: linear-gradient(transparent, rgba(0,0,0,0.7));
}

.category-tag {
  display: inline-block;
  padding: 4px 12px;
  border-radius: 16px;
  font-size: 12px;
  font-weight: 600;
  color: white;
  background-color: var(--primary-color);
}

.info-card {
  background-color: white;
  border-radius: var(--radius-lg);
  padding: 20px;
  box-shadow: var(--shadow-sm);
  border: 1px solid var(--border-light);
}

.info-card-title {
  font-size: 16px;
  font-weight: 600;
  color: var(--text-primary);
  margin: 0 0 16px 0;
  padding-bottom: 8px;
  border-bottom: 1px solid var(--border-light);
}

.info-list {
  list-style: none;
  padding: 0;
  margin: 0;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.info-item {
  display: flex;
  justify-content: space-between;
  padding: 4px 0;
  border-bottom: 1px dashed var(--border-light);
}

.info-label {
  font-size: 14px;
  color: var(--text-secondary);
  font-weight: 500;
}

.info-value {
  font-size: 14px;
  color: var(--text-primary);
  font-weight: 600;
}

/* 主内容区 */
.detail-main {
  padding: 32px;
  display: flex;
  flex-direction: column;
  gap: 28px;
}

.detail-section {
  background-color: white;
  border-radius: var(--radius-lg);
  padding: 24px;
  box-shadow: var(--shadow-sm);
  border: 1px solid var(--border-light);
}

.section-title {
  font-size: 18px;
  font-weight: 600;
  color: var(--primary-color);
  margin: 0 0 20px 0;
  display: flex;
  align-items: center;
  gap: 8px;
}

.section-title i {
  font-size: 20px;
  color: var(--primary-color);
}

.section-content {
  font-size: 16px;
  line-height: 1.8;
  color: var(--text-secondary);
}

.desc-content {
  min-height: 120px;
  padding: 20px;
  background-color: var(--gray-light);
  border-radius: var(--radius-md);
  white-space: pre-line;
}

.empty-desc {
  color: var(--text-placeholder);
  text-align: center;
  margin: 0;
  padding: 20px 0;
}

/* 数据统计 */
.stats-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 16px;
}

.stat-item {
  background-color: var(--gray-light);
  border-radius: var(--radius-md);
  padding: 20px;
  text-align: center;
  transition: transform 0.2s ease;
}

.stat-item:hover {
  transform: translateY(-4px);
  box-shadow: var(--shadow-sm);
}

.stat-value {
  font-size: 28px;
  font-weight: 700;
  color: var(--primary-color);
  margin-bottom: 8px;
  display: block;
}

.stat-label {
  font-size: 14px;
  color: var(--text-secondary);
  font-weight: 500;
}

/* 操作日志 */
.log-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 8px 0;
}

.log-item {
  display: grid;
  grid-template-columns: 180px 1fr 120px;
  padding: 12px 16px;
  background-color: var(--gray-light);
  border-radius: var(--radius-md);
  font-size: 14px;
}

.log-time {
  color: var(--text-secondary);
  font-weight: 500;
}

.log-action {
  color: var(--text-primary);
  font-weight: 500;
}

.log-operator {
  color: var(--primary-color);
  font-weight: 600;
  text-align: right;
}

/* 弹窗底部 */
.detail-modal-footer {
  padding: 24px 32px;
  border-top: 1px solid var(--border-light);
  background-color: var(--gray-light);
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.footer-left {
  display: flex;
  gap: 12px;
}

.footer-right {
  display: flex;
  gap: 12px;
}

/* ========== 核心修改1：详情弹窗按钮 - 无hover效果，固定底色 ========== */
.detail-modal .btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  height: 44px;
  padding: 0 24px;
  border-radius: var(--radius-md);
  font-size: 15px;
  font-weight: 600;
  cursor: pointer;
  border: none;
  transition: none !important;
  transform: none !important;
  box-shadow: none !important;
}

/* 详情页文本按钮 */
.detail-modal .btn-text {
  background-color: transparent;
  color: var(--primary-color);
  height: 40px;
  padding: 0 16px;
}
.detail-modal .btn-text:hover {
  background-color: transparent;
  color: var(--primary-color);
}

/* 详情页允许发布按钮 - 固定深绿色 */
.detail-modal .btn-success {
  background-color: #009924 !important;
  color: white;
}
.detail-modal .btn-success:hover {
  background-color: #009924 !important;
  transform: none !important;
  box-shadow: none !important;
}

/* 详情页驳回按钮 - 固定橙色 */
.detail-modal .btn-warning {
  background-color: #FF7D00 !important;
  color: white;
}
.detail-modal .btn-warning:hover {
  background-color: #FF7D00 !important;
  transform: none !important;
  box-shadow: none !important;
}

/* 详情页删除按钮 - 固定深红色 */
.detail-modal .btn-danger {
  background-color: #D43737 !important;
  color: white;
}
.detail-modal .btn-danger:hover {
  background-color: #D43737 !important;
  transform: none !important;
  box-shadow: none !important;
}

/* ========== 核心修改2：驳回弹窗按钮 - 无hover效果 ========== */
.reject-modal .btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  height: 44px;
  padding: 0 24px;
  border-radius: var(--radius-md);
  font-size: 15px;
  font-weight: 600;
  cursor: pointer;
  border: none;
  transition: none !important;
  transform: none !important;
  box-shadow: none !important;
}

/* 驳回弹窗取消按钮 - 固定样式 */
.reject-modal .btn-text {
  background-color: transparent;
  color: var(--primary-color);
  height: 40px;
  padding: 0 16px;
}
.reject-modal .btn-text:hover {
  background-color: transparent;
  color: var(--primary-color);
}

/* 驳回弹窗提交按钮 - 固定橙色 */
.reject-modal .btn-warning {
  background-color: #FF7D00 !important;
  color: white;
}
.reject-modal .btn-warning:hover {
  background-color: #FF7D00 !important;
  transform: none !important;
  box-shadow: none !important;
}

/* ========== 核心优化：媒体预览弹窗样式（统一尺寸+修复视频播放） ========== */
.media-preview-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.95);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 9999;
  padding: 20px;
  pointer-events: auto;
}

/* 统一预览容器尺寸 */
.media-preview-container {
  position: relative;
  width: 80vw; /* 固定宽度为视口的80% */
  height: 80vh; /* 固定高度为视口的80% */
  max-width: 1200px; /* 最大宽度限制 */
  max-height: 800px; /* 最大高度限制 */
  border-radius: 8px;
  overflow: hidden;
  box-shadow: 0 0 30px rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: #000; /* 黑色背景统一视觉 */
}
@keyframes scaleIn {
  from { 
    opacity: 0;
    transform: scale(0.9);
  }
  to { 
    opacity: 1;
    transform: scale(1);
  }
}

.media-preview-close {
  position: absolute;
  top: 15px;
  right: 15px;
  width: 40px;
  height: 40px;
  border-radius: 50%;
  border: none;
  background-color: rgba(245, 63, 63, 0.8);
  color: white;
  font-size: 18px;
  cursor: pointer;
  z-index: 10;
  display: flex;
  align-items: center;
  justify-content: center;
}

.media-preview-close::after {
  content: '×';
  font-size: 20px;
}

.media-preview-close:hover {
  background-color: var(--danger-color);
  transform: rotate(90deg);
}

/* 统一图片预览尺寸 */
.preview-img {
  width: 100%;
  height: 100%;
  object-fit: contain; /* 保持比例，完整显示 */
  display: block;
}
/* 修复视频播放 - 兼容所有浏览器的视频播放 */
.preview-video {
  width: 100%;
  height: 100%;
  object-fit: contain;
  background-color: #000;
  outline: none;
  border: none;
}
/* ---------------- 无限滚动相关样式 ---------------- */
/* 隐藏原有分页控件 */
.pagination-container {
  display: none !important;
}

/* 加载更多提示样式 */
.load-more-container {
  padding: 20px;
  text-align: center;
  color: #86909C;
  font-size: 14px;
}

.loading-spinner {
  display: inline-block;
  width: 20px;
  height: 20px;
  border: 3px solid rgba(22, 93, 255, 0.3);
  border-radius: 50%;
  border-top-color: #165DFF;
  animation: spin 1s ease-in-out infinite;
  margin-right: 8px;
  vertical-align: middle;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

.no-more-data {
  color: var(--gray-color);
  font-size: 14px;
  padding: 20px;
  text-align: center;
}

/* ---------------- 原有样式（保留不变） ---------------- */
/* 通用按钮样式 */
.btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  height: 44px;
  padding: 0 24px;
  border-radius: var(--radius-md);
  font-size: 15px;
  font-weight: 600;
  cursor: pointer;
  border: none;
  transition: all var(--transition-fast);
}

.btn-text {
  background-color: transparent;
  color: var(--primary-color);
  height: 40px;
  padding: 0 16px;
}

.btn-text:hover {
  background-color: var(--primary-light);
  color: var(--primary-dark);
}

.btn-success {
  background-color: var(--success-color);
  color: white;
}

.btn-success:hover {
  background-color: #009924;
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 180, 42, 0.3);
}

.btn-warning {
  background-color: var(--warning-color);
  color: white;
}

.btn-warning:hover {
  background-color: #E06F00;
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(255, 125, 0, 0.3);
}

.btn-danger {
  background-color: var(--danger-color);
  color: white;
}

.btn-danger:hover {
  background-color: #D43737;
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(245, 63, 63, 0.3);
}

/* 通用卡片样式 */
.card-shadow {
  background-color: var(--bg-card);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-sm);
  transition: box-shadow var(--transition-normal);
  border: 1px solid var(--border-light);
  margin-bottom: 24px;
}

.card-shadow:hover {
  box-shadow: var(--shadow-md);
}

/* 页面头部 */
.page-header {
  margin-bottom: 24px;
}

.page-title {
  font-size: 26px;
  font-weight: 700;
  color: var(--primary-color);
  margin: 0 0 8px 0;
  letter-spacing: 0.8px;
}

.page-desc {
  font-size: 15px;
  color: var(--text-secondary);
  margin: 0;
  line-height: 1.5;
}

/* 筛选区域样式 */
.filter-actions {
  display: flex;
  gap: 16px;
  justify-content: flex-end;
  padding-top: 20px;
}

.filter-actions .btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  height: 42px;
  padding: 0 24px;
  border-radius: 6px;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  border: none;
  outline: none;
  box-shadow: 0 2px 4px rgba(0,0,0,0.1);
  transition: all 0.2s ease;
  line-height: 1;
  white-space: nowrap;
}

.filter-actions .btn-primary {
  background-color: #165DFF !important;
  color: #ffffff !important;
}
.filter-actions .btn-primary:hover {
  background-color: #0E42CC !important;
  transform: translateY(-1px);
  box-shadow: 0 4px 8px rgba(22, 93, 255, 0.3);
}

.filter-actions .btn-outline {
  background-color: #FFFFFF !important;
  color: #165DFF !important;
  border: 1px solid #165DFF !important;
}
.filter-actions .btn-outline:hover {
  background-color: #E8F3FF !important;
  color: #0E42CC !important;
  border-color: #0E42CC !important;
}

.filter-actions .btn i {
  font-size: 16px;
  display: inline-block;
  vertical-align: middle;
}

.filter-card {
  padding: 24px;
  background: linear-gradient(145deg, #ffffff, #ffffff);
}

.filter-header {
  margin-bottom: 20px;
  padding-bottom: 12px;
  border-bottom: 2px solid var(--primary-light);
}

.filter-title {
  font-size: 18px;
  font-weight: 600;
  color: var(--primary-color);
  margin: 0;
  display: flex;
  align-items: center;
  gap: 8px;
}

.filter-title::before {
  content: '';
  display: inline-block;
  width: 4px;
  height: 20px;
  background-color: var(--primary-color);
  border-radius: var(--radius-sm);
}

.filter-body {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.filter-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
  gap: 20px;
}

.filter-group {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.filter-label {
  font-size: 14px;
  color: var(--text-primary);
  font-weight: 600;
  line-height: 1.2;
  display: flex;
  align-items: center;
  gap: 4px;
}

.required-label::after {
  content: '*';
  color: var(--danger-color);
  font-size: 12px;
}

.filter-input-wrapper {
  position: relative;
  width: 100%;
}

.filter-input {
  width: 100%;
  height: 42px;
  padding: 0 16px 0 40px;
  border: 2px solid #E5E6EB;
  border-radius: 6px;
  font-size: 14px;
  color: #1D2129;
  background-color: #FFFFFF;
  transition: all 0.2s ease;
  outline: none;
}
.filter-input:focus {
  border-color: #165DFF !important;
  box-shadow: 0 0 0 3px rgba(22, 93, 255, 0.1) !important;
}
.filter-input::placeholder {
  color: #86909C;
}

.select-wrapper {
  position: relative;
  width: 100%;
}

.custom-select {
  width: 100%;
  height: 42px;
  padding: 0 36px 0 16px;
  border: 2px solid #E5E6EB;
  border-radius: 6px;
  font-size: 14px;
  color: #1D2129;
  background-color: #FFFFFF;
  transition: all 0.2s ease;
  outline: none;
  appearance: none;
  -webkit-appearance: none;
  cursor: pointer;
}
.custom-select:focus {
  border-color: #165DFF !important;
  box-shadow: 0 0 0 3px rgba(22, 93, 255, 0.1) !important;
}

.select-wrapper::after {
  content: "";
  position: absolute;
  right: 14px;
  top: 50%;
  transform: translateY(-50%);
  width: 0;
  height: 0;
  border-left: 6px solid transparent;
  border-right: 6px solid transparent;
  border-top: 6px solid #165DFF;
  pointer-events: none;
  transition: all 0.2s ease;
}
.select-wrapper:hover::after,
.select-wrapper:focus-within::after {
  border-top-color: #0E42CC;
}

.input-icon {
  position: absolute;
  left: 14px;
  top: 50%;
  transform: translateY(-50%);
  font-size: 16px;
  color: #165DFF !important;
}

/* 列表头部 */
.list-card {
  overflow: hidden;
}

.list-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px 24px;
  border-bottom: 2px solid var(--primary-light);
  background: var(--primary-light);
}

.list-title {
  font-size: 18px;
  font-weight: 600;
  color: var(--primary-color);
  margin: 0;
  display: flex;
  align-items: center;
  gap: 8px;
}

.list-title::before {
  content: '';
  display: inline-block;
  width: 4px;
  height: 20px;
  background-color: var(--primary-color);
  border-radius: var(--radius-sm);
}

/* 表格容器 */
.table-container {
  overflow-x: auto;
}

.data-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 14px;
}

/* 表头样式（蓝色系） */
.table-header-row {
  background-color: #165DFF !important;
  color: #ffffff !important;
}

.table-header-row th {
  padding: 16px;
  text-align: left;
  font-weight: 700;
  color: #ffffff !important;
  border-bottom: 2px solid #0E42CC;
  white-space: nowrap;
}

/* 核心：蓝色系行分块样式 */
.row-block-light-blue {
  background-color: #f0f7ff !important;
}
.row-block-dark-blue {
  background-color: #e6f0ff !important;
}

.table-body-row {
  transition: all var(--transition-fast);
}

.table-body-row:hover {
  background-color: #d1e7ff !important;
  transform: scale(1.005);
  position: relative;
  z-index: 10;
}

.table-cell {
  padding: 18px 16px;
  text-align: left;
  border-bottom: 1px solid var(--border-normal);
  color: var(--text-primary);
  vertical-align: middle;
}

/* 封面图片样式 */
.cover-img {
  width: 80px;
  height: 60px;
  border-radius: var(--radius-sm);
  object-fit: cover;
  border: 1px solid var(--border-light);
  cursor: pointer;
  transition: transform var(--transition-fast);
}

.cover-img:hover {
  transform: scale(1.05);
}

/* 列表中视频封面特殊样式 */
.table-video-cover {
  position: relative;
  display: inline-block;
  border-radius: var(--radius-sm);
  overflow: hidden;
}

/* 内容标题样式 */
.content-title {
  font-weight: 500;
  color: var(--primary-color);
  max-width: 200px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

/* 标签样式 */
.tag {
  display: inline-block;
  padding: 6px 14px;
  border-radius: 20px;
  font-size: 13px;
  font-weight: 600;
  white-space: nowrap;
  box-shadow: 0 2px 4px rgba(0,0,0,0.1);
  transition: all var(--transition-fast);
  border: 1px solid;
}

.tag-success {
  background-color: var(--success-light);
  color: var(--success-color);
  border-color: var(--success-color);
}

.tag-danger {
  background-color: var(--danger-light);
  color: var(--danger-color);
  border-color: var(--danger-color);
}

.tag-warning {
  background-color: var(--warning-light);
  color: var(--warning-color);
  border-color: var(--warning-color);
}

.tag-info {
  background-color: var(--info-light);
  color: var(--info-color);
  border-color: var(--info-color);
}

.tag-purple {
  background-color: var(--purple-light);
  color: var(--purple-color);
  border-color: var(--purple-color);
}

.tag-green {
  background-color: var(--green-light);
  color: var(--green-color);
  border-color: var(--green-color);
}

.tag-blue {
  background-color: var(--blue-light);
  color: var(--blue-color);
  border-color: var(--blue-color);
}

.tag-gray {
  background-color: var(--gray-light);
  color: var(--gray-color);
  border-color: var(--gray-color);
}

/* 操作列样式 */
.operation-cell {
  white-space: nowrap;
}

.operation-buttons {
  display: flex;
  gap: 8px;
  align-items: center;
  justify-content: center;
}

.operation-buttons .btn-icon {
  width: 75px !important;
  height: 40px !important;
  padding: 0 !important;
  border-radius: 6px !important;
  font-size: 14px !important;
  display: inline-flex !important;
  align-items: center !important;
  justify-content: center !important;
  border: none !important;
  cursor: pointer !important;
  transition: all 0.2s ease !important;
  box-shadow: 0 2px 4px rgba(0,0,0,0.1) !important;
  color: #FFFFFF !important;
  gap: 4px !important;
}

/* 操作按钮配色 */
.operation-buttons .btn-info {
  background-color: #1890FF !important;
}
.operation-buttons .btn-primary {
  background-color: #165DFF !important;
}
.operation-buttons .btn-danger {
  background-color: #F53F3F !important;
}

/* 审核菜单按钮 - 固定颜色 */
.audit-allow-btn {
  background-color: #00B42A !important;
  color: #FFFFFF !important;
  width: 70px !important;
  height: 36px !important;
  font-size: 13px !important;
}

.audit-reject-btn {
  background-color: #F53F3F !important;
  color: #FFFFFF !important;
  width: 70px !important;
  height: 36px !important;
  font-size: 13px !important;
}

.operation-buttons .btn-icon i {
  font-family: 'element-icons' !important;
  font-style: normal !important;
  font-weight: normal !important;
  font-size: 18px !important;
  color: #FFFFFF !important;
  display: block !important;
}

.operation-buttons .btn-text {
  font-size: 14px !important;
  color: #FFFFFF !important;
}

/* 按钮hover效果 */
.operation-buttons .btn-info:hover {
  background-color: #0E80E0 !important;
  transform: translateY(-1px);
}
.operation-buttons .btn-primary:hover {
  background-color: #0E42CC !important;
  transform: translateY(-1px);
}
.operation-buttons .btn-danger:hover {
  background-color: #D43737 !important;
  transform: translateY(-1px);
}

/* 审核按钮hover效果 */
.audit-allow-btn:hover {
  background-color: #009924 !important;
  transform: translateY(-1px);
}
.audit-reject-btn:hover {
  background-color: #D43737 !important;
  transform: translateY(-1px);
}

/* 空数据样式 */
.empty-row {
  height: 220px;
}

.empty-cell {
  padding: 0;
}

.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 220px;
  color: var(--text-placeholder);
}

.empty-icon {
  font-size: 56px;
  margin-bottom: 20px;
  opacity: 0.8;
  color: var(--primary-color);
}

.empty-text {
  font-size: 16px;
  margin: 0;
}

/* 范围输入框样式 */
.range-input-group {
  display: flex;
  align-items: center;
  gap: 8px;
  width: 100%;
}

.range-input {
  flex: 1;
  height: 36px;
  width: 80px;
  padding: 0 12px;
  border: 2px solid #E5E6EB;
  border-radius: 6px;
  font-size: 14px;
  transition: all 0.2s ease;
}

.range-input:focus {
  border-color: var(--primary-color);
  outline: none;
  box-shadow: 0 0 0 3px rgba(22, 93, 255, 0.1);
}

.range-separator {
  color: var(--text-secondary);
  font-size: 12px;
  white-space: nowrap;
}

/* 单日期输入框样式 */
.date-input-wrapper {
  width: 100%;
}

.date-input {
  width: 100%;
  height: 36px;
  padding: 0 12px;
  border: 2px solid #E5E6EB;
  border-radius: 6px;
  font-size: 14px;
  color: var(--text-primary);
  background-color: #FFFFFF;
  transition: all 0.2s ease;
  outline: none;
}

.date-input:focus {
  border-color: var(--primary-color);
  box-shadow: 0 0 0 3px rgba(22, 93, 255, 0.1);
}

/* 审核下拉菜单样式 */
.audit-dropdown {
  position: relative;
  display: inline-block;
}
.audit-menu {
  position: absolute;
  top: 100%;
  right: 0;
  display: flex;
  gap: 4px;
  margin-top: 4px;
  background: #fff;
  border: 1px solid #E5E6EB;
  border-radius: 4px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.1);
  z-index: 10;
}

/* 驳回弹窗专属样式 */
.reject-modal {
  max-width: 650px;
}

.reject-form {
  padding: 24px 32px;
}

.form-group {
  margin-bottom: 28px;
}

.form-label {
  font-size: 15px;
  font-weight: 600;
  color: var(--text-primary);
  margin-bottom: 10px;
  display: flex;
  align-items: center;
}

.required {
  color: var(--danger-color);
  margin-left: 4px;
}

.radio-group {
  display: flex;
  gap: 24px;
  padding: 8px 0;
  flex-wrap: wrap;
}

.radio-item {
  display: flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
  font-size: 14px;
  color: var(--text-primary);
  padding: 6px 12px;
  border-radius: 4px;
  transition: background-color 0.2s ease;
}

.radio-item:hover {
  background-color: var(--gray-light);
}

.radio-item input {
  width: 16px;
  height: 16px;
  accent-color: var(--primary-color);
  cursor: pointer;
}

.form-textarea {
  width: 100%;
  padding: 12px 16px;
  border: 2px solid var(--border-normal);
  border-radius: var(--radius-md);
  font-size: 14px;
  line-height: 1.6;
  resize: vertical;
  transition: all 0.2s ease;
  min-height: 120px;
}

.form-textarea:focus {
  border-color: var(--primary-color);
  outline: none;
  box-shadow: 0 0 0 3px rgba(22, 93, 255, 0.1);
}

.form-textarea::placeholder {
  color: var(--text-placeholder);
}

/* 标签列表样式 */
.tag-list {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  padding: 8px 0;
}

/* 弹窗滚动条样式优化 */
.detail-modal::-webkit-scrollbar {
  width: 6px;
}

.detail-modal::-webkit-scrollbar-track {
  background: var(--gray-light);
  border-radius: 3px;
}

.detail-modal::-webkit-scrollbar-thumb {
  background: var(--border-normal);
  border-radius: 3px;
}

.detail-modal::-webkit-scrollbar-thumb:hover {
  background: var(--primary-color);
}

/* 按钮禁用状态样式 */
.btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
  transform: none !important;
  box-shadow: none !important;
}

/* 响应式适配 */
@media (max-width: 768px) {
  .filter-grid {
    grid-template-columns: 1fr;
  }
  
  .filter-actions {
    justify-content: center;
    flex-wrap: wrap;
  }
  
  .detail-content-wrapper {
    grid-template-columns: 1fr;
  }
  
  .detail-sidebar {
    border-right: none;
    border-bottom: 1px solid var(--border-light);
    padding-bottom: 24px;
  }
  
  .stats-grid {
    grid-template-columns: repeat(2, 1fr);
  }
  
  .log-item {
    grid-template-columns: 120px 1fr 80px;
  }
  
  .operation-buttons {
    flex-wrap: wrap;
  }
  
  .pagination-container {
    flex-direction: column;
    align-items: center;
  }
  
  .pagination-info {
    text-align: center;
  }
  
  /* 缩小范围输入框 */
  .range-input {
    width: 60px;
    height: 32px;
    font-size: 12px;
    padding: 0 8px;
  }
  
  .range-separator {
    font-size: 10px;
  }
  
  /* 审核菜单按钮适配 */
  .audit-allow-btn, .audit-reject-btn {
    width: 60px !important;
    height: 32px !important;
    font-size: 12px !important;
  }
  
  /* 弹窗适配 */
  .detail-modal {
    max-width: 95%;
  }
  
  .detail-modal-header,
  .detail-modal-footer {
    padding: 16px 20px;
  }
  
  .detail-sidebar,
  .detail-main {
    padding: 20px;
  }

  /* 响应式下媒体预览弹窗适配 */
  .media-preview-container {
    width: 95vw;
    height: 70vh;
    max-width: none;
    max-height: none;
  }
}

@media (max-width: 480px) {
  .content-management-container {
    padding: 16px;
  }
  
  .stats-grid {
    grid-template-columns: 1fr;
  }
  
  .log-item {
    grid-template-columns: 1fr;
    gap: 8px;
  }
  
  .filter-card {
    padding: 16px;
  }
  
  .list-header {
    padding: 16px;
  }
  
  .table-cell {
    padding: 12px 8px;
  }
  
  .cover-img {
    width: 60px;
    height: 45px;
  }
}
</style>


