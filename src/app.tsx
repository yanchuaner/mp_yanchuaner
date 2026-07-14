import { Component, PropsWithChildren } from 'react'
import { initializeAuth } from '@/hooks/useAuth'
import './app.css'
import './app.scss'

class App extends Component<PropsWithChildren> {
  componentDidMount() {
    void initializeAuth()
  }

  // 对应 onShow
  componentDidShow() {}

  // 对应 onHide
  componentDidHide() {}

  // 对应 onError
  componentCatchError(err: Error) {
    console.error('[App] 全局错误:', err)
  }

  render() {
    return this.props.children
  }
}

export default App
