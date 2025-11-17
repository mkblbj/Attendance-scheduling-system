/**
 * User Management Page
 */
import { useState, useEffect, useCallback } from 'react';
import {
  Table,
  Button,
  Input,
  Select,
  Space,
  Tag,
  Badge,
  Modal,
  message,
  Breadcrumb,
} from 'antd';
import {
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  SearchOutlined,
  HomeOutlined,
  TeamOutlined,
} from '@ant-design/icons';
import type { ColumnsType } from 'antd/es/table';
import { useTranslation } from 'react-i18next';
import dayjs from 'dayjs';
import { debounce } from 'lodash-es';
import type { User, UserRole } from '@attendance/shared';
import { useUserStore } from '../stores/userStore';
import { useAuthStore } from '../stores/authStore';
import { CreateUserModal } from '../components/users/CreateUserModal';
import { EditUserModal } from '../components/users/EditUserModal';
import './UserManagementPage.css';

export const UserManagementPage: React.FC = () => {
  const { t } = useTranslation('user');
  const { users, total, loading, fetchUsers, deleteUser } = useUserStore();
  const currentUser = useAuthStore((state) => state.user);

  // Pagination state
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);

  // Filter state
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState<string | undefined>(undefined);
  const [statusFilter, setStatusFilter] = useState<boolean | undefined>(undefined); // 默认显示所有状态（启用/禁用），已删除的用户后端会自动过滤

  // Modal state
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);

  // Fetch users with current filters
  const loadUsers = useCallback(() => {
    const params = {
      skip: (page - 1) * pageSize,
      limit: pageSize,
      search: search || undefined,
      role: roleFilter,
      is_active: statusFilter,
    };
    fetchUsers(params);
  }, [page, pageSize, search, roleFilter, statusFilter, fetchUsers]);

  // Load users on mount and when filters change
  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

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

  const handleRoleFilterChange = (value: string) => {
    setRoleFilter(value === 'all' ? undefined : value);
    setPage(1);
  };

  const handleStatusFilterChange = (value: string) => {
    setStatusFilter(value === 'all' ? undefined : value === 'true');
    setPage(1);
  };

  const handlePageChange = (newPage: number, newPageSize: number) => {
    setPage(newPage);
    setPageSize(newPageSize);
  };

  const handleCreateSuccess = () => {
    setCreateModalOpen(false);
    loadUsers();
  };

  const handleEditClick = (user: User) => {
    setSelectedUser(user);
    setEditModalOpen(true);
  };

  const handleEditSuccess = () => {
    setEditModalOpen(false);
    setSelectedUser(null);
    loadUsers();
  };

  const handleDeleteClick = (user: User) => {
    // Prevent deleting self
    if (currentUser && user.id === currentUser.id) {
      message.warning(t('不能删除自己的账号'));
      return;
    }

    Modal.confirm({
      title: t('删除员工'),
      content: t('确定要删除用户 {{name}} 吗？', { name: user.full_name }),
      okText: t('确认'),
      okType: 'danger',
      cancelText: t('取消'),
      onOk: async () => {
        try {
          await deleteUser(user.id);
          message.success(t('删除用户成功'));
          loadUsers();
        } catch (error: any) {
          message.error(error.message || t('删除用户失败'));
        }
      },
    });
  };

  const columns: ColumnsType<User> = [
    {
      title: t('用户名'),
      dataIndex: 'username',
      key: 'username',
      width: 150,
    },
    {
      title: t('姓名'),
      dataIndex: 'full_name',
      key: 'full_name',
      width: 150,
    },
    {
      title: t('邮箱'),
      dataIndex: 'email',
      key: 'email',
      width: 200,
    },
    {
      title: t('电话'),
      dataIndex: 'phone',
      key: 'phone',
      width: 150,
      render: (phone) => phone || '-',
    },
    {
      title: t('角色'),
      dataIndex: 'role',
      key: 'role',
      width: 100,
      render: (role: UserRole) => (
        <Tag color={role === 'admin' ? 'red' : 'blue'}>
          {t(role === 'admin' ? '管理员' : '员工')}
        </Tag>
      ),
    },
    {
      title: t('状态'),
      dataIndex: 'is_active',
      key: 'is_active',
      width: 100,
      render: (isActive: boolean) => (
        <Badge
          status={isActive ? 'success' : 'default'}
          text={t(isActive ? '启用' : '禁用')}
        />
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
      width: 150,
      fixed: 'right',
      render: (_, record) => (
        <Space size="small">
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
            disabled={currentUser?.id === record.id}
          >
            {t('删除')}
          </Button>
        </Space>
      ),
    },
  ];

  return (
    <div className="user-management-page">
      <Breadcrumb
        items={[
          { title: <HomeOutlined />, href: '/' },
          { title: <TeamOutlined />, href: '/admin/users' },
          { title: t('人员管理') },
        ]}
        style={{ marginBottom: 16 }}
      />

      <div className="page-header">
        <h1>{t('人员管理')}</h1>
        <Button
          type="primary"
          icon={<PlusOutlined />}
          onClick={() => setCreateModalOpen(true)}
        >
          {t('添加员工')}
        </Button>
      </div>

      <div className="filter-bar">
        <Space size="middle" wrap>
          <Input
            placeholder={t('搜索用户名、姓名或邮箱')}
            prefix={<SearchOutlined />}
            onChange={handleSearchChange}
            style={{ width: 300 }}
            allowClear
          />

          <Select
            placeholder={t('角色筛选')}
            style={{ width: 150 }}
            onChange={handleRoleFilterChange}
            defaultValue="all"
          >
            <Select.Option value="all">{t('全部角色')}</Select.Option>
            <Select.Option value="admin">{t('管理员')}</Select.Option>
            <Select.Option value="staff">{t('员工')}</Select.Option>
          </Select>

          <Select
            placeholder={t('状态筛选')}
            style={{ width: 150 }}
            onChange={handleStatusFilterChange}
            defaultValue="all"
          >
            <Select.Option value="all">{t('全部状态')}</Select.Option>
            <Select.Option value="true">{t('启用')}</Select.Option>
            <Select.Option value="false">{t('禁用')}</Select.Option>
          </Select>
        </Space>
      </div>

      <Table
        columns={columns}
        dataSource={users}
        rowKey="id"
        loading={loading}
        pagination={{
          current: page,
          pageSize: pageSize,
          total: total,
          showSizeChanger: true,
          showQuickJumper: true,
          showTotal: (total) => t('共 {{total}} 条', { total }),
          pageSizeOptions: ['10', '20', '50'],
          onChange: handlePageChange,
        }}
        scroll={{ x: 1200 }}
      />

      <CreateUserModal
        open={createModalOpen}
        onCancel={() => setCreateModalOpen(false)}
        onSuccess={handleCreateSuccess}
      />

      <EditUserModal
        open={editModalOpen}
        user={selectedUser}
        onCancel={() => {
          setEditModalOpen(false);
          setSelectedUser(null);
        }}
        onSuccess={handleEditSuccess}
      />
    </div>
  );
};

