import { Text, View } from '@tarojs/components'
import './privacy.scss'

export default function PrivacyPage() {
  return (
    <View className='privacy-page'>
      <Text className='privacy-title'>燕中校友汇隐私说明</Text>
      <Text className='privacy-lead'>
        本项目由燕中校友汇项目团队公益运营，仅处理提供登录、身份认证、个人资料和活动服务所需的信息。
      </Text>

      <View className='privacy-section'>
        <Text className='section-title'>我们处理的信息</Text>
        <Text className='section-text'>
          微信 OpenID 仅用于关联账号和维持登录；姓名、毕业年份、班级或教师职位用于人工身份认证。城市、高校、专业、行业和联系方式均为选填，用于完善个人资料或完成活动报名。
        </Text>
      </View>

      <View className='privacy-section'>
        <Text className='section-title'>信息可见性</Text>
        <Text className='section-text'>
          联系方式默认仅自己可见。只有你主动选择“认证用户可见”后，平台才会向已认证用户提供。管理员仅在身份审核、活动服务、账号支持和安全处置所必需的范围内访问信息。
        </Text>
      </View>

      <View className='privacy-section'>
        <Text className='section-title'>安全与留存</Text>
        <Text className='section-text'>
          数据存储在项目服务器并纳入受控备份。为保障安全和追溯关键操作，审计记录与备份仅保留必要的最小信息，不用于无关用途。
        </Text>
      </View>

      <View className='privacy-section'>
        <Text className='section-title'>账号注销</Text>
        <Text className='section-text'>
          你可在“我的”页面申请注销。注销后，账号及业务资料将删除或去标识化；依法或为安全审计必须保留的最小记录会继续受限保存。
        </Text>
      </View>

      <View className='privacy-section'>
        <Text className='section-title'>联系我们</Text>
        <Text className='section-text'>
          如需查询、更正或删除信息，或对隐私处理有疑问，请通过微信公众号“燕中校友汇”联系项目团队。
        </Text>
      </View>
    </View>
  )
}
