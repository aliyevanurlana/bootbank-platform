import { useState, useEffect } from 'react';
import { Card, Row, Col, Typography, Tag, Space, Button, Switch, Modal, Form, Input, InputNumber, Select, Spin, message, Popconfirm, theme } from 'antd';
import {
  CreditCardOutlined,
  PlusOutlined,
  LockOutlined,
  UnlockOutlined,
  WifiOutlined,
  GlobalOutlined,
} from '@ant-design/icons';
import { cardService } from '../../services/cards/cardService';
import type { Card as CardType } from '../../services/cards/types';

const { Title, Text } = Typography;

const currencySymbol: Record<string, string> = { AZN: '₼', USD: '$', EUR: '€' };

export function MyCards() {
  const { token } = theme.useToken();
  const [cards, setCards] = useState<CardType[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [creating, setCreating] = useState(false);
  const [form] = Form.useForm();

  const loadCards = async () => {
    setLoading(true);
    const data = await cardService.getCards();
    setCards(data);
    setLoading(false);
  };

  useEffect(() => { loadCards(); }, []);

  const handleCreateCard = async (values: { name: string; currency: string; limit: number }) => {
    setCreating(true);
    try {
      await cardService.createCard(values);
      message.success('Virtual kart uğurla yaradıldı!');
      setModalOpen(false);
      form.resetFields();
      await loadCards();
    } catch {
      message.error('Kart yaradılarkən xəta baş verdi');
    } finally {
      setCreating(false);
    }
  };

  const handleToggleBlock = async (card: CardType) => {
    try {
      await cardService.blockCard(card.id);
      message.success(card.status === 'blocked' ? 'Kart aktiv edildi' : 'Kart bloklandı');
      await loadCards();
    } catch {
      message.error('Əməliyyat uğursuz oldu');
    }
  };

  if (loading) return <div style={{ textAlign: 'center', padding: 80 }}><Spin size="large" /></div>;

  const statusColor: Record<string, string> = { active: 'green', blocked: 'red', expired: 'default' };

  const cardGradients: Record<string, string> = {
    AZN: 'linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%)',
    USD: 'linear-gradient(135deg, #0d1b2a 0%, #1b2838 50%, #2a4066 100%)',
    EUR: 'linear-gradient(135deg, #1a0a2e 0%, #2d1b69 50%, #5b2c8e 100%)',
  };

  return (
    <Space direction="vertical" size="large" style={{ width: '100%' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <Title level={3} style={{ marginBottom: 4 }}>Kartlarım</Title>
          <Text type="secondary">Bütün kartlarınızı idarə edin</Text>
        </div>
        <Button type="primary" icon={<PlusOutlined />} onClick={() => setModalOpen(true)}>
          Virtual Kart Yarat
        </Button>
      </div>

      <Row gutter={[20, 20]}>
        {cards.map((card) => (
          <Col xs={24} md={12} xl={8} key={card.id}>
            <Card
              style={{ borderRadius: 16, overflow: 'hidden', border: 'none', boxShadow: '0 4px 24px rgba(0,0,0,0.08)' }}
              styles={{ body: { padding: 0 } }}
            >
              {/* Visual Card */}
              <div
                style={{
                  background: cardGradients[card.currency] || cardGradients.AZN,
                  padding: 24,
                  minHeight: 180,
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  position: 'relative',
                  overflow: 'hidden',
                }}
              >
                <div style={{ position: 'absolute', top: -20, right: -20, width: 100, height: 100, borderRadius: '50%', background: 'rgba(255,255,255,0.05)' }} />
                <div style={{ position: 'absolute', bottom: -30, left: -30, width: 120, height: 120, borderRadius: '50%', background: 'rgba(255,255,255,0.03)' }} />

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', zIndex: 1, position: 'relative' }}>
                  <div>
                    <Text style={{ color: 'rgba(255,255,255,0.6)', fontSize: 11, textTransform: 'uppercase', letterSpacing: 1 }}>{card.type}</Text>
                    <div style={{ color: '#fff', fontSize: 15, fontWeight: 600, marginTop: 2 }}>{card.name}</div>
                  </div>
                  <Tag color={statusColor[card.status]} style={{ borderRadius: 12 }}>{card.status.toUpperCase()}</Tag>
                </div>

                <div style={{ color: 'rgba(255,255,255,0.9)', fontSize: 20, fontFamily: 'monospace', letterSpacing: 3, zIndex: 1, position: 'relative', margin: '16px 0' }}>
                  •••• •••• •••• {card.last4}
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', zIndex: 1, position: 'relative' }}>
                  <div>
                    <Text style={{ color: 'rgba(255,255,255,0.5)', fontSize: 10 }}>EXPIRES</Text>
                    <div style={{ color: '#fff', fontSize: 13 }}>{card.expiry}</div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <Text style={{ color: 'rgba(255,255,255,0.5)', fontSize: 10 }}>AVAILABLE</Text>
                    <div style={{ color: '#fff', fontSize: 16, fontWeight: 600 }}>
                      {currencySymbol[card.currency]}{(card.limit - card.used).toLocaleString()}
                    </div>
                  </div>
                </div>
              </div>

              {/* Card Controls */}
              <div style={{ padding: '16px 24px' }}>
                <Row gutter={[12, 12]}>
                  <Col span={12}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                      <Space size={6}>
                        <GlobalOutlined style={{ color: token.colorPrimary }} />
                        <Text style={{ fontSize: 13 }}>Online</Text>
                      </Space>
                      <Switch size="small" checked={card.onlinePayment} disabled={card.status !== 'active'} />
                    </div>
                  </Col>
                  <Col span={12}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                      <Space size={6}>
                        <WifiOutlined style={{ color: token.colorSuccess }} />
                        <Text style={{ fontSize: 13 }}>NFC</Text>
                      </Space>
                      <Switch size="small" checked={card.contactless} disabled={card.status !== 'active'} />
                    </div>
                  </Col>
                </Row>

                <div style={{ marginTop: 12, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <Text type="secondary" style={{ fontSize: 12 }}>Limit: {currencySymbol[card.currency]}{card.limit.toLocaleString()}</Text>
                    <span style={{ margin: '0 8px', color: token.colorBorder }}>|</span>
                    <Text type="secondary" style={{ fontSize: 12 }}>İstifadə: {currencySymbol[card.currency]}{card.used.toLocaleString()}</Text>
                  </div>
                  {card.status !== 'expired' && (
                    <Popconfirm
                      title={card.status === 'blocked' ? 'Kartı aktiv etmək istəyirsiniz?' : 'Kartı bloklamaq istəyirsiniz?'}
                      onConfirm={() => handleToggleBlock(card)}
                      okText="Bəli"
                      cancelText="Xeyr"
                    >
                      <Button
                        size="small"
                        danger={card.status === 'active'}
                        type={card.status === 'blocked' ? 'primary' : 'default'}
                        icon={card.status === 'blocked' ? <UnlockOutlined /> : <LockOutlined />}
                      >
                        {card.status === 'blocked' ? 'Aktiv Et' : 'Blokla'}
                      </Button>
                    </Popconfirm>
                  )}
                </div>
              </div>
            </Card>
          </Col>
        ))}
      </Row>

      {/* Create Virtual Card Modal */}
      <Modal
        title={<Space><CreditCardOutlined />Virtual Kart Yarat</Space>}
        open={modalOpen}
        onCancel={() => { setModalOpen(false); form.resetFields(); }}
        footer={null}
      >
        <Form form={form} layout="vertical" onFinish={handleCreateCard} style={{ marginTop: 16 }}>
          <Form.Item name="name" label="Kart adı" rules={[{ required: true, message: 'Kart adı daxil edin' }]}>
            <Input placeholder="Məs: Online Shopping Card" />
          </Form.Item>
          <Form.Item name="currency" label="Valyuta" rules={[{ required: true, message: 'Valyuta seçin' }]}>
            <Select placeholder="Valyuta seçin">
              <Select.Option value="AZN">AZN — Manat</Select.Option>
              <Select.Option value="USD">USD — Dollar</Select.Option>
              <Select.Option value="EUR">EUR — Euro</Select.Option>
            </Select>
          </Form.Item>
          <Form.Item name="limit" label="Limit" rules={[{ required: true, message: 'Limit daxil edin' }]}>
            <InputNumber min={100} max={50000} step={100} style={{ width: '100%' }} placeholder="Minimum 100" />
          </Form.Item>
          <Form.Item style={{ marginBottom: 0, textAlign: 'right' }}>
            <Space>
              <Button onClick={() => { setModalOpen(false); form.resetFields(); }}>Ləğv et</Button>
              <Button type="primary" htmlType="submit" loading={creating}>Yarat</Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>
    </Space>
  );
}
