/**
 * Create Group Modal Component
 */
import { Modal, Form, Input, message } from 'antd';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { CreateGroupRequest } from '@attendance/shared';
import { useGroupStore } from '../../stores/groupStore';

interface CreateGroupModalProps {
  open: boolean;
  onCancel: () => void;
  onSuccess: () => void;
}

export const CreateGroupModal: React.FC<CreateGroupModalProps> = ({
  open,
  onCancel,
  onSuccess,
}) => {
  const { t } = useTranslation('group');
  const [form] = Form.useForm();
  const [submitting, setSubmitting] = useState(false);
  const createGroup = useGroupStore((state) => state.createGroup);

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      setSubmitting(true);

      const groupData: CreateGroupRequest = {
        name: values.name,
        description: values.description || null,
      };

      await createGroup(groupData);
      message.success(t('创建分组成功'));
      form.resetFields();
      onSuccess();
    } catch (error: any) {
      if (error.errorFields) {
        // Form validation error
        return;
      }
      message.error(error.message || t('创建分组失败'));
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
      title={t('添加分组')}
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
          name="name"
          label={t('分组名称')}
          rules={[
            { required: true, message: t('分组名称不能为空') },
            { max: 100, message: t('分组名称长度为1-100个字符') },
          ]}
        >
          <Input placeholder={t('请输入分组名称')} />
        </Form.Item>

        <Form.Item
          name="description"
          label={t('描述')}
          rules={[
            { max: 500, message: t('描述不能超过500个字符') },
          ]}
        >
          <Input.TextArea
            placeholder={t('请输入描述')}
            rows={4}
          />
        </Form.Item>
      </Form>
    </Modal>
  );
};

