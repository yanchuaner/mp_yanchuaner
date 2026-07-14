import { View, Text } from '@tarojs/components'
import Card from '@/components/Card'
import './directory.scss'

export default function DirectoryPage() {
  return (
    <View className='directory-page'>
      <Card>
        <Text className='text-brand-fg text-xl font-semibold'>
          校友通讯录
        </Text>
        <Text className='text-gray-400 mt-2'>
          搜索和浏览校友信息
        </Text>
      </Card>
    </View>
  )
}
