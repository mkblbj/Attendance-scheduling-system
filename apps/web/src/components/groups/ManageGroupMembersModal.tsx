/**
 * Manage Group Members Modal Component
 */
import { Modal, Transfer, message } from 'antd';
import type { TransferProps } from 'antd';
import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import type { Group, User } from '@attendance/shared';
import { useGroupStore } from '../../stores/groupStore';
import { useUserStore } from '../../stores/userStore';

interface ManageGroupMembersModalProps {
  open: boolean;
  group: Group | null;
  onCancel: () => void;
  onSuccess: () => void;
}

interface TransferItem {
  key: string;
  title: string;
  description: string;
}

export const ManageGroupMembersModal: React.FC<ManageGroupMembersModalProps> = ({
  open,
  group,
  onCancel,
  onSuccess,
}) => {
  const { t } = useTranslation('group');
  const [submitting, setSubmitting] = useState(false);
  const [targetKeys, setTargetKeys] = useState<string[]>([]);
  const [dataSource, setDataSource] = useState<TransferItem[]>([]);

  const { currentGroup, fetchGroupById, addMembersToGroup, removeMembersFromGroup } = useGroupStore();
  const { users, fetchUsers } = useUserStore();

  // Load group details and all users when modal opens
  useEffect(() => {
    if (open && group) {
      // Fetch group with members
      fetchGroupById(group.id);
      // Fetch all users (backend max limit is now 1000)
      fetchUsers({ skip: 0, limit: 1000 });
    }
  }, [open, group, fetchGroupById, fetchUsers]);

  // Update data source and target keys when data is loaded
  useEffect(() => {
    if (currentGroup && users.length > 0) {
      // Create data source from all users
      const items: TransferItem[] = users.map((user: User) => ({
        key: user.id,
        title: user.full_name,
        description: `${user.username} (${user.email})`,
      }));
      setDataSource(items);

      // Set target keys (current members)
      const memberIds = currentGroup.users.map((user) => user.id);
      setTargetKeys(memberIds);
    }
  }, [currentGroup, users]);

  const handleChange: TransferProps['onChange'] = (newTargetKeys) => {
    setTargetKeys(newTargetKeys as string[]);
  };

  const handleSubmit = async () => {
    if (!group || !currentGroup) return;

    try {
      setSubmitting(true);

      const currentMemberIds = currentGroup.users.map((user) => user.id);
      const newMemberIds = targetKeys;

      // Calculate users to add and remove
      const toAdd = newMemberIds.filter((id) => !currentMemberIds.includes(id));
      const toRemove = currentMemberIds.filter((id) => !newMemberIds.includes(id));

      // Add members
      if (toAdd.length > 0) {
        await addMembersToGroup(group.id, toAdd);
      }

      // Remove members
      if (toRemove.length > 0) {
        await removeMembersFromGroup(group.id, toRemove);
      }

      if (toAdd.length > 0 || toRemove.length > 0) {
        message.success(t('更新分组成功'));
      }

      onSuccess();
    } catch (error: any) {
      message.error(error.message || t('更新分组失败'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleCancel = () => {
    setTargetKeys([]);
    setDataSource([]);
    onCancel();
  };

  return (
    <Modal
      title={`${t('管理成员')} - ${group?.name || ''}`}
      open={open}
      onOk={handleSubmit}
      onCancel={handleCancel}
      confirmLoading={submitting}
      okText={t('保存')}
      cancelText={t('取消')}
      width={800}
      destroyOnClose
    >
      <Transfer
        dataSource={dataSource}
        titles={[t('可选成员'), t('已加入成员')]}
        targetKeys={targetKeys}
        onChange={handleChange}
        render={(item) => (
          <div>
            <div>{item.title}</div>
            <div style={{ fontSize: '12px', color: '#999' }}>{item.description}</div>
          </div>
        )}
        showSearch
        filterOption={(inputValue, item) =>
          item.title.toLowerCase().includes(inputValue.toLowerCase()) ||
          item.description.toLowerCase().includes(inputValue.toLowerCase())
        }
        listStyle={{
          width: 350,
          height: 400,
        }}
      />
    </Modal>
  );
};

