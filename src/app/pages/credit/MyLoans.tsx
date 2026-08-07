import { useState, useEffect } from 'react';
import { Card, Table, Typography, Tag, Space, Button, Progress, Modal, InputNumber, Spin, message, Drawer, Descriptions, Col, Row, theme } from 'antd';
import {
  DollarOutlined,
  EyeOutlined,
} from '@ant-design/icons';
import { creditService } from '../../services/credit/creditService';
import type { Loan, LoanCalculation } from '../../services/credit/types';
import type { ColumnsType } from 'antd/es/table';

const { Title, Text } = Typography;

const typeLabels: Record<string, string> = { consumer: 'İstehlak', mortgage: 'İpoteka', auto: 'Avto', business: 'Biznes' };
const typeColors: Record<string, string> = { consumer: '#1890ff', mortgage: '#52c41a', auto: '#fa8c16', business: '#722ed1' };

const statusConfig: Record<string, { color: string; label: string }> = {
  active: { color: 'green', label: 'Aktiv' },
  paid: { color: 'blue', label: 'Ödənilib' },
  overdue: { color: 'red', label: 'Gecikmiş' },
};

export function MyLoans() {
  const { token } = theme.useToken();
  const [loans, setLoans] = useState<Loan[]>([]);
  const [loading, setLoading] = useState(true);
  const [paymentModal, setPaymentModal] = useState<Loan | null>(null);
  const [paymentAmount, setPaymentAmount] = useState(0);
  const [paying, setPaying] = useState(false);
  const [drawerLoan, setDrawerLoan] = useState<Loan | null>(null);
  const [schedule, setSchedule] = useState<LoanCalculation | null>(null);
  const [scheduleLoading, setScheduleLoading] = useState(false);

  const loadLoans = async () => {
    setLoading(true);
    const data = await creditService.getLoans();
    setLoans(data);
    setLoading(false);
  };

  useEffect(() => { loadLoans(); }, []);

  const handlePayment = async () => {
    if (!paymentModal || paymentAmount <= 0) return;
    setPaying(true);
    try {
      await creditService.makePayment(paymentModal.id, paymentAmount);
      message.success(`₼${paymentAmount.toFixed(2)} ödəniş uğurla edildi!`);
      setPaymentModal(null);
      setPaymentAmount(0);
      await loadLoans();
    } catch {
      message.error('Ödəniş zamanı xəta baş verdi');
    } finally {
      setPaying(false);
    }
  };

  const handleOpenSchedule = async (loan: Loan) => {
    setDrawerLoan(loan);
    setScheduleLoading(true);
    try {
      const calc = await creditService.calculateLoan(loan.amount, loan.term, loan.interestRate);
      setSchedule(calc);
    } catch {
      message.error('Cədvəl yüklənərkən xəta');
    } finally {
      setScheduleLoading(false);
    }
  };

  const columns: ColumnsType<Loan> = [
    {
      title: 'Kredit',
      dataIndex: 'name',
      key: 'name',
      render: (name: string, record) => (
        <div>
          <div style={{ fontWeight: 500 }}>{name}</div>
          <Space size={4} style={{ marginTop: 4 }}>
            <Tag color={typeColors[record.type]}>{typeLabels[record.type]}</Tag>
            <Tag color={statusConfig[record.status]?.color}>{statusConfig[record.status]?.label}</Tag>
          </Space>
        </div>
      ),
    },
    {
      title: 'Məbləğ',
      dataIndex: 'amount',
      key: 'amount',
      sorter: (a, b) => a.amount - b.amount,
      render: (amount: number) => <Text strong>₼{amount.toLocaleString()}</Text>,
    },
    {
      title: 'Qalan',
      dataIndex: 'remaining',
      key: 'remaining',
      render: (remaining: number) => <Text style={{ color: token.colorError, fontWeight: 600 }}>₼{remaining.toLocaleString()}</Text>,
    },
    {
      title: 'Aylıq Ödəniş',
      dataIndex: 'monthlyPayment',
      key: 'monthlyPayment',
      render: (mp: number) => <Text style={{ color: token.colorPrimary, fontWeight: 500 }}>₼{mp.toFixed(2)}</Text>,
    },
    {
      title: 'İrəliləmə',
      key: 'progress',
      responsive: ['lg'],
      render: (_: unknown, record: Loan) => {
        const pct = Math.round((record.totalPaid / record.amount) * 100);
        return <Progress percent={pct} size="small" strokeColor={typeColors[record.type]} format={() => `${pct}%`} />;
      },
    },
    {
      title: 'Faiz',
      dataIndex: 'interestRate',
      key: 'interestRate',
      responsive: ['md'],
      render: (rate: number) => <Text style={{ color: token.colorWarning, fontWeight: 500 }}>{rate}%</Text>,
    },
    {
      title: 'Növbəti Ödəniş',
      dataIndex: 'nextPaymentDate',
      key: 'nextPaymentDate',
      responsive: ['md'],
      render: (date: string, record) => (
        <div>
          <div style={{ fontSize: 13 }}>{new Date(date).toLocaleDateString('az-AZ')}</div>
          {record.status === 'overdue' && <Tag color="error" style={{ fontSize: 11 }}>GECİKMİŞ</Tag>}
        </div>
      ),
    },
    {
      title: 'Əməliyyatlar',
      key: 'actions',
      width: 160,
      render: (_: unknown, record: Loan) => (
        <Space>
          <Button
            size="small"
            icon={<EyeOutlined />}
            onClick={() => handleOpenSchedule(record)}
          >
            Cədvəl
          </Button>
          {record.status !== 'paid' && (
            <Button
              size="small"
              type="primary"
              icon={<DollarOutlined />}
              onClick={() => { setPaymentModal(record); setPaymentAmount(record.monthlyPayment); }}
            >
              Ödə
            </Button>
          )}
        </Space>
      ),
    },
  ];

  return (
    <Space direction="vertical" size="large" style={{ width: '100%' }}>
      <div>
        <Title level={3} style={{ marginBottom: 4 }}>Kreditlərim</Title>
        <Text type="secondary">Bütün kreditlərinizi idarə edin və ödəniş edin</Text>
      </div>

      {/* Summary */}
      <Row gutter={[16, 16]}>
        <Col xs={24} sm={8}>
          <Card size="small" style={{ textAlign: 'center' }}>
            <Text type="secondary">Toplam Borc</Text>
            <div style={{ fontSize: 22, fontWeight: 700, color: token.colorError }}>
              ₼{loans.filter((l) => l.status !== 'paid').reduce((s, l) => s + l.remaining, 0).toLocaleString()}
            </div>
          </Card>
        </Col>
        <Col xs={24} sm={8}>
          <Card size="small" style={{ textAlign: 'center' }}>
            <Text type="secondary">Aylıq Ödəniş</Text>
            <div style={{ fontSize: 22, fontWeight: 700, color: token.colorPrimary }}>
              ₼{loans.filter((l) => l.status !== 'paid').reduce((s, l) => s + l.monthlyPayment, 0).toFixed(2)}
            </div>
          </Card>
        </Col>
        <Col xs={24} sm={8}>
          <Card size="small" style={{ textAlign: 'center' }}>
            <Text type="secondary">Toplam Ödənilib</Text>
            <div style={{ fontSize: 22, fontWeight: 700, color: token.colorSuccess }}>
              ₼{loans.reduce((s, l) => s + l.totalPaid, 0).toLocaleString()}
            </div>
          </Card>
        </Col>
      </Row>

      {/* Table */}
      <Card styles={{ body: { padding: 0 } }}>
        <Table
          dataSource={loans}
          columns={columns}
          rowKey="id"
          loading={loading}
          pagination={{ pageSize: 10, showTotal: (total) => `${total} kredit` }}
          scroll={{ x: 800 }}
        />
      </Card>

      {/* Payment Modal */}
      <Modal
        title={<Space><DollarOutlined />Ödəniş Et</Space>}
        open={!!paymentModal}
        onCancel={() => setPaymentModal(null)}
        onOk={handlePayment}
        confirmLoading={paying}
        okText="Ödə"
        cancelText="Ləğv et"
      >
        {paymentModal && (
          <Space direction="vertical" size="middle" style={{ width: '100%', marginTop: 16 }}>
            <Card size="small" style={{ background: token.colorPrimaryBg }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <Text>Kredit:</Text>
                <Text strong>{paymentModal.name}</Text>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 8 }}>
                <Text>Qalan borc:</Text>
                <Text strong style={{ color: token.colorError }}>₼{paymentModal.remaining.toLocaleString()}</Text>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 8 }}>
                <Text>Aylıq ödəniş:</Text>
                <Text strong style={{ color: token.colorPrimary }}>₼{paymentModal.monthlyPayment.toFixed(2)}</Text>
              </div>
            </Card>
            <div>
              <Text strong>Ödəniş Məbləği</Text>
              <InputNumber
                min={1}
                max={paymentModal.remaining}
                value={paymentAmount}
                onChange={(v) => setPaymentAmount(v || 0)}
                formatter={(value) => `₼ ${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                parser={(value) => Number(value?.replace(/₼\s?|(,*)/g, '') || 0)}
                style={{ width: '100%', marginTop: 8 }}
                size="large"
              />
            </div>
          </Space>
        )}
      </Modal>

      {/* Amortization Drawer */}
      <Drawer
        title="Amortizasiya Cədvəli"
        open={!!drawerLoan}
        onClose={() => { setDrawerLoan(null); setSchedule(null); }}
        width={520}
      >
        {drawerLoan && (
          <Space direction="vertical" size="middle" style={{ width: '100%' }}>
            <Descriptions column={2} bordered size="small">
              <Descriptions.Item label="Kredit">{drawerLoan.name}</Descriptions.Item>
              <Descriptions.Item label="Növ"><Tag color={typeColors[drawerLoan.type]}>{typeLabels[drawerLoan.type]}</Tag></Descriptions.Item>
              <Descriptions.Item label="Məbləğ"><Text strong>₼{drawerLoan.amount.toLocaleString()}</Text></Descriptions.Item>
              <Descriptions.Item label="Faiz"><Text style={{ color: token.colorWarning }}>{drawerLoan.interestRate}%</Text></Descriptions.Item>
              <Descriptions.Item label="Müddət">{drawerLoan.term} ay</Descriptions.Item>
              <Descriptions.Item label="Aylıq"><Text style={{ color: token.colorPrimary }}>₼{drawerLoan.monthlyPayment.toFixed(2)}</Text></Descriptions.Item>
            </Descriptions>

            {scheduleLoading ? (
              <div style={{ textAlign: 'center', padding: 40 }}><Spin /></div>
            ) : schedule ? (
              <Table
                dataSource={schedule.schedule}
                rowKey="month"
                size="small"
                pagination={{ pageSize: 12 }}
                scroll={{ x: 400 }}
                columns={[
                  { title: 'Ay', dataIndex: 'month', key: 'month', width: 50 },
                  { title: 'Ödəniş', dataIndex: 'payment', key: 'payment', render: (v: number) => `₼${v.toFixed(2)}` },
                  { title: 'Əsas borc', dataIndex: 'principal', key: 'principal', render: (v: number) => <Text style={{ color: token.colorPrimary }}>₼{v.toFixed(2)}</Text> },
                  { title: 'Faiz', dataIndex: 'interest', key: 'interest', render: (v: number) => <Text style={{ color: token.colorWarning }}>₼{v.toFixed(2)}</Text> },
                  { title: 'Qalıq', dataIndex: 'balance', key: 'balance', render: (v: number) => <Text strong>₼{v.toFixed(2)}</Text> },
                ]}
              />
            ) : null}
          </Space>
        )}
      </Drawer>
    </Space>
  );
}
