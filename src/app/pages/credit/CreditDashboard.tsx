import { useState, useEffect } from 'react';
import { Card, Row, Col, Statistic, Typography, Tag, Space, Progress, Timeline, Spin, Button, theme } from 'antd';
import {
  FileTextOutlined,
  DollarOutlined,
  CheckCircleOutlined,
  ClockCircleOutlined,
  ExclamationCircleOutlined,
  CalendarOutlined,
} from '@ant-design/icons';
import { Line, Pie } from '@ant-design/charts';
import { useNavigate } from 'react-router';
import { creditService } from '../../services/credit/creditService';
import type { Loan } from '../../services/credit/types';

const { Title, Text } = Typography;

const typeLabels: Record<string, string> = {
  consumer: 'İstehlak Krediti',
  mortgage: 'İpoteka Krediti',
  auto: 'Avto Kredit',
  business: 'Biznes Krediti',
};

const typeColors: Record<string, string> = {
  consumer: '#1890ff',
  mortgage: '#52c41a',
  auto: '#fa8c16',
  business: '#722ed1',
};

const typeIcons: Record<string, string> = {
  consumer: '🛒',
  mortgage: '🏠',
  auto: '🚗',
  business: '💼',
};

const statusConfig: Record<string, { color: string; label: string }> = {
  active: { color: 'green', label: 'Aktiv' },
  paid: { color: 'blue', label: 'Ödənilib' },
  overdue: { color: 'red', label: 'Gecikmiş' },
};

// Mock monthly payment trend data
const monthlyPayments = [
  { month: 'Yan', amount: 3660 },
  { month: 'Fev', amount: 3660 },
  { month: 'Mar', amount: 3660 },
  { month: 'Apr', amount: 3660 },
  { month: 'May', amount: 2494 },
  { month: 'İyn', amount: 3660 },
];

export function CreditDashboard() {
  const { token } = theme.useToken();
  const [loans, setLoans] = useState<Loan[]>([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const load = async () => {
      const data = await creditService.getLoans();
      setLoans(data);
      setLoading(false);
    };
    load();
  }, []);

  if (loading) return <div style={{ textAlign: 'center', padding: 80 }}><Spin size="large" /></div>;

  const totalDebt = loans.filter((l) => l.status !== 'paid').reduce((s, l) => s + l.remaining, 0);
  const monthlyTotal = loans.filter((l) => l.status !== 'paid').reduce((s, l) => s + l.monthlyPayment, 0);
  const totalPaid = loans.reduce((s, l) => s + l.totalPaid, 0);
  const overdueCount = loans.filter((l) => l.status === 'overdue').length;

  // Pie chart data — loan portfolio by type
  const portfolioData = loans
    .filter((l) => l.status !== 'paid')
    .reduce((acc, loan) => {
      const label = typeLabels[loan.type] || loan.type;
      const existing = acc.find((a) => a.type === label);
      if (existing) {
        existing.value += loan.remaining;
      } else {
        acc.push({ type: label, value: loan.remaining });
      }
      return acc;
    }, [] as { type: string; value: number }[]);

  return (
    <Space direction="vertical" size="large" style={{ width: '100%' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <Title level={3} style={{ marginBottom: 4 }}>Credit Dashboard</Title>
          <Text type="secondary">Kredit portfelinizin ümumi baxışı</Text>
        </div>
        <Button type="primary" onClick={() => navigate('/credit/apply')}>Kredit Müraciəti</Button>
      </div>

      {/* Stats */}
      <Row gutter={[16, 16]}>
        <Col xs={24} sm={12} md={6}>
          <Card hoverable>
            <Statistic
              title="Toplam Borc"
              value={totalDebt}
              prefix={<DollarOutlined style={{ color: token.colorError }} />}
              suffix="₼"
              precision={0}
              valueStyle={{ color: token.colorError }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card hoverable>
            <Statistic
              title="Aylıq Ödəniş"
              value={monthlyTotal}
              prefix={<CalendarOutlined style={{ color: token.colorWarning }} />}
              suffix="₼"
              precision={2}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card hoverable>
            <Statistic
              title="Toplam Ödənilib"
              value={totalPaid}
              prefix={<CheckCircleOutlined style={{ color: token.colorSuccess }} />}
              suffix="₼"
              precision={0}
              valueStyle={{ color: token.colorSuccess }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card hoverable>
            <Statistic
              title="Gecikmiş"
              value={overdueCount}
              prefix={<ExclamationCircleOutlined style={{ color: overdueCount > 0 ? token.colorError : token.colorSuccess }} />}
              suffix="ədəd"
              valueStyle={{ color: overdueCount > 0 ? token.colorError : token.colorSuccess }}
            />
          </Card>
        </Col>
      </Row>

      {/* Charts Row */}
      <Row gutter={[16, 16]}>
        <Col xs={24} lg={12}>
          <Card title="Ödəniş Trendi" bordered={false}>
            <Line
              data={monthlyPayments}
              xField="month"
              yField="amount"
              smooth={true}
              height={300}
              style={{ lineWidth: 3, stroke: token.colorPrimary }}
              axis={{
                y: { labelFormatter: (v: number) => `₼${v}` },
              }}
            />
          </Card>
        </Col>
        <Col xs={24} lg={12}>
          <Card title="Kredit Portfeli" bordered={false}>
            <Pie
              data={portfolioData}
              angleField="value"
              colorField="type"
              height={300}
              innerRadius={0.6}
              label={{ text: 'type', style: { fontSize: 13 } }}
              legend={{ position: 'bottom' }}
            />
          </Card>
        </Col>
      </Row>

      {/* Active Loans with Progress */}
      <Row gutter={[16, 16]}>
        <Col xs={24} lg={16}>
          <Card title="Aktiv Kreditlər" extra={<a onClick={() => navigate('/credit/my-loans')}>Hamısını gör</a>}>
            <Space direction="vertical" size="middle" style={{ width: '100%' }}>
              {loans.map((loan) => {
                const paidPct = Math.round((loan.totalPaid / loan.amount) * 100);
                return (
                  <Card
                    key={loan.id}
                    size="small"
                    hoverable
                    style={{ borderLeft: `4px solid ${typeColors[loan.type]}` }}
                    onClick={() => navigate('/credit/my-loans')}
                  >
                    <Row gutter={[16, 8]} align="middle">
                      <Col xs={24} sm={8}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                          <span style={{ fontSize: 24 }}>{typeIcons[loan.type]}</span>
                          <div>
                            <div style={{ fontWeight: 600 }}>{loan.name}</div>
                            <Space size={4}>
                              <Tag color={typeColors[loan.type]}>{typeLabels[loan.type]}</Tag>
                              <Tag color={statusConfig[loan.status]?.color}>{statusConfig[loan.status]?.label}</Tag>
                            </Space>
                          </div>
                        </div>
                      </Col>
                      <Col xs={12} sm={4} style={{ textAlign: 'center' }}>
                        <Text type="secondary" style={{ fontSize: 12 }}>Məbləğ</Text>
                        <div style={{ fontWeight: 600 }}>₼{loan.amount.toLocaleString()}</div>
                      </Col>
                      <Col xs={12} sm={4} style={{ textAlign: 'center' }}>
                        <Text type="secondary" style={{ fontSize: 12 }}>Qalan</Text>
                        <div style={{ fontWeight: 600, color: token.colorError }}>₼{loan.remaining.toLocaleString()}</div>
                      </Col>
                      <Col xs={24} sm={8}>
                        <Text type="secondary" style={{ fontSize: 12 }}>Ödəniş irəliləməsi</Text>
                        <Progress
                          percent={paidPct}
                          strokeColor={typeColors[loan.type]}
                          size="small"
                          format={() => `${paidPct}%`}
                        />
                      </Col>
                    </Row>
                  </Card>
                );
              })}
            </Space>
          </Card>
        </Col>

        {/* Next Payments */}
        <Col xs={24} lg={8}>
          <Card title="Növbəti Ödənişlər">
            <Timeline
              items={loans
                .filter((l) => l.status !== 'paid')
                .sort((a, b) => a.nextPaymentDate.localeCompare(b.nextPaymentDate))
                .map((loan) => {
                  const isOverdue = loan.status === 'overdue';
                  return {
                    color: isOverdue ? 'red' : 'blue',
                    dot: isOverdue ? <ExclamationCircleOutlined style={{ color: token.colorError }} /> : <ClockCircleOutlined style={{ color: token.colorPrimary }} />,
                    children: (
                      <div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <Text strong>{loan.name}</Text>
                          <Text style={{ color: isOverdue ? token.colorError : token.colorPrimary, fontWeight: 600 }}>
                            ₼{loan.monthlyPayment.toFixed(2)}
                          </Text>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 4 }}>
                          <Text type="secondary" style={{ fontSize: 12 }}>
                            {new Date(loan.nextPaymentDate).toLocaleDateString('az-AZ')}
                          </Text>
                          {isOverdue && <Tag color="error" style={{ fontSize: 11 }}>GECİKMİŞ</Tag>}
                        </div>
                      </div>
                    ),
                  };
                })}
            />
          </Card>

          {/* Quick Actions */}
          <Card title="Sürətli Əməliyyatlar" style={{ marginTop: 16 }}>
            <Space direction="vertical" style={{ width: '100%' }}>
              <Button block onClick={() => navigate('/credit/apply')} icon={<FileTextOutlined />}>
                Yeni Kredit Müraciəti
              </Button>
              <Button block onClick={() => navigate('/credit/calculator')} icon={<DollarOutlined />}>
                Kredit Kalkulyatoru
              </Button>
              <Button block onClick={() => navigate('/credit/my-loans')} icon={<CheckCircleOutlined />}>
                Ödəniş Et
              </Button>
            </Space>
          </Card>
        </Col>
      </Row>
    </Space>
  );
}
