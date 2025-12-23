// utils/user-data-storage.js

/**
 * 微信小程序聊天记录存储工具类（固定使用 "chat" 目录）
 * 专为聊天记录设计：每条消息独立JSON格式存储（JSON Lines格式）
 */
export class UserDataStorage {
  /**
   * 构造函数：使用固定目录 "chat" 构建唯一存储路径
   */
  constructor() {
    const safeUsername = this.cleanUsername('chat');
    this.basePath = `${uni.env.USER_DATA_PATH}/${safeUsername}`;
    console.log(`✅ 聊天记录存储路径: ${this.basePath}`);
  }

  /**
   * 清理用户名（移除特殊字符，保留字母、数字、下划线）
   * @private
   */
  cleanUsername(username) {
    return username.replace(/[^a-zA-Z0-9_]/g, '_');
  }

  /**
   * 保存消息（覆盖写入，用于初始化或重置聊天记录）
   * @param {string} fileName - 文件名（如 'chat_history.json'）
   * @param {Array} messages - 消息数组（每条消息为对象）
   * @returns {Promise<Array>} - 保存成功的消息数组
   */
  async saveMessages(fileName, messages) {
    const content = messages.map(msg => JSON.stringify(msg)).join('\n');
    return this.saveMessage(fileName, content);
  }

  /**
   * 追加单条消息（自动处理JSON格式，文件为空时直接写入）
   * @param {string} fileName - 文件名
   * @param {object} message - 消息对象（必须包含 sender 和 content）
   * @returns {Promise<object>} - 追加成功的消息对象
   */
  async appendMessage(fileName, message) {
    const filePath = `${this.basePath}/${fileName}`;
    
    try {
      // 确保消息对象包含必要字段
      if (!message.sender || !message.content) {
        throw new Error('消息必须包含 sender 和 content 字段');
      }
      
      // 转换为JSON字符串
      const messageStr = JSON.stringify(message);
      
      // 检查文件是否存在
      const fileExists = await this.fileExists(filePath);
      
      let appendContent;
      if (fileExists) {
        // 读取文件内容
        const fileContent = await this.readFile(filePath);
        
        // 文件为空（包括新创建的文件），直接写入
        if (!fileContent || fileContent.trim() === '') {
          appendContent = messageStr;
        } else {
          // 非空文件，添加换行符
          appendContent = `\n${messageStr}`;
        }
      } else {
        // 文件不存在，直接写入
        appendContent = messageStr;
      }
      
      // 追加到文件
      await this.appendFile(filePath, appendContent);
      
      // 返回追加的消息
      return message;
    } catch (error) {
      console.error(`⚠️ 追加聊天消息失败 (${fileName}):`, error);
      throw new Error(`追加失败: ${error.message || error}`);
    }
  }

  /**
   * 读取聊天记录（自动解析为消息对象数组）
   * @param {string} fileName - 文件名
   * @returns {Promise<Array>} - 消息对象数组
   */
  async readMessages(fileName) {
    const content = await this.readMessage(fileName);
    if (!content) return [];
    
    try {
      // 按行解析并转换为对象
      return content.split('\n')
        .filter(line => line.trim() !== '')
        .map(line => JSON.parse(line));
    } catch (error) {
      console.error(`❌ 解析聊天记录失败 (${fileName}):`, error);
      return [];
    }
  }

  /**
   * 读取消息（原始字符串）
   * @param {string} fileName - 文件名
   * @returns {Promise<string | null>} - 文件内容
   */
  async readMessage(fileName) {
    const filePath = `${this.basePath}/${fileName}`;
    
    try {
      return await this.readFile(filePath);
    } catch (error) {
      console.error(`⚠️ 读取聊天记录失败 (${fileName}):`, error);
      return null;
    }
  }

  /**
   * 检查文件是否存在
   * @private
   */
  async fileExists(filePath) {
    return new Promise((resolve) => {
      uni.getFileSystemManager().access({
        path: filePath,
        success: () => resolve(true),
        fail: () => resolve(false)
      });
    });
  }

  /**
   * 内部方法：写入文件（覆盖）
   * @private
   */
  async writeFile(filePath, data) {
    return new Promise((resolve, reject) => {
      uni.getFileSystemManager().writeFile({
        filePath,
        data,
        encoding: 'utf8',
        success: resolve,
        fail: reject
      });
    });
  }

  /**
   * 内部方法：读取文件
   * @private
   */
  async readFile(filePath) {
    return new Promise((resolve, reject) => {
      uni.getFileSystemManager().readFile({
        filePath,
        encoding: 'utf8',
        success: (res) => resolve(res.data),
        fail: reject
      });
    });
  }

  /**
   * 内部方法：追加文件内容
   * @private
   */
  async appendFile(filePath, data) {
    return new Promise((resolve, reject) => {
      uni.appendFile({
        filePath,
        data,
        encoding: 'utf8',
        success: resolve,
        fail: reject
      });
    });
  }
}