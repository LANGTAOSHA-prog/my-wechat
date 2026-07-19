import { MiniProgramTemplate } from "./types";

export const templates: MiniProgramTemplate[] = [
  {
    id: "todo",
    name: "我的待办清单 (Todo List)",
    icon: "CheckSquare",
    description: "功能完备的待办事项小程序，包含新建、勾选、删除、未完成/已完成分类统计以及本地操作日志。",
    files: {
      "app.json": JSON.stringify({
        "pages": [
          "pages/index/index",
          "pages/logs/logs"
        ],
        "window": {
          "navigationBarBackgroundColor": "#07C160",
          "navigationBarTextStyle": "white",
          "navigationBarTitleText": "极简待办"
        },
        "tabBar": {
          "color": "#7A7E83",
          "selectedColor": "#07C160",
          "backgroundColor": "#ffffff",
          "list": [
            {
              "pagePath": "pages/index/index",
              "text": "待办清单",
              "icon": "CheckSquare"
            },
            {
              "pagePath": "pages/logs/logs",
              "text": "运行日志",
              "icon": "ClipboardList"
            }
          ]
        }
      }, null, 2),
      "app.js": `App({
  onLaunch: function () {
    console.log('--- 待办小程序 Launch 成功 ---');
  }
})`,
      "app.wxss": `.container {
  padding: 30rpx;
  box-sizing: border-box;
  background-color: #f7f7f7;
  min-height: 100vh;
}
.title {
  font-size: 38rpx;
  font-weight: bold;
  color: #333333;
}`,
      "pages/index/index.json": JSON.stringify({
        "navigationBarTitleText": "我的日常待办"
      }, null, 2),
      "pages/index/index.wxml": `<view class="container">
  <view class="header">
    <text class="title">我的待办清单</text>
    <text class="subtitle">今日事今日毕，保持高效节奏</text>
  </view>

  <!-- 输入区域 -->
  <view class="input-section">
    <input class="todo-input" placeholder="添加一个新的任务..." value="{{inputValue}}" bindinput="onInputChange" />
    <button class="add-btn" bindtap="addTodo">添加</button>
  </view>

  <!-- 待办列表 -->
  <view class="list-section">
    <view class="section-title">进行中 ({{activeCount}})</view>
    <block wx:if="{{activeCount === 0}}">
      <view class="empty-tip">太棒了！所有任务均已完成</view>
    </block>
    <block wx:for="{{todos}}" wx:key="id">
      <view wx:if="{{!item.completed}}" class="todo-item">
        <view class="todo-text-group" bindtap="toggleTodo" data-id="{{item.id}}">
          <view class="checkbox"></view>
          <text class="todo-text">{{item.text}}</text>
        </view>
        <button class="delete-btn" bindtap="deleteTodo" data-id="{{item.id}}">删除</button>
      </view>
    </block>
  </view>

  <!-- 已完成列表 -->
  <view class="list-section completed-section">
    <view class="section-title">已完成 ({{completedCount}})</view>
    <block wx:if="{{completedCount === 0}}">
      <view class="empty-tip">还没有完成的任务，加油哦</view>
    </block>
    <block wx:for="{{todos}}" wx:key="id">
      <view wx:if="{{item.completed}}" class="todo-item completed">
        <view class="todo-text-group" bindtap="toggleTodo" data-id="{{item.id}}">
          <view class="checkbox checked">✓</view>
          <text class="todo-text line-through">{{item.text}}</text>
        </view>
        <button class="delete-btn" bindtap="deleteTodo" data-id="{{item.id}}">删除</button>
      </view>
    </block>
  </view>
</view>`,
      "pages/index/index.wxss": `.container {
  padding: 30rpx;
  background-color: #f7f7f7;
}
.header {
  margin-bottom: 35rpx;
}
.title {
  font-size: 44rpx;
  font-weight: bold;
  color: #111111;
  display: block;
}
.subtitle {
  font-size: 26rpx;
  color: #888888;
  margin-top: 8rpx;
  display: block;
}
.input-section {
  display: flex;
  margin-bottom: 35rpx;
}
.todo-input {
  flex: 1;
  background-color: #ffffff;
  border: 1rpx solid #e0e0e0;
  border-radius: 10rpx;
  padding: 20rpx;
  font-size: 28rpx;
  margin-right: 20rpx;
}
.add-btn {
  background-color: #07C160;
  color: #ffffff;
  font-size: 28rpx;
  padding: 20rpx 40rpx;
  border-radius: 10rpx;
  line-height: 1.5;
}
.list-section {
  background-color: #ffffff;
  border-radius: 16rpx;
  padding: 24rpx;
  margin-bottom: 30rpx;
  box-shadow: 0 4rpx 15rpx rgba(0, 0, 0, 0.03);
}
.section-title {
  font-size: 28rpx;
  font-weight: bold;
  color: #333333;
  margin-bottom: 20rpx;
  border-left: 8rpx solid #07C160;
  padding-left: 15rpx;
}
.empty-tip {
  font-size: 26rpx;
  color: #999999;
  text-align: center;
  padding: 40rpx 0;
}
.todo-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 24rpx 0;
  border-bottom: 1rpx solid #f2f2f2;
}
.todo-item:last-child {
  border-bottom: none;
}
.todo-text-group {
  display: flex;
  align-items: center;
  flex: 1;
}
.checkbox {
  width: 44rpx;
  height: 44rpx;
  border: 3rpx solid #cccccc;
  border-radius: 50%;
  margin-right: 20rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 24rpx;
  color: #ffffff;
  box-sizing: border-box;
}
.checkbox.checked {
  background-color: #07C160;
  border-color: #07C160;
}
.todo-text {
  font-size: 30rpx;
  color: #222222;
}
.todo-text.line-through {
  text-decoration: line-through;
  color: #999999;
}
.delete-btn {
  background-color: #ff4d4f;
  color: #ffffff;
  font-size: 24rpx;
  padding: 12rpx 24rpx;
  border-radius: 8rpx;
  line-height: 1.2;
}`,
      "pages/index/index.js": `Page({
  data: {
    inputValue: '',
    todos: [
      { id: 1, text: '学习微信小程序开发', completed: false },
      { id: 2, text: '使用 AI 可视化编辑器修改代码', completed: true },
      { id: 3, text: '发布小程序到微信平台', completed: false }
    ],
    activeCount: 2,
    completedCount: 1
  },
  onLoad: function() {
    console.log('Page loaded - Todo List');
    this.updateCounts();
  },
  onInputChange: function(e) {
    this.setData({
      inputValue: e.detail.value
    });
  },
  addTodo: function() {
    var text = this.data.inputValue.trim();
    if (!text) {
      wx.showToast({
        title: '任务内容不能为空',
        icon: 'none'
      });
      return;
    }
    var newTodo = {
      id: Date.now(),
      text: text,
      completed: false
    };
    var list = this.data.todos.concat(newTodo);
    this.setData({
      todos: list,
      inputValue: ''
    });
    this.updateCounts();
    wx.showToast({
      title: '添加成功',
      icon: 'success'
    });
    console.log('添加了待办任务: ' + text);
  },
  toggleTodo: function(e) {
    var id = e.currentTarget.dataset.id;
    var list = this.data.todos.map(function(item) {
      if (item.id == id) {
        item.completed = !item.completed;
      }
      return item;
    });
    this.setData({
      todos: list
    });
    this.updateCounts();
    console.log('切换了待办状态 ID: ' + id);
  },
  deleteTodo: function(e) {
    var id = e.currentTarget.dataset.id;
    var list = this.data.todos.filter(function(item) {
      return item.id != id;
    });
    this.setData({
      todos: list
    });
    this.updateCounts();
    wx.showToast({
      title: '已删除任务',
      icon: 'none'
    });
    console.log('删除了待办任务 ID: ' + id);
  },
  updateCounts: function() {
    var active = this.data.todos.filter(function(t) { return !t.completed; }).length;
    var completed = this.data.todos.filter(function(t) { return t.completed; }).length;
    this.setData({
      activeCount: active,
      completedCount: completed
    });
  }
})`,
      "pages/logs/logs.json": JSON.stringify({
        "navigationBarTitleText": "系统开发日志"
      }, null, 2),
      "pages/logs/logs.wxml": `<view class="container">
  <view class="header">
    <text class="title">操作日志记录</text>
    <text class="subtitle">记录你在微信小程序中的历史操作轨迹</text>
  </view>

  <view class="logs-card">
    <view class="logs-title">系统日志 (最新)</view>
    <view class="log-item">
      <text class="log-dot">•</text>
      <text class="log-time">10:30:15</text>
      <text class="log-msg">App 容器加载成功</text>
    </view>
    <view class="log-item">
      <text class="log-dot">•</text>
      <text class="log-time">10:30:16</text>
      <text class="log-msg">首页 pages/index/index 初始化 onload 触发</text>
    </view>
    <view class="log-item">
      <text class="log-dot">•</text>
      <text class="log-time">10:31:02</text>
      <text class="log-msg">本地缓存 WX_STORAGE 读取成功</text>
    </view>
  </view>

  <button class="clear-btn" bindtap="clearLogs">清空本地存储日志</button>
</view>`,
      "pages/logs/logs.wxss": `.container {
  padding: 30rpx;
  background-color: #f7f7f7;
}
.header {
  margin-bottom: 35rpx;
}
.title {
  font-size: 44rpx;
  font-weight: bold;
  color: #111111;
  display: block;
}
.subtitle {
  font-size: 26rpx;
  color: #888888;
  margin-top: 8rpx;
  display: block;
}
.logs-card {
  background-color: #ffffff;
  border-radius: 16rpx;
  padding: 30rpx;
  margin-bottom: 40rpx;
  box-shadow: 0 4rpx 15rpx rgba(0, 0, 0, 0.03);
}
.logs-title {
  font-size: 28rpx;
  font-weight: bold;
  color: #333333;
  margin-bottom: 24rpx;
  border-left: 8rpx solid #07C160;
  padding-left: 15rpx;
}
.log-item {
  display: flex;
  align-items: center;
  padding: 20rpx 0;
  border-bottom: 1rpx dashed #f0f0f0;
  font-size: 26rpx;
}
.log-item:last-child {
  border-bottom: none;
}
.log-dot {
  color: #07C160;
  margin-right: 15rpx;
  font-weight: bold;
}
.log-time {
  color: #888888;
  margin-right: 20rpx;
  font-family: monospace;
}
.log-msg {
  color: #555555;
  flex: 1;
}
.clear-btn {
  background-color: #ffffff;
  color: #ff4d4f;
  border: 1rpx solid #ffccc7;
  font-size: 28rpx;
  padding: 20rpx;
  border-radius: 10rpx;
  line-height: 1.5;
}`,
      "pages/logs/logs.js": `Page({
  onLoad: function() {
    console.log('Logs page loaded');
  },
  clearLogs: function() {
    wx.showToast({
      title: '日志清除成功',
      icon: 'success'
    });
    console.log('用户触发了清空本地日志');
  }
})`
    }
  },
  {
    id: "shop",
    name: "简约微信微商城 (Mini Shop)",
    icon: "ShoppingCart",
    description: "精美时尚的小程序网店模板。具有顶栏搜索、轮播图展位、分类标签导航、商品卡片列表、购物车数量修改以及结算逻辑。",
    files: {
      "app.json": JSON.stringify({
        "pages": [
          "pages/index/index",
          "pages/cart/cart"
        ],
        "window": {
          "navigationBarBackgroundColor": "#ff4d4f",
          "navigationBarTextStyle": "white",
          "navigationBarTitleText": "我的潮牌小店"
        },
        "tabBar": {
          "color": "#7A7E83",
          "selectedColor": "#ff4d4f",
          "backgroundColor": "#ffffff",
          "list": [
            {
              "pagePath": "pages/index/index",
              "text": "精选好物",
              "icon": "Store"
            },
            {
              "pagePath": "pages/cart/cart",
              "text": "购物车",
              "icon": "ShoppingCart"
            }
          ]
        }
      }, null, 2),
      "app.js": `App({
  onLaunch: function () {
    console.log('--- 潮牌小店商城启动完成 ---');
  }
})`,
      "app.wxss": `.container {
  background-color: #f8f8f8;
  min-height: 100vh;
  box-sizing: border-box;
}
.price {
  color: #ff4d4f;
  font-size: 32rpx;
  font-weight: bold;
}`,
      "pages/index/index.json": JSON.stringify({
        "navigationBarTitleText": "潮品热卖大促"
      }, null, 2),
      "pages/index/index.wxml": `<view class="container">
  <!-- 搜索栏 -->
  <view class="search-bar">
    <input class="search-input" placeholder="输入关键字搜索潮流好物..." value="{{searchQuery}}" bindinput="onSearchInput" />
    <button class="search-btn" bindtap="triggerSearch">搜索</button>
  </view>

  <!-- 热销轮播图广告展位 -->
  <view class="banner-box">
    <view class="banner-title">🔥 2026 夏季新品狂欢特惠</view>
    <view class="banner-desc">全场满199减50 | 限量抢购进行中</view>
  </view>

  <!-- 商品分类导航 -->
  <view class="category-grid">
    <view class="cat-item {{activeCat === 'all' ? 'active' : ''}}" bindtap="changeCat" data-cat="all">全部商品</view>
    <view class="cat-item {{activeCat === 'shoes' ? 'active' : ''}}" bindtap="changeCat" data-cat="shoes">潮鞋馆</view>
    <view class="cat-item {{activeCat === 'clothes' ? 'active' : ''}}" bindtap="changeCat" data-cat="clothes">服饰配</view>
    <view class="cat-item {{activeCat === 'bags' ? 'active' : ''}}" bindtap="changeCat" data-cat="bags">箱包类</view>
  </view>

  <!-- 商品列表 -->
  <view class="product-list">
    <block wx:for="{{filteredProducts}}" wx:key="id">
      <view class="product-card">
        <view class="prod-badge" wx:if="{{item.hot}}">HOT</view>
        <view class="product-img-placeholder">{{item.icon}}</view>
        <view class="product-info">
          <text class="product-title">{{item.name}}</text>
          <text class="product-desc">{{item.desc}}</text>
          <view class="product-bottom">
            <text class="price">¥{{item.price}}</text>
            <button class="buy-btn" bindtap="addToCart" data-id="{{item.id}}">加入购物车</button>
          </view>
        </view>
      </view>
    </block>
  </view>
</view>`,
      "pages/index/index.wxss": `.container {
  padding: 20rpx;
  background-color: #f6f6f6;
}
.search-bar {
  display: flex;
  margin-bottom: 24rpx;
}
.search-input {
  flex: 1;
  background-color: #ffffff;
  border-radius: 30rpx;
  padding: 15rpx 30rpx;
  font-size: 26rpx;
  border: 1rpx solid #e5e5e5;
  margin-right: 15rpx;
}
.search-btn {
  background-color: #ff4d4f;
  color: #ffffff;
  font-size: 26rpx;
  padding: 15rpx 30rpx;
  border-radius: 30rpx;
  line-height: 1.5;
}
.banner-box {
  background: linear-gradient(135deg, #ff4d4f, #ff7875);
  border-radius: 16rpx;
  padding: 40rpx 30rpx;
  color: #ffffff;
  margin-bottom: 30rpx;
  box-shadow: 0 4rpx 12rpx rgba(255, 77, 79, 0.2);
}
.banner-title {
  font-size: 34rpx;
  font-weight: bold;
}
.banner-desc {
  font-size: 24rpx;
  opacity: 0.9;
  margin-top: 10rpx;
}
.category-grid {
  display: flex;
  justify-content: space-between;
  margin-bottom: 30rpx;
  background-color: #ffffff;
  padding: 15rpx;
  border-radius: 12rpx;
}
.cat-item {
  font-size: 26rpx;
  color: #666666;
  padding: 10rpx 20rpx;
  border-radius: 20rpx;
}
.cat-item.active {
  background-color: #ff4d4f;
  color: #ffffff;
  font-weight: bold;
}
.product-list {
  display: flex;
  flex-direction: column;
  gap: 20rpx;
}
.product-card {
  display: flex;
  background-color: #ffffff;
  border-radius: 16rpx;
  padding: 20rpx;
  position: relative;
  box-shadow: 0 2rpx 8rpx rgba(0,0,0,0.02);
}
.prod-badge {
  position: absolute;
  top: 10rpx;
  left: 10rpx;
  background-color: #ff4d4f;
  color: #ffffff;
  font-size: 18rpx;
  padding: 4rpx 10rpx;
  border-radius: 6rpx;
  font-weight: bold;
  z-index: 5;
}
.product-img-placeholder {
  width: 160rpx;
  height: 160rpx;
  background-color: #fafafa;
  border-radius: 12rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 60rpx;
  margin-right: 20rpx;
  border: 1rpx solid #eeeeee;
}
.product-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
}
.product-title {
  font-size: 28rpx;
  font-weight: bold;
  color: #222222;
}
.product-desc {
  font-size: 22rpx;
  color: #999999;
  margin-top: 4rpx;
}
.product-bottom {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 15rpx;
}
.buy-btn {
  background-color: #ff4d4f;
  color: #ffffff;
  font-size: 22rpx;
  padding: 10rpx 20rpx;
  border-radius: 30rpx;
  line-height: 1.2;
}`,
      "pages/index/index.js": `Page({
  data: {
    searchQuery: '',
    activeCat: 'all',
    products: [
      { id: 1, name: '经典高帮极简帆布鞋', desc: '透气耐磨，黑白拼色，四季百搭潮人必备', price: 299, cat: 'shoes', icon: '👟', hot: true },
      { id: 2, name: '轻盈网孔缓震运动鞋', desc: '科技空气垫中底，轻量弹力编织面料', price: 499, cat: 'shoes', hot: false },
      { id: 3, name: '重磅微廓形重工落肩卫衣', desc: '400g精梳全棉，美式复古街头版型', price: 189, cat: 'clothes', hot: true },
      { id: 4, name: '多口袋防水机能双肩包', desc: '大容量仓室配置，尼龙防水抗撕裂面料', price: 259, cat: 'bags', hot: false }
    ],
    filteredProducts: []
  },
  onLoad: function() {
    console.log('Shop Homepage loaded');
    this.filterProducts();
  },
  onSearchInput: function(e) {
    this.setData({ searchQuery: e.detail.value });
    this.filterProducts();
  },
  changeCat: function(e) {
    var cat = e.currentTarget.dataset.cat;
    this.setData({ activeCat: cat });
    this.filterProducts();
  },
  filterProducts: function() {
    var cat = this.data.activeCat;
    var query = this.data.searchQuery.toLowerCase();
    var list = this.data.products.filter(function(item) {
      var matchCat = (cat === 'all' || item.cat === cat);
      var matchQuery = (!query || item.name.toLowerCase().indexOf(query) !== -1 || item.desc.toLowerCase().indexOf(query) !== -1);
      return matchCat && matchQuery;
    });
    this.setData({ filteredProducts: list });
  },
  triggerSearch: function() {
    this.filterProducts();
    wx.showToast({
      title: '已更新搜索结果',
      icon: 'none'
    });
  },
  addToCart: function(e) {
    var id = e.currentTarget.dataset.id;
    var found = this.data.products.find(function(item) { return item.id == id; });
    if (found) {
      // simulate adding to global cart
      var cartKey = 'WX_CART_ITEMS';
      var currentCart = wx.getStorageSync(cartKey) || [];
      var existing = currentCart.find(function(item) { return item.id == id; });
      if (existing) {
        existing.qty = (existing.qty || 1) + 1;
      } else {
        currentCart.push({ id: found.id, name: found.name, price: found.price, qty: 1, icon: found.icon });
      }
      wx.setStorageSync(cartKey, currentCart);
      wx.showToast({
        title: '已添加至购物车',
        icon: 'success'
      });
      console.log('添加商品到购物车: ' + found.name);
    }
  }
})`,
      "pages/cart/cart.json": JSON.stringify({
        "navigationBarTitleText": "我的购物车"
      }, null, 2),
      "pages/cart/cart.wxml": `<view class="container">
  <view class="cart-header">
    <text class="header-title">购物车管理</text>
    <text class="clear-cart-text" bindtap="clearCart">清空全部</text>
  </view>

  <block wx:if="{{cartList.length === 0}}">
    <view class="empty-cart">
      <view class="empty-cart-icon">🛒</view>
      <text class="empty-text">购物车空空如也，快去挑选心仪商品吧</text>
    </view>
  </block>
  
  <block wx:else>
    <view class="cart-list">
      <block wx:for="{{cartList}}" wx:key="id">
        <view class="cart-item">
          <view class="item-icon">{{item.icon}}</view>
          <view class="item-details">
            <text class="item-name">{{item.name}}</text>
            <view class="item-row">
              <text class="item-price">¥{{item.price}}</text>
              <view class="qty-control">
                <view class="qty-btn" bindtap="decreaseQty" data-id="{{item.id}}">-</view>
                <text class="qty-val">{{item.qty}}</text>
                <view class="qty-btn" bindtap="increaseQty" data-id="{{item.id}}">+</view>
              </view>
            </view>
          </view>
        </view>
      </block>
    </view>

    <!-- 结算底栏 -->
    <view class="checkout-footer">
      <view class="total-info">
        <text class="total-label">合计金额:</text>
        <text class="total-price">¥{{totalPrice}}</text>
      </view>
      <button class="checkout-btn" bindtap="triggerCheckout">立即结算 ({{totalCount}})</button>
    </view>
  </block>
</view>`,
      "pages/cart/cart.wxss": `.container {
  padding: 30rpx;
  background-color: #f7f7f7;
}
.cart-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 30rpx;
}
.header-title {
  font-size: 34rpx;
  font-weight: bold;
  color: #333333;
}
.clear-cart-text {
  font-size: 24rpx;
  color: #888888;
}
.empty-cart {
  padding: 100rpx 0;
  text-align: center;
}
.empty-cart-icon {
  font-size: 100rpx;
  margin-bottom: 30rpx;
}
.empty-text {
  font-size: 26rpx;
  color: #999999;
}
.cart-list {
  background-color: #ffffff;
  border-radius: 16rpx;
  padding: 20rpx;
  margin-bottom: 120rpx;
  box-shadow: 0 4rpx 12rpx rgba(0,0,0,0.02);
}
.cart-item {
  display: flex;
  align-items: center;
  padding: 20rpx 0;
  border-bottom: 1rpx solid #f2f2f2;
}
.cart-item:last-child {
  border-bottom: none;
}
.item-icon {
  font-size: 50rpx;
  margin-right: 20rpx;
}
.item-details {
  flex: 1;
}
.item-name {
  font-size: 28rpx;
  color: #222222;
  font-weight: 500;
  display: block;
  margin-bottom: 10rpx;
}
.item-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.item-price {
  font-size: 28rpx;
  color: #ff4d4f;
  font-weight: bold;
}
.qty-control {
  display: flex;
  align-items: center;
  border: 1rpx solid #dddddd;
  border-radius: 6rpx;
  overflow: hidden;
}
.qty-btn {
  width: 50rpx;
  height: 50rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: #fafafa;
  font-size: 28rpx;
}
.qty-val {
  padding: 0 20rpx;
  font-size: 24rpx;
}
.checkout-footer {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  background-color: #ffffff;
  padding: 24rpx 30rpx;
  display: flex;
  justify-content: space-between;
  align-items: center;
  border-top: 1rpx solid #eeeeee;
  box-shadow: 0 -4rpx 15rpx rgba(0,0,0,0.03);
}
.total-info {
  display: flex;
  align-items: center;
}
.total-label {
  font-size: 26rpx;
  color: #555555;
  margin-right: 10rpx;
}
.total-price {
  font-size: 36rpx;
  color: #ff4d4f;
  font-weight: bold;
}
.checkout-btn {
  background-color: #ff4d4f;
  color: #ffffff;
  font-size: 28rpx;
  padding: 20rpx 40rpx;
  border-radius: 40rpx;
  line-height: 1.5;
}`,
      "pages/cart/cart.js": `Page({
  data: {
    cartList: [],
    totalPrice: 0,
    totalCount: 0
  },
  onLoad: function() {
    this.refreshCart();
  },
  onShow: function() {
    this.refreshCart();
  },
  refreshCart: function() {
    var cart = wx.getStorageSync('WX_CART_ITEMS') || [];
    this.setData({ cartList: cart });
    this.calculateTotals();
  },
  calculateTotals: function() {
    var list = this.data.cartList;
    var price = 0;
    var count = 0;
    list.forEach(function(item) {
      price += item.price * item.qty;
      count += item.qty;
    });
    this.setData({
      totalPrice: price,
      totalCount: count
    });
  },
  increaseQty: function(e) {
    var id = e.currentTarget.dataset.id;
    var list = this.data.cartList.map(function(item) {
      if (item.id == id) {
        item.qty += 1;
      }
      return item;
    });
    wx.setStorageSync('WX_CART_ITEMS', list);
    this.refreshCart();
  },
  decreaseQty: function(e) {
    var id = e.currentTarget.dataset.id;
    var list = this.data.cartList.map(function(item) {
      if (item.id == id && item.qty > 1) {
        item.qty -= 1;
      }
      return item;
    });
    wx.setStorageSync('WX_CART_ITEMS', list);
    this.refreshCart();
  },
  clearCart: function() {
    wx.setStorageSync('WX_CART_ITEMS', []);
    this.refreshCart();
    wx.showToast({
      title: '购物车已清空',
      icon: 'success'
    });
    console.log('清空了购物车存储');
  },
  triggerCheckout: function() {
    var total = this.data.totalPrice;
    wx.showModal({
      title: '支付确认',
      content: '需要支付总额: ¥' + total + '，是否确认支付？',
      success: function(res) {
        wx.showToast({
          title: '支付完成！感谢支持',
          icon: 'success'
        });
        wx.setStorageSync('WX_CART_ITEMS', []);
        console.log('订单支付成功，金额: ¥' + total);
      }
    });
  }
})`
    }
  },
  {
    id: "weather",
    name: "AI 智能天气预报 (Weather AI)",
    icon: "CloudSun",
    description: "具有科技感的天气小程序，支持手动查询城市天气，能够根据天气状况、温度动态输出个性化‘AI穿衣出行建议建议’。",
    files: {
      "app.json": JSON.stringify({
        "pages": [
          "pages/index/index",
          "pages/about/about"
        ],
        "window": {
          "navigationBarBackgroundColor": "#1890ff",
          "navigationBarTextStyle": "white",
          "navigationBarTitleText": "AI 天气助手"
        },
        "tabBar": {
          "color": "#7A7E83",
          "selectedColor": "#1890ff",
          "backgroundColor": "#ffffff",
          "list": [
            {
              "pagePath": "pages/index/index",
              "text": "天气查询",
              "icon": "CloudSun"
            },
            {
              "pagePath": "pages/about/about",
              "text": "关于助手",
              "icon": "Info"
            }
          ]
        }
      }, null, 2),
      "app.js": `App({
  onLaunch: function () {
    console.log('--- 天气助理启动成功 ---');
  }
})`,
      "app.wxss": `.container {
  padding: 30rpx;
  background-color: #ebf6ff;
  min-height: 100vh;
  box-sizing: border-box;
}`,
      "pages/index/index.json": JSON.stringify({
        "navigationBarTitleText": "今日全国空气与天气"
      }, null, 2),
      "pages/index/index.wxml": `<view class="container">
  <!-- 城市输入区域 -->
  <view class="search-box">
    <input class="city-input" placeholder="输入你想查询的国内城市 (如北京)..." value="{{cityQuery}}" bindinput="onCityInput" />
    <button class="search-btn" bindtap="queryWeather">查询</button>
  </view>

  <!-- 当前核心天气看板 -->
  <view class="weather-dashboard">
    <view class="city-name">{{weatherInfo.city}}</view>
    <view class="temp-row">
      <text class="temperature">{{weatherInfo.temp}}</text>
      <text class="temp-unit">°C</text>
    </view>
    <view class="weather-status">
      <text class="status-icon">{{weatherInfo.icon}}</text>
      <text class="status-text">{{weatherInfo.condition}}</text>
    </view>
    <view class="grid-details">
      <view class="detail-item">
        <text class="det-val">{{weatherInfo.wind}}</text>
        <text class="det-lbl">风速风向</text>
      </view>
      <view class="detail-item">
        <text class="det-val">{{weatherInfo.humidity}}%</text>
        <text class="det-lbl">相对湿度</text>
      </view>
      <view class="detail-item">
        <text class="det-val">{{weatherInfo.aqi}}</text>
        <text class="det-lbl">AQI指数</text>
      </view>
    </view>
  </view>

  <!-- AI 推荐贴士卡片 -->
  <view class="ai-suggestion-box">
    <view class="ai-title">🤖 AI 智能生活出行建议</view>
    <view class="ai-content">{{weatherInfo.aiTip}}</view>
  </view>

  <!-- 3天预报 -->
  <view class="forecast-box">
    <view class="box-title">后续3天趋势预报</view>
    <block wx:for="{{weatherInfo.forecast}}" wx:key="day">
      <view class="forecast-row">
        <text class="f-day">{{item.day}}</text>
        <text class="f-icon">{{item.icon}}</text>
        <text class="f-cond">{{item.cond}}</text>
        <text class="f-temp">{{item.low}}°C ~ {{item.high}}°C</text>
      </view>
    </block>
  </view>
</view>`,
      "pages/index/index.wxss": `.container {
  padding: 30rpx;
  background: linear-gradient(to bottom, #dbeafe, #eff6ff);
}
.search-box {
  display: flex;
  margin-bottom: 30rpx;
}
.city-input {
  flex: 1;
  background-color: #ffffff;
  border-radius: 40rpx;
  padding: 15rpx 30rpx;
  font-size: 26rpx;
  border: 1rpx solid #cfe2fe;
  margin-right: 20rpx;
}
.search-btn {
  background-color: #1890ff;
  color: #ffffff;
  font-size: 26rpx;
  padding: 15rpx 35rpx;
  border-radius: 40rpx;
  line-height: 1.5;
}
.weather-dashboard {
  background: linear-gradient(135deg, #1890ff, #40a9ff);
  border-radius: 24rpx;
  padding: 40rpx;
  color: #ffffff;
  box-shadow: 0 10rpx 25rpx rgba(24, 144, 255, 0.2);
  margin-bottom: 30rpx;
  text-align: center;
}
.city-name {
  font-size: 40rpx;
  font-weight: bold;
}
.temp-row {
  display: inline-flex;
  align-items: flex-start;
  margin: 20rpx 0;
}
.temperature {
  font-size: 110rpx;
  font-weight: bold;
  line-height: 1;
}
.temp-unit {
  font-size: 36rpx;
  margin-top: 15rpx;
}
.weather-status {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 15rpx;
  font-size: 32rpx;
  margin-bottom: 30rpx;
}
.status-icon {
  font-size: 40rpx;
}
.grid-details {
  display: flex;
  justify-content: space-between;
  border-top: 1rpx solid rgba(255,255,255,0.2);
  padding-top: 24rpx;
}
.detail-item {
  flex: 1;
  display: flex;
  flex-direction: column;
}
.det-val {
  font-size: 28rpx;
  font-weight: bold;
}
.det-lbl {
  font-size: 20rpx;
  opacity: 0.8;
  margin-top: 6rpx;
}
.ai-suggestion-box {
  background-color: #ffffff;
  border-radius: 16rpx;
  padding: 24rpx;
  margin-bottom: 30rpx;
  border: 1rpx solid #e0f2fe;
  box-shadow: 0 4rpx 12rpx rgba(0,0,0,0.01);
}
.ai-title {
  font-size: 28rpx;
  font-weight: bold;
  color: #1e3a8a;
  margin-bottom: 12rpx;
}
.ai-content {
  font-size: 25rpx;
  color: #3b82f6;
  line-height: 1.6;
}
.forecast-box {
  background-color: #ffffff;
  border-radius: 16rpx;
  padding: 24rpx;
  box-shadow: 0 4rpx 12rpx rgba(0,0,0,0.01);
}
.box-title {
  font-size: 26rpx;
  font-weight: bold;
  color: #333333;
  margin-bottom: 20rpx;
}
.forecast-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 15rpx 0;
  border-bottom: 1rpx solid #f3f4f6;
  font-size: 26rpx;
}
.forecast-row:last-child {
  border-bottom: none;
}
.f-day {
  color: #666666;
  width: 120rpx;
}
.f-icon {
  font-size: 32rpx;
}
.f-cond {
  color: #333333;
  flex: 1;
  margin-left: 15rpx;
}
.f-temp {
  color: #888888;
  font-family: monospace;
}`,
      "pages/index/index.js": `Page({
  data: {
    cityQuery: '',
    weatherData: {
      '北京': { city: '北京', temp: 28, condition: '晴朗无云', icon: '☀️', wind: '微风2级', humidity: 45, aqi: 48, aiTip: '今日北京阳光充沛，紫外线较强，请注意防晒并多补充水分。适宜穿着短袖T恤与轻便短裤。', forecast: [
        { day: '明天', cond: '多云', icon: '⛅', low: 22, high: 29 },
        { day: '后天', cond: '雷阵雨', icon: '⛈️', low: 19, high: 26 },
        { day: '大后天', cond: '多云转晴', icon: '☀️', low: 20, high: 30 }
      ]},
      '上海': { city: '上海', temp: 32, condition: '多云偏热', icon: '⛅', wind: '东南风3级', humidity: 75, aqi: 62, aiTip: '上海天气较湿热，体感温度偏高，建议身穿吸汗透气的棉麻衬衫。出门建议带一把晴雨伞。', forecast: [
        { day: '明天', cond: '多云', icon: '⛅', low: 26, high: 33 },
        { day: '后天', cond: '小雨', icon: '🌧️', low: 24, high: 30 },
        { day: '大后天', cond: '晴', icon: '☀️', low: 26, high: 34 }
      ]},
      '广州': { city: '广州', temp: 34, condition: '大雨连绵', icon: '🌧️', wind: '南风2级', humidity: 90, aqi: 30, aiTip: '广州今日有大雨，空气潮湿，请密切留意降雨防洪提示。出门必须携带雨具，建议穿凉鞋防滑。', forecast: [
        { day: '明天', cond: '中雨', icon: '🌧️', low: 26, high: 31 },
        { day: '后天', cond: '多云', icon: '⛅', low: 27, high: 33 },
        { day: '大后天', cond: '阵雨', icon: '🌧️', low: 25, high: 32 }
      ]}
    },
    weatherInfo: {
      city: '深圳',
      temp: 30,
      condition: '多云转晴',
      icon: '⛅',
      wind: '东风3级',
      humidity: 60,
      aqi: 35,
      aiTip: '今日深圳天气温和宜人，体感适宜。AI推荐穿着透气卫衣。下午可进行户外露营或慢跑。',
      forecast: [
        { day: '明天', cond: '大晴天', icon: '☀️', low: 23, high: 31 },
        { day: '后天', cond: '多云', icon: '⛅', low: 24, high: 29 },
        { day: '大后天', cond: '阴天', icon: '☁️', low: 22, high: 28 }
      ]
    }
  },
  onLoad: function() {
    console.log('AI Weather Screen initialized.');
  },
  onCityInput: function(e) {
    this.setData({ cityQuery: e.detail.value });
  },
  queryWeather: function() {
    var query = this.data.cityQuery.trim();
    if (!query) {
      wx.showToast({ title: '请输入城市名称', icon: 'none' });
      return;
    }
    
    var info = this.data.weatherData[query];
    if (info) {
      this.setData({ weatherInfo: info });
      wx.showToast({ title: '查询成功', icon: 'success' });
      console.log('查询天气城市成功: ' + query);
    } else {
      // simulate generic response for newly typed city
      var generic = {
        city: query,
        temp: Math.floor(Math.random() * 15) + 18,
        condition: '晴转多云',
        icon: '⛅',
        wind: '西北风微风',
        humidity: Math.floor(Math.random() * 40) + 40,
        aqi: Math.floor(Math.random() * 80) + 20,
        aiTip: '根据智能分析，' + query + '今日局部有轻云，早晚温差明显，请准备一件轻薄外套。白天宜人舒适。',
        forecast: [
          { day: '明天', cond: '晴朗', icon: '☀️', low: 18, high: 28 },
          { day: '后天', cond: '阴天', icon: '☁️', low: 17, high: 25 },
          { day: '大后天', cond: '小雨', icon: '🌧️', low: 15, high: 22 }
        ]
      };
      this.setData({ weatherInfo: generic });
      wx.showToast({ title: 'AI 虚拟推算成功', icon: 'success' });
      console.log('推算未知城市天气数据: ' + query);
    }
  }
})`
    }
  },
  {
    id: "card",
    name: "高管/独立开发者微名片 (My Portfolio Card)",
    icon: "UserCheck",
    description: "炫酷的个人电子名片小程序，用于微信转发、展示核心履历、社交主页链接，并有呼叫手机、一键保存电话的功能。",
    files: {
      "app.json": JSON.stringify({
        "pages": [
          "pages/index/index"
        ],
        "window": {
          "navigationBarBackgroundColor": "#0f172a",
          "navigationBarTextStyle": "white",
          "navigationBarTitleText": "开发者的电子名片"
        }
      }, null, 2),
      "app.js": `App({
  onLaunch: function () {
    console.log('--- 电子名片小程序载入完毕 ---');
  }
})`,
      "app.wxss": `.container {
  padding: 30rpx;
  background-color: #0f172a;
  min-height: 100vh;
  box-sizing: border-box;
  color: #f8fafc;
}`,
      "pages/index/index.json": JSON.stringify({
        "navigationBarTitleText": "欢迎交换名片"
      }, null, 2),
      "pages/index/index.wxml": `<view class="container">
  <!-- 个人卡片 -->
  <view class="card">
    <view class="avatar-box">👨‍💻</view>
    <view class="main-info">
      <text class="name">{{profile.name}}</text>
      <text class="title">{{profile.title}}</text>
    </view>
    <view class="tags-row">
      <text class="tag">AI 开发</text>
      <text class="tag">全栈架构</text>
      <text class="tag">出海独立创作者</text>
    </view>
  </view>

  <!-- 详细履历 -->
  <view class="bio-section">
    <view class="section-header">🔍 关于我</view>
    <view class="bio-content">{{profile.bio}}</view>
  </view>

  <!-- 互动联系渠道 -->
  <view class="contact-section">
    <view class="section-header">📞 联系渠道</view>
    
    <view class="contact-item" bindtap="callPhone">
      <text class="c-label">联系电话</text>
      <text class="c-value">{{profile.phone}} (可点击拨打)</text>
    </view>

    <view class="contact-item" bindtap="copyWechat">
      <text class="c-label">微信号</text>
      <text class="c-value">{{profile.wechat}} (点击复制)</text>
    </view>

    <view class="contact-item" bindtap="showAddress">
      <text class="c-label">办公地址</text>
      <text class="c-value">{{profile.address}}</text>
    </view>
  </view>

  <button class="save-btn" bindtap="saveContact">一键保存至手机通讯录</button>
</view>`,
      "pages/index/index.wxss": `.container {
  padding: 30rpx;
  background-color: #0f172a;
  color: #f8fafc;
}
.card {
  background: linear-gradient(135deg, #1e293b, #334155);
  border-radius: 24rpx;
  padding: 40rpx;
  margin-bottom: 30rpx;
  box-shadow: 0 8rpx 30rpx rgba(0, 0, 0, 0.3);
  text-align: center;
  border: 1rpx solid #475569;
}
.avatar-box {
  width: 140rpx;
  height: 140rpx;
  background-color: #475569;
  font-size: 70rpx;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto 20rpx;
  border: 4rpx solid #38bdf8;
}
.name {
  font-size: 40rpx;
  font-weight: bold;
  color: #ffffff;
  display: block;
}
.title {
  font-size: 26rpx;
  color: #38bdf8;
  margin-top: 6rpx;
  display: block;
}
.tags-row {
  display: flex;
  justify-content: center;
  gap: 12rpx;
  margin-top: 24rpx;
  flex-wrap: wrap;
}
.tag {
  font-size: 20rpx;
  background-color: #0f172a;
  color: #94a3b8;
  padding: 6rpx 16rpx;
  border-radius: 20rpx;
  border: 1rpx solid #334155;
}
.bio-section {
  background-color: #1e293b;
  border-radius: 16rpx;
  padding: 30rpx;
  margin-bottom: 30rpx;
  border: 1rpx solid #334155;
}
.section-header {
  font-size: 28rpx;
  font-weight: bold;
  color: #38bdf8;
  margin-bottom: 15rpx;
}
.bio-content {
  font-size: 25rpx;
  color: #cbd5e1;
  line-height: 1.6;
}
.contact-section {
  background-color: #1e293b;
  border-radius: 16rpx;
  padding: 30rpx;
  margin-bottom: 40rpx;
  border: 1rpx solid #334155;
}
.contact-item {
  display: flex;
  flex-direction: column;
  padding: 15rpx 0;
  border-bottom: 1rpx solid #334155;
}
.contact-item:last-child {
  border-bottom: none;
}
.c-label {
  font-size: 22rpx;
  color: #64748b;
}
.c-value {
  font-size: 26rpx;
  color: #f1f5f9;
  margin-top: 4rpx;
}
.save-btn {
  background-color: #38bdf8;
  color: #0f172a;
  font-weight: bold;
  font-size: 28rpx;
  padding: 20rpx;
  border-radius: 12rpx;
  line-height: 1.5;
  box-shadow: 0 4rpx 15rpx rgba(56, 189, 248, 0.3);
}`,
      "pages/index/index.js": `Page({
  data: {
    profile: {
      name: '张小帅 (AI Engine Tech)',
      title: '首席 AI 应用全栈架构师 & 独立开发者',
      bio: '致力于将最尖端的大型语言模型技术（LLM）与微信小程序生态、商业SAAS平台完美融合。主导过日活跃百万级的小程序开发，热衷于分享优雅、实用的技术架构。',
      phone: '138-0000-0000',
      wechat: 'ai_engineer_shuaige',
      address: '北京市中关村科技园前沿科技创新大厦 A 座 12 层'
    }
  },
  onLoad: function() {
    console.log('Portfolio page loaded');
  },
  callPhone: function() {
    var phone = this.data.profile.phone;
    wx.showModal({
      title: '拨号提示',
      content: '是否拨打虚拟手机号: ' + phone,
      success: function() {
        wx.showToast({ title: '已启动虚拟呼叫', icon: 'success' });
        console.log('用户呼叫了手机号码: ' + phone);
      }
    });
  },
  copyWechat: function() {
    var wechat = this.data.profile.wechat;
    wx.showToast({ title: '已复制微信号到剪贴板', icon: 'success' });
    console.log('用户复制了微信号: ' + wechat);
  },
  showAddress: function() {
    wx.showToast({ title: '已标记坐标', icon: 'success' });
    console.log('显示办公地图坐标');
  },
  saveContact: function() {
    wx.showToast({ title: '联系人保存成功', icon: 'success' });
    console.log('一键保存联系人至本地通讯录');
  }
})`
    }
  }
];
