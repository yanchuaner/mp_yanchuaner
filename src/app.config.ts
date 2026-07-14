export default defineAppConfig({
  pages: [
    'pages/index/index',
    'pages/news/news',
    'pages/news-detail/news-detail',
    'pages/login/login',
    'pages/privacy/privacy',
    'pages/events/events',
    'pages/event-detail/event-detail',
    'pages/registrations/registrations',
    'pages/mine/mine',
    'pages/verification/verification',
    'pages/profile/profile',
  ],
  window: {
    backgroundTextStyle: 'light',
    navigationBarBackgroundColor: '#172554',
    navigationBarTitleText: '燕中校友汇',
    navigationBarTextStyle: 'white',
  },
  tabBar: {
    color: '#999999',
    selectedColor: '#3656B0',
    backgroundColor: '#FFFFFF',
    borderStyle: 'black',
    list: [
      {
        pagePath: 'pages/index/index',
        text: '首页',
      },
      {
        pagePath: 'pages/events/events',
        text: '活动',
      },
      {
        pagePath: 'pages/mine/mine',
        text: '我的',
      },
    ],
  },
})
