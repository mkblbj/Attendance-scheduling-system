/**
 * Edit User Modal Component
 */
import { Modal, Form, Input, Radio, Switch, message } from 'antd';
import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { UserRole, type User, type UpdateUserRequest } from '@attendance/shared';
import { useUserStore } from '../../stores/userStore';

interface EditUserModalProps {
  open: boolean;
  user: User | null;
  onCancel: () => void;
  onSuccess: () => void;
}

export const EditUserModal: React.FC<EditUserModalProps> = ({
  open,
  user,
  onCancel,
  onSuccess,
}) => {
  const { t } = useTranslation('user');
  const [form] = Form.useForm();
  const [submitting, setSubmitting] = useState(false);
  const updateUser = useUserStore((state) => state.updateUser);

  useEffect(() => {
    if (open && user) {
      form.setFieldsValue({
        username: user.username,
        full_name: user.full_name,
        email: user.email,
        phone: user.phone,
        role: user.role,
        is_active: user.is_active,
      });
    }
  }, [open, user, form]);

  const handleSubmit = async () => {
    if (!user) return;

    try {
      const values = await form.validateFields();
      setSubmitting(true);

      const updateData: UpdateUserRequest = {
        full_name: values.full_name,
        email: values.email,
        phone: values.phone,
        role: values.role,
        is_active: values.is_active,
      };

      // Only include password if it was provided
      if (values.password) {
        updateData.password = values.password;
      }

      await updateUser(user.id, updateData);
      message.success(t('更新用户成功'));
      form.resetFields();
      onSuccess();
    } catch (error: any) {
      if (error.errorFields) {
        // Form validation error
        return;
      }
      message.error(error.message || t('更新用户失败'));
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
      title={t('编辑员工')}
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
        >
          <Input disabled />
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
          extra={t('留空表示不修改密码')}
          rules={[
            { min: 8, message: t('密码至少8个字符') },
          ]}
        >
          <Input.Password placeholder={t('留空表示不修改')} />
        </Form.Item>

        <Form.Item
          name="confirmPassword"
          label={t('确认密码')}
          dependencies={['password']}
          rules={[
            ({ getFieldValue }) => ({
              validator(_, value) {
                const password = getFieldValue('password');
                if (!password || !value || password === value) {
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
          rules={[{ required: true, message: t('请选择角色') }]}
        >
          <Radio.Group>
            <Radio value={UserRole.ADMIN}>{t('管理员')}</Radio>
            <Radio value={UserRole.STAFF}>{t('员工')}</Radio>
          </Radio.Group>
        </Form.Item>

        <Form.Item
          name="is_active"
          label={t('状态')}
          valuePropName="checked"
        >
          <Switch
            checkedChildren={t('启用')}
            unCheckedChildren={t('禁用')}
          />
        </Form.Item>
      </Form>
    </Modal>
  );
};

