/**
 * Edit Group Modal Component
 */
import { Modal, Form, Input, message } from 'antd';
import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import type { Group, UpdateGroupRequest } from '@attendance/shared';
import { useGroupStore } from '../../stores/groupStore';

interface EditGroupModalProps {
  open: boolean;
  group: Group | null;
  onCancel: () => void;
  onSuccess: () => void;
}

export const EditGroupModal: React.FC<EditGroupModalProps> = ({
  open,
  group,
  onCancel,
  onSuccess,
}) => {
  const { t } = useTranslation('group');
  const [form] = Form.useForm();
  const [submitting, setSubmitting] = useState(false);
  const updateGroup = useGroupStore((state) => state.updateGroup);

  useEffect(() => {
    if (open && group) {
      form.setFieldsValue({
        name: group.name,
        description: group.description,
      });
    }
  }, [open, group, form]);

  const handleSubmit = async () => {
    if (!group) return;

    try {
      const values = await form.validateFields();
      setSubmitting(true);

      const updateData: UpdateGroupRequest = {
        name: values.name,
        description: values.description || null,
      };

      await updateGroup(group.id, updateData);
      message.success(t('更新分组成功'));
      form.resetFields();
      onSuccess();
    } catch (error: any) {
      if (error.errorFields) {
        // Form validation error
        return;
      }
      message.error(error.message || t('更新分组失败'));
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
      title={t('编辑分组')}
      open={open}
      onOk={handleSubmit}
      onCancel={handleCancel}
      confirmLoading={submitting}
      okText={t('保存')}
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

