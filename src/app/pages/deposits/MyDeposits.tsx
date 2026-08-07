import { useState, useEffect } from 'react';
import { Card, Table, Typography, Tag, Space, Button, Drawer, Descriptions, Spin, message, Popconfirm, theme } from 'antd';
import {
  EyeOutlined,
  StopOutlined,
} from '@ant-design/icons';
import { useNavigate } from 'react-router';
import { depositService } from '../../services/deposits/depositService';
import type { Deposit } from '../../services/deposits/types';
import type { ColumnsType } from 'antd/es/table';

const { Title, Text } = Typography;

const currencySymbol: Record<string, string> = { AZN: '₼', USD: '$', EUR: '€' };

const typeLabels: Record<string, string> = { term: 'Müddətli', demand: 'Tələbli', savings: 'Əmanət', certificate: 'Sertifikat' };
const paymentLabels: Record<string, string> = { monthly: 'Aylıq', quarterly: 'Rüblük', endOfTerm: 'Müddət sonu', capitalize: 'Kapitalizasiya' };

const statusConfig: Record<string, { color: string; label: string }> = {
  active: { color: 'green', label: 'Aktiv' },
  matured: { color: 'blue', label: 'Müddəti bitib' },
  closed: { color: 'default', label: 'Bağlanıb' },
};

const typeColors: Record<string, string> = { term: '#1890ff', demand: '#52c41a', savings: '#fa8c16', certificate: '#722ed1' };

export function MyDeposits() {
  const { token } = theme.useToken();
  const [deposits, setDeposits] = useState<Deposit[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedDep, setSelectedDep] = useState<Deposit | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const navigate = useNavigate();

  const loadDeposits = async () => {
    setLoading(true);
    const data = await depositService.getDeposits();
    setDeposits(data);
    setLoading(false);
  };

  useEffect(() => { loadDeposits(); }, []);

  const handleTerminate = async (id: string) => {
    try {
      await depositService.terminateDeposit(id);
      message.success('Depozit uğurla bağlandı');
      setDrawerOpen(false);
      await loadDeposits();
    } catch {
      message.error('Depozit bağlanarkən xəta baş verdi');
    }
  };

  const columns: ColumnsType<Deposit> = [
    {
      title: 'Depozit',
      dataIndex: 'name',
      key: 'name',
      render: (name: string, record) => (
        <div>
          <div style={{ fontWeight: 500 }}>{name}</div>
          <Tag color={typeColors[record.type]} style={{ marginTop: 4 }}>{typeLabels[record.type]}</Tag>
        </div>
      ),
    },
    {
      title: 'Məbləğ',
      dataIndex: 'amount',
      key: 'amount',
      sorter: (a, b) => a.amount - b.amount,
      render: (amount: number, record) => (
        <Text strong style={{ fontSize: 15 }}>{currencySymbol[record.currency]}{amount.toLocaleString()}</Text>
      ),
    },
    {
      title: 'Faiz',
      dataIndex: 'rate',
      key: 'rate',
      sorter: (a, b) => a.rate - b.rate,
      render: (rate: number) => <Text style={{ color: token.colorSuccess, fontWeight: 600 }}>{rate}%</Text>,
    },
    {
      title: 'Qazanc',
      dataIndex: 'earned',
      key: 'earned',
      render: (earned: number, record) => (
        <Text style={{ color: '#722ed1', fontWeight: 500 }}>{currencySymbol[record.currency]}{earned.toLocaleString()}</Text>
      ),
    },
    {
      title: 'Müddət',
      key: 'dates',
      responsive: ['lg'],
      render: (_: unknown, record: Deposit) => (
        <div>
          <div style={{ fontSize: 12 }}>{new Date(record.startDate).toLocaleDateString('az-AZ')}</div>
          <div style={{ fontSize: 12, color: token.colorTextSecondary }}>→ {new Date(record.endDate).toLocaleDateString('az-AZ')}</div>
        </div>
      ),
    },
    {
      title: 'Ödəniş',
      dataIndex: 'paymentMethod',
      key: 'paymentMethod',
      responsive: ['md'],
      render: (method: string) => <Tag>{paymentLabels[method]}</Tag>,
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      filters: [
        { text: 'Aktiv', value: 'active' },
        { text: 'Müddəti bitib', value: 'matured' },
        { text: 'Bağlanıb', value: 'closed' },
      ],
      onFilter: (value, record) => record.status === value,
      render: (status: string) => (
        <Tag color={statusConfig[status]?.color}>{statusConfig[status]?.label}</Tag>
      ),
    },
    {
      title: '',
      key: 'actions',
      width: 50,
      render: (_: unknown, record: Deposit) => (
        <Button type="text" icon={<EyeOutlined />} onClick={() => { setSelectedDep(record); setDrawerOpen(true); }} />
      ),
    },
  ];

  return (
    <Space direction="vertical" size="large" style={{ width: '100%' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <Title level={3} style={{ marginBottom: 4 }}>Depozitlərim</Title>
          <Text type="secondary">Bütün depozitlərinizi idarə edin</Text>
        </div>
        <Button type="primary" onClick={() => navigate('/deposits/open')}>Yeni Depozit Aç</Button>
      </div>

      <Card styles={{ body: { padding: 0 } }}>
        <Table
          dataSource={deposits}
          columns={columns}
          rowKey="id"
          loading={loading}
          pagination={{ pageSize: 10, showTotal: (total) => `${total} depozit` }}
        />
      </Card>

      {/* Detail Drawer */}
      <Drawer
        title="Depozit Detalları"
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        width={450}
        extra={
          selectedDep?.status === 'active' ? (
            <Popconfirm
              title="Depoziti vaxtından əvvəl bağlamaq istəyirsiniz?"
              description="Faiz itkisi ola bilər."
              onConfirm={() => selectedDep && handleTerminate(selectedDep.id)}
              okText="Bəli, bağla"
              cancelText="Xeyr"
              okButtonProps={{ danger: true }}
            >
              <Button danger icon={<StopOutlined />}>Bağla</Button>
            </Popconfirm>
          ) : null
        }
      >
        {selectedDep && (
          <Space direction="vertical" size="large" style={{ width: '100%' }}>
            <Card
              style={{
                background: token.colorPrimaryBg,
                border: `2px solid ${typeColors[selectedDep.type]}`,
                textAlign: 'center',
              }}
            >
              <Text type="secondary">Depozit Məbləği</Text>
              <div style={{ fontSize: 28, fontWeight: 700, color: typeColors[selectedDep.type] }}>
                {currencySymbol[selectedDep.currency]}{selectedDep.amount.toLocaleString()}
              </div>
              <div style={{ marginTop: 8 }}>
                <Tag color={typeColors[selectedDep.type]}>{typeLabels[selectedDep.type]}</Tag>
                <Tag color={statusConfig[selectedDep.status]?.color}>{statusConfig[selectedDep.status]?.label}</Tag>
              </div>
            </Card>

            <Descriptions column={1} bordered size="small">
              <Descriptions.Item label="Ad">{selectedDep.name}</Descriptions.Item>
              <Descriptions.Item label="Faiz dərəcəsi">
                <Text style={{ color: token.colorSuccess, fontWeight: 600 }}>{selectedDep.rate}%</Text>
              </Descriptions.Item>
              <Descriptions.Item label="Qazanılmış gəlir">
                <Text style={{ color: '#722ed1', fontWeight: 600 }}>{currencySymbol[selectedDep.currency]}{selectedDep.earned.toLocaleString()}</Text>
              </Descriptions.Item>
              <Descriptions.Item label="Ödəniş metodu">{paymentLabels[selectedDep.paymentMethod]}</Descriptions.Item>
              <Descriptions.Item label="Başlanğıc">{new Date(selectedDep.startDate).toLocaleDateString('az-AZ')}</Descriptions.Item>
              <Descriptions.Item label="Bitmə">{new Date(selectedDep.endDate).toLocaleDateString('az-AZ')}</Descriptions.Item>
              <Descriptions.Item label="Valyuta">{selectedDep.currency}</Descriptions.Item>
            </Descriptions>
          </Space>
        )}
      </Drawer>
    </Space>
  );
}
