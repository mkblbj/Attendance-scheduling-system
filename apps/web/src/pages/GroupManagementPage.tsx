/**
 * Group Management Page
 */
import { useState, useEffect, useCallback } from 'react';
import {
  Table,
  Button,
  Input,
  Space,
  Modal,
  message,
  Breadcrumb,
  Badge,
} from 'antd';
import {
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  TeamOutlined,
  SearchOutlined,
  HomeOutlined,
  UsergroupAddOutlined,
} from '@ant-design/icons';
import type { ColumnsType } from 'antd/es/table';
import { useTranslation } from 'react-i18next';
import dayjs from 'dayjs';
import { debounce } from 'lodash-es';
import type { Group } from '@attendance/shared';
import { useGroupStore } from '../stores/groupStore';
import { CreateGroupModal } from '../components/groups/CreateGroupModal';
import { EditGroupModal } from '../components/groups/EditGroupModal';
import { ManageGroupMembersModal } from '../components/groups/ManageGroupMembersModal';
import './GroupManagementPage.css';

export const GroupManagementPage: React.FC = () => {
  const { t } = useTranslation('group');
  const { groups, total, loading, fetchGroups, deleteGroup } = useGroupStore();

  // Pagination state
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);

  // Filter state
  const [search, setSearch] = useState('');

  // Modal state
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [membersModalOpen, setMembersModalOpen] = useState(false);
  const [selectedGroup, setSelectedGroup] = useState<Group | null>(null);

  // Fetch groups with current filters
  const loadGroups = useCallback(() => {
    const params = {
      skip: (page - 1) * pageSize,
      limit: pageSize,
      search: search || undefined,
    };
    fetchGroups(params);
  }, [page, pageSize, search, fetchGroups]);

  // Load groups on mount and when filters change
  useEffect(() => {
    loadGroups();
  }, [loadGroups]);

  // Debounced search
  const debouncedSearch = useCallback(
    debounce((value: string) => {
      setSearch(value);
      setPage(1); // Reset to first page on search
    }, 300),
    []
  );

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    debouncedSearch(e.target.value);
  };

  const handlePageChange = (newPage: number, newPageSize: number) => {
    setPage(newPage);
    setPageSize(newPageSize);
  };

  const handleCreateSuccess = () => {
    setCreateModalOpen(false);
    loadGroups();
  };

  const handleEditClick = (group: Group) => {
    setSelectedGroup(group);
    setEditModalOpen(true);
  };

  const handleEditSuccess = () => {
    setEditModalOpen(false);
    setSelectedGroup(null);
    loadGroups();
  };

  const handleManageMembersClick = (group: Group) => {
    setSelectedGroup(group);
    setMembersModalOpen(true);
  };

  const handleManageMembersSuccess = () => {
    setMembersModalOpen(false);
    setSelectedGroup(null);
    loadGroups();
  };

  const handleDeleteClick = (group: Group) => {
    Modal.confirm({
      title: t('删除分组'),
      content: (
        <>
          <p>{t('确定要删除分组 {{name}} 吗？', { name: group.name })}</p>
          {group.member_count > 0 && (
            <p style={{ color: '#ff4d4f' }}>
              {t('该分组有 {{count}} 个成员', { count: group.member_count })}
            </p>
          )}
        </>
      ),
      okText: t('确认'),
      okType: 'danger',
      cancelText: t('取消'),
      onOk: async () => {
        try {
          await deleteGroup(group.id);
          message.success(t('删除分组成功'));
          loadGroups();
        } catch (error: any) {
          message.error(error.message || t('删除分组失败'));
        }
      },
    });
  };

  const columns: ColumnsType<Group> = [
    {
      title: t('分组名称'),
      dataIndex: 'name',
      key: 'name',
      width: 200,
    },
    {
      title: t('描述'),
      dataIndex: 'description',
      key: 'description',
      ellipsis: true,
      render: (desc) => desc || '-',
    },
    {
      title: t('成员数'),
      dataIndex: 'member_count',
      key: 'member_count',
      width: 120,
      render: (count: number) => (
        <Badge count={count} showZero color="#1890ff" />
      ),
    },
    {
      title: t('创建时间'),
      dataIndex: 'created_at',
      key: 'created_at',
      width: 180,
      render: (date: string) => dayjs(date).format('YYYY-MM-DD HH:mm'),
    },
    {
      title: t('操作'),
      key: 'actions',
      width: 250,
      fixed: 'right',
      render: (_, record) => (
        <Space size="small">
          <Button
            type="link"
            size="small"
            icon={<UsergroupAddOutlined />}
            onClick={() => handleManageMembersClick(record)}
          >
            {t('管理成员')}
          </Button>
          <Button
            type="link"
            size="small"
            icon={<EditOutlined />}
            onClick={() => handleEditClick(record)}
          >
            {t('编辑')}
          </Button>
          <Button
            type="link"
            size="small"
            danger
            icon={<DeleteOutlined />}
            onClick={() => handleDeleteClick(record)}
          >
            {t('删除')}
          </Button>
        </Space>
      ),
    },
  ];

  return (
    <div className="group-management-page">
      <Breadcrumb
        items={[
          { title: <HomeOutlined />, href: '/' },
          { title: <TeamOutlined />, href: '/admin/groups' },
          { title: t('分组管理') },
        ]}
        style={{ marginBottom: 16 }}
      />

      <div className="page-header">
        <h1>{t('分组管理')}</h1>
        <Button
          type="primary"
          icon={<PlusOutlined />}
          onClick={() => setCreateModalOpen(true)}
        >
          {t('添加分组')}
        </Button>
      </div>

      <div className="filter-bar">
        <Input
          placeholder={t('搜索分组名称')}
          prefix={<SearchOutlined />}
          onChange={handleSearchChange}
          style={{ width: 300 }}
          allowClear
        />
      </div>

      <Table
        columns={columns}
        dataSource={groups}
        rowKey="id"
        loading={loading}
        pagination={{
          current: page,
          pageSize: pageSize,
          total: total,
          showSizeChanger: true,
          showQuickJumper: true,
          showTotal: (total) => t('共 {{total}} 个分组', { total }),
          pageSizeOptions: ['10', '20', '50'],
          onChange: handlePageChange,
        }}
        scroll={{ x: 1000 }}
      />

      <CreateGroupModal
        open={createModalOpen}
        onCancel={() => setCreateModalOpen(false)}
        onSuccess={handleCreateSuccess}
      />

      <EditGroupModal
        open={editModalOpen}
        group={selectedGroup}
        onCancel={() => {
          setEditModalOpen(false);
          setSelectedGroup(null);
        }}
        onSuccess={handleEditSuccess}
      />

      <ManageGroupMembersModal
        open={membersModalOpen}
        group={selectedGroup}
        onCancel={() => {
          setMembersModalOpen(false);
          setSelectedGroup(null);
        }}
        onSuccess={handleManageMembersSuccess}
      />
    </div>
  );
};

