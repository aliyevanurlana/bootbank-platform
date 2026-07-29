import { useState, useEffect } from 'react';
import { Card, Row, Col, Statistic, Typography, Tag, Space, Progress, Spin, theme } from 'antd';
import {
  WalletOutlined,
  CheckCircleOutlined,
  PercentageOutlined,
  RiseOutlined,
} from '@ant-design/icons';
import { Line, Pie } from '@ant-design/charts';
import { useNavigate } from 'react-router';
import { depositService } from '../../services/deposits/depositService';
import type { Deposit, DepositStats } from '../../services/deposits/types';

const { Title, Text } = Typography;

const currencySymbol: Record<string, string> = { AZN: '₼', USD: '$', EUR: '€' };

const typeLabels: Record<string, string> = {
  term: 'Müddətli',
  demand: 'Tələbli',
  savings: 'Əmanət',
  certificate: 'Sertifikat',
};

const statusConfig: Record<string, { color: string; label: string }> = {
  active: { color: 'green', label: 'Aktiv' },
  matured: { color: 'blue', label: 'Müddəti bitib' },
  closed: { color: 'default', label: 'Bağlanıb' },
};

const typeColors: Record<string, string> = {
  term: '#1890ff',
  demand: '#52c41a',
  savings: '#fa8c16',
  certificate: '#722ed1',
};

// Mock monthly interest income trend data
const monthlyInterest = [
  { month: 'Yan', amount: 145 },
  { month: 'Fev', amount: 158 },
  { month: 'Mar', amount: 162 },
  { month: 'Apr', amount: 175 },
  { month: 'May', amount: 180 },
  { month: 'İyn', amount: 192 },
];

export function DepositsDashboard() {
  const { token } = theme.useToken();
  const [deposits, setDeposits] = useState<Deposit[]>([]);
  const [stats, setStats] = useState<DepositStats | null>(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const load = async () => {
      const [d, s] = await Promise.all([depositService.getDeposits(), depositService.getStats()]);
      setDeposits(d);
      setStats(s);
      setLoading(false);
    };
    load();
  }, []);

  if (loading || !stats) return <div style={{ textAlign: 'center', padding: 80 }}><Spin size="large" /></div>;

  // Pie chart data — portfolio by type
  const typeDist: Record<string, number> = {};
  deposits.filter((d) => d.status === 'active').forEach((d) => {
    const label = typeLabels[d.type] || d.type;
    typeDist[label] = (typeDist[label] || 0) + d.amount;
  });
  const pieData = Object.entries(typeDist).map(([type, value]) => ({ type, value }));

  // Currency distribution
  const currencyDist: Record<string, number> = {};
  deposits.filter((d) => d.status === 'active').forEach((d) => {
    currencyDist[d.currency] = (currencyDist[d.currency] || 0) + d.amount;
  });
  const totalActive = Object.values(currencyDist).reduce((a, b) => a + b, 0);

  const currencyColors: Record<string, string> = { AZN: token.colorPrimary, USD: token.colorSuccess, EUR: '#722ed1' };

  return (
    <Space direction="vertical" size="large" style={{ width: '100%' }}>
      <div>
        <Title level={3} style={{ marginBottom: 4 }}>Deposits Dashboard</Title>
        <Text type="secondary">Depozitlərinizin ümumi baxışı</Text>
      </div>

      {/* Stats */}
      <Row gutter={[16, 16]}>
        <Col xs={24} sm={12} md={6}>
          <Card hoverable onClick={() => navigate('/deposits/my-deposits')}>
            <Statistic
              title="Toplam Depozit"
              value={stats.totalDeposits}
              prefix={<WalletOutlined style={{ color: token.colorPrimary }} />}
              suffix="₼"
              precision={0}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card hoverable>
            <Statistic
              title="Aktiv Depozitlər"
              value={stats.activeCount}
              prefix={<CheckCircleOutlined style={{ color: token.colorSuccess }} />}
              suffix="ədəd"
              valueStyle={{ color: token.colorSuccess }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card hoverable>
            <Statistic
              title="Orta Faiz"
              value={stats.averageRate}
              prefix={<PercentageOutlined style={{ color: token.colorWarning }} />}
              suffix="%"
              precision={1}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card hoverable>
            <Statistic
              title="Qazanılmış Gəlir"
              value={stats.totalEarned}
              prefix={<RiseOutlined style={{ color: '#722ed1' }} />}
              suffix="₼"
              precision={0}
              valueStyle={{ color: '#722ed1' }}
            />
          </Card>
        </Col>
      </Row>

      {/* Charts Row */}
      <Row gutter={[16, 16]}>
        <Col xs={24} lg={12}>
          <Card title="Faiz Gəliri Trendi" bordered={false}>
            <Line
              data={monthlyInterest}
              xField="month"
              yField="amount"
              smooth={true}
              height={300}
              style={{ lineWidth: 3, stroke: token.colorSuccess }}
              axis={{
                y: { labelFormatter: (v: number) => `₼${v}` },
              }}
            />
          </Card>
        </Col>
        <Col xs={24} lg={12}>
          <Card title="Portfel Dağılımı (tip üzrə)" bordered={false}>
            <Pie
              data={pieData}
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

      {/* Deposits Grid + Currency Breakdown */}
      <Row gutter={[16, 16]}>
        <Col xs={24} lg={16}>
          <Card title="Depozitləriniz" extra={<a onClick={() => navigate('/deposits/my-deposits')}>Hamısını gör</a>}>
            <Space direction="vertical" size="middle" style={{ width: '100%' }}>
              {deposits.map((dep) => {
                const daysTotal = Math.max(1, Math.ceil((new Date(dep.endDate).getTime() - new Date(dep.startDate).getTime()) / (1000 * 60 * 60 * 24)));
                const daysPassed = Math.max(0, Math.ceil((Date.now() - new Date(dep.startDate).getTime()) / (1000 * 60 * 60 * 24)));
                const progressPct = Math.min(100, Math.round((daysPassed / daysTotal) * 100));

                return (
                  <Card
                    key={dep.id}
                    size="small"
                    hoverable
                    style={{ borderLeft: `4px solid ${typeColors[dep.type] || token.colorPrimary}` }}
                  >
                    <Row gutter={[16, 8]} align="middle">
                      <Col xs={24} sm={8}>
                        <div style={{ fontWeight: 600, fontSize: 15 }}>{dep.name}</div>
                        <Space size={4} style={{ marginTop: 4 }}>
                          <Tag color={typeColors[dep.type]}>{typeLabels[dep.type]}</Tag>
                          <Tag color={statusConfig[dep.status]?.color}>{statusConfig[dep.status]?.label}</Tag>
                        </Space>
                      </Col>
                      <Col xs={12} sm={5} style={{ textAlign: 'center' }}>
                        <Text type="secondary" style={{ fontSize: 12 }}>Məbləğ</Text>
                        <div style={{ fontWeight: 600, fontSize: 16 }}>{currencySymbol[dep.currency]}{dep.amount.toLocaleString()}</div>
                      </Col>
                      <Col xs={12} sm={3} style={{ textAlign: 'center' }}>
                        <Text type="secondary" style={{ fontSize: 12 }}>Faiz</Text>
                        <div style={{ fontWeight: 600, color: token.colorSuccess }}>{dep.rate}%</div>
                      </Col>
                      <Col xs={12} sm={4} style={{ textAlign: 'center' }}>
                        <Text type="secondary" style={{ fontSize: 12 }}>Qazanc</Text>
                        <div style={{ fontWeight: 600, color: '#722ed1' }}>{currencySymbol[dep.currency]}{dep.earned.toLocaleString()}</div>
                      </Col>
                      <Col xs={12} sm={4}>
                        <Text type="secondary" style={{ fontSize: 12 }}>İrəliləmə</Text>
                        <Progress percent={progressPct} size="small" strokeColor={typeColors[dep.type]} />
                      </Col>
                    </Row>
                  </Card>
                );
              })}
            </Space>
          </Card>
        </Col>

        <Col xs={24} lg={8}>
          <Card title="Valyuta Bölgüsü">
            <Space direction="vertical" size="large" style={{ width: '100%' }}>
              {Object.entries(currencyDist).map(([currency, amount]) => (
                <div key={currency}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                    <Space>
                      <div style={{
                        width: 32, height: 32, borderRadius: 8,
                        background: currencyColors[currency] || token.colorPrimary,
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        color: '#fff', fontWeight: 700, fontSize: 12,
                      }}>
                        {currency}
                      </div>
                      <Text strong>{currency}</Text>
                    </Space>
                    <Text strong>{currencySymbol[currency]}{amount.toLocaleString()}</Text>
                  </div>
                  <Progress
                    percent={Math.round((amount / totalActive) * 100)}
                    strokeColor={currencyColors[currency]}
                    format={(pct) => `${pct}%`}
                  />
                </div>
              ))}
            </Space>
          </Card>

          <Card title="Faiz Dərəcələri" style={{ marginTop: 16 }}>
            <Space direction="vertical" size="middle" style={{ width: '100%' }}>
              {Object.entries(typeLabels).map(([type, label]) => {
                const depsOfType = deposits.filter((d) => d.type === type && d.status === 'active');
                const avgRate = depsOfType.length > 0
                  ? depsOfType.reduce((s, d) => s + d.rate, 0) / depsOfType.length
                  : 0;
                return (
                  <div key={type} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Space>
                      <div style={{
                        width: 8, height: 8, borderRadius: '50%',
                        background: typeColors[type],
                      }} />
                      <Text>{label}</Text>
                    </Space>
                    <Text strong style={{ color: typeColors[type] }}>
                      {avgRate > 0 ? `${avgRate.toFixed(1)}%` : '—'}
                    </Text>
                  </div>
                );
              })}
            </Space>
          </Card>
        </Col>
      </Row>
    </Space>
  );
}
