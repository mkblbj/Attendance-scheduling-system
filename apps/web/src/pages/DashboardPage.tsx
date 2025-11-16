import React from 'react';
import { Card, Row, Col, Statistic, Typography, Space, Button, Tag } from 'antd';
import {
  UserOutlined,
  ClockCircleOutlined,
  CalendarOutlined,
  TeamOutlined,
  CheckCircleOutlined,
  CloseCircleOutlined,
} from '@ant-design/icons';
import { useAuthStore } from '@/stores/authStore';
import { useTranslation } from 'react-i18next';
import { UserRole } from '@attendance/shared';

const { Title, Text, Paragraph } = Typography;

export const DashboardPage: React.FC = () => {
  const { user } = useAuthStore();
  const { t } = useTranslation();

  return (
    <div>
      <Space direction="vertical" size="large" style={{ width: '100%' }}>
        {/* Welcome Section */}
        <Card>
          <Space direction="vertical">
            <Space>
              <UserOutlined style={{ fontSize: 24 }} />
              <div>
                <Title level={3} style={{ margin: 0 }}>
                  {t('欢迎回来')}, {user?.full_name || user?.username}!
                </Title>
                <Text type="secondary">
                  {user?.email} • 
                  <Tag color={user?.role === UserRole.ADMIN ? 'red' : 'blue'} style={{ marginLeft: 8 }}>
                    {user?.role}
                  </Tag>
                </Text>
              </div>
            </Space>
          </Space>
        </Card>

        {/* Statistics Cards */}
        <Row gutter={[16, 16]}>
          <Col xs={24} sm={12} lg={6}>
            <Card>
              <Statistic
                title={t('今日考勤')}
                value={0}
                prefix={<CheckCircleOutlined />}
                suffix="/ 0"
                valueStyle={{ color: '#3f8600' }}
              />
            </Card>
          </Col>
          <Col xs={24} sm={12} lg={6}>
            <Card>
              <Statistic
                title={t('本周排班')}
                value={0}
                prefix={<CalendarOutlined />}
                suffix={t('本周排班')}
              />
            </Card>
          </Col>
          <Col xs={24} sm={12} lg={6}>
            <Card>
              <Statistic
                title={t('我的团队')}
                value={0}
                prefix={<TeamOutlined />}
                suffix={t('人')}
              />
            </Card>
          </Col>
          <Col xs={24} sm={12} lg={6}>
            <Card>
              <Statistic
                title={t('工作时长')}
                value={0}
                prefix={<ClockCircleOutlined />}
                suffix={t('小时')}
              />
            </Card>
          </Col>
        </Row>

        {/* Quick Actions */}
        <Card title={t('快捷操作')}>
          <Space wrap>
            <Button type="primary" icon={<CheckCircleOutlined />} size="large">
              {t('签到')}
            </Button>
            <Button icon={<CloseCircleOutlined />} size="large">
              {t('签退')}
            </Button>
            <Button icon={<CalendarOutlined />} size="large">
              {t('查看排班')}
            </Button>
          </Space>
        </Card>

        {/* Info Section */}
        <Card>
          <Paragraph type="secondary">
            这是您的工作台。您可以在这里查看今日考勤、本周排班等信息。
          </Paragraph>
          <Paragraph type="secondary">
            使用左侧菜单导航到不同的功能模块。
          </Paragraph>
        </Card>
      </Space>
    </div>
  );
};
