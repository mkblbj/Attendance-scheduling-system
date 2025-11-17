/**
 * Create User Modal Component
 */
import { Modal, Form, Input, Radio, message } from 'antd';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { UserRole, type CreateUserRequest } from '@attendance/shared';
import { useUserStore } from '../../stores/userStore';

interface CreateUserModalProps {
  open: boolean;
  onCancel: () => void;
  onSuccess: () => void;
}

export const CreateUserModal: React.FC<CreateUserModalProps> = ({
  open,
  onCancel,
  onSuccess,
}) => {
  const { t } = useTranslation('user');
  const [form] = Form.useForm();
  const [submitting, setSubmitting] = useState(false);
  const createUser = useUserStore((state) => state.createUser);

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      setSubmitting(true);

      const userData: CreateUserRequest = {
        username: values.username,
        email: values.email,
        password: values.password,
        full_name: values.full_name,
        phone: values.phone,
        role: values.role,
      };

      await createUser(userData);
      message.success(t('创建用户成功'));
      form.resetFields();
      onSuccess();
    } catch (error: any) {
      if (error.errorFields) {
        // Form validation error
        return;
      }
      message.error(error.message || t('创建用户失败'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleCancel = () => {
    form.resetFields();
    onCancel();
  };

  return (
    <Modal
      title={t('添加员工')}
      open={open}
      onOk={handleSubmit}
      onCancel={handleCancel}
      confirmLoading={submitting}
      okText={t('提交')}
      cancelText={t('取消')}
      width={600}
      destroyOnClose
    >
      <Form
        form={form}
        layout="vertical"
        autoComplete="off"
      >
        <Form.Item
          name="username"
          label={t('用户名')}
          rules={[
            { required: true, message: t('请输入用户名') },
            { min: 3, max: 50, message: t('用户名长度为3-50个字符') },
            { pattern: /^[a-zA-Z0-9_]+$/, message: t('只允许字母、数字和下划线') },
          ]}
        >
          <Input placeholder={t('请输入用户名')} />
        </Form.Item>

        <Form.Item
          name="full_name"
          label={t('姓名')}
          rules={[
            { required: true, message: t('请输入姓名') },
            { max: 100, message: t('姓名不能超过100个字符') },
          ]}
        >
          <Input placeholder={t('请输入姓名')} />
        </Form.Item>

        <Form.Item
          name="email"
          label={t('邮箱')}
          rules={[
            { required: true, message: t('请输入邮箱') },
            { type: 'email', message: t('邮箱格式不正确') },
          ]}
        >
          <Input placeholder={t('请输入邮箱')} />
        </Form.Item>

        <Form.Item
          name="phone"
          label={t('电话')}
          rules={[
            { pattern: /^[0-9+\-\s]+$/, message: t('电话号码格式不正确') },
          ]}
        >
          <Input placeholder={t('请输入电话号码')} />
        </Form.Item>

        <Form.Item
          name="password"
          label={t('密码')}
          rules={[
            { required: true, message: t('请输入密码') },
            { min: 8, message: t('密码至少8个字符') },
          ]}
        >
          <Input.Password placeholder={t('请输入密码')} />
        </Form.Item>

        <Form.Item
          name="confirmPassword"
          label={t('确认密码')}
          dependencies={['password']}
          rules={[
            { required: true, message: t('请再次输入密码') },
            ({ getFieldValue }) => ({
              validator(_, value) {
                if (!value || getFieldValue('password') === value) {
                  return Promise.resolve();
                }
                return Promise.reject(new Error(t('两次输入的密码不一致')));
              },
            }),
          ]}
        >
          <Input.Password placeholder={t('请再次输入密码')} />
        </Form.Item>

        <Form.Item
          name="role"
          label={t('角色')}
          initialValue={UserRole.STAFF}
          rules={[{ required: true, message: t('请选择角色') }]}
        >
          <Radio.Group>
            <Radio value={UserRole.ADMIN}>{t('管理员')}</Radio>
            <Radio value={UserRole.STAFF}>{t('员工')}</Radio>
          </Radio.Group>
        </Form.Item>
      </Form>
    </Modal>
  );
};

