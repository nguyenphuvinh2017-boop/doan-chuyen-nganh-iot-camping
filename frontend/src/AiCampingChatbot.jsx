import React, { useState, useEffect, useRef } from 'react';
import { 
  Bot, 
  MessageSquare, 
  Send, 
  X, 
  RefreshCw, 
  Sparkles, 
  CheckCircle2, 
  Thermometer, 
  Droplets, 
  CloudRain, 
  Sun,
  ShieldCheck,
  ChevronDown
} from 'lucide-react';

export default function AiCampingChatbot({ iotData, thietBiList = [] }) {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef(null);

  const initialBotMessage = {
    id: 1,
    sender: 'bot',
    text: `Xin chào quý khách! Tôi là bộ phận tư vấn của Trạm Dã Ngoại.

Tôi có thể hỗ trợ quý khách:
• Tư vấn thời tiết bãi trại vi khí hậu theo thời gian thực (nhiệt độ, độ ẩm, cảnh báo mưa từ trạm IoT ESP32).
• Gợi ý gói thiết bị phù hợp cho 2 người, 4 người hoặc đoàn gia đình.
• Giải đáp chính sách đặt cọc và cam kết hoàn cọc 100% minh bạch tại trạm.
• Hướng dẫn quy trình đặt thuê và nhận đồ tại bãi trại.

Quý khách có thể chọn câu hỏi gợi ý bên dưới hoặc nhập câu hỏi trực tiếp!`,
    time: new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })
  };

  const [messages, setMessages] = useState([initialBotMessage]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    if (isOpen) {
      scrollToBottom();
    }
  }, [messages, isOpen, isTyping]);

  const quickPrompts = [
    'Thời tiết hôm nay cắm trại được không?',
    'Tư vấn gói cắm trại 4 người',
    'Tư vấn gói cắm trại 2 người',
    'Thanh toán trực tuyến VNPAY Sandbox',
    'Phí giao hàng tận nơi qua GHN Express',
    'Chính sách đặt cọc và hoàn cọc?',
    'Quy trình thuê và nhận thiết bị'
  ];

  const handleSendMessage = (textToSend) => {
    const query = (textToSend || input).trim();
    if (!query) return;

    const userMsg = {
      id: Date.now(),
      sender: 'user',
      text: query,
      time: new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })
    };

    setMessages((prev) => [...prev, userMsg]);
    if (!textToSend) setInput('');
    setIsTyping(true);

    setTimeout(() => {
      const botResponseText = generateBotReply(query, iotData, thietBiList);
      const botMsg = {
        id: Date.now() + 1,
        sender: 'bot',
        text: botResponseText,
        time: new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })
      };
      setMessages((prev) => [...prev, botMsg]);
      setIsTyping(false);
    }, 600);
  };

  const handleResetChat = () => {
    setMessages([
      {
        ...initialBotMessage,
        id: Date.now(),
        time: new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })
      }
    ]);
  };

  return (
    <div style={{ position: 'fixed', right: '24px', bottom: '24px', zIndex: 9999 }}>
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            background: 'linear-gradient(135deg, #047857, #059669)',
            color: '#ffffff',
            border: 'none',
            borderRadius: '999px',
            padding: '12px 20px',
            boxShadow: '0 8px 24px rgba(4, 120, 87, 0.35)',
            cursor: 'pointer',
            fontWeight: 700,
            fontSize: '0.9rem',
            transition: 'all 0.25s ease',
          }}
          onMouseEnter={(e) => (e.currentTarget.style.transform = 'translateY(-2px)')}
          onMouseLeave={(e) => (e.currentTarget.style.transform = 'translateY(0)')}
        >
          <div style={{
            background: 'rgba(255, 255, 255, 0.2)',
            borderRadius: '50%',
            width: '32px',
            height: '32px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}>
            <Bot size={20} />
          </div>
          <span>Tư vấn dã ngoại</span>
          {iotData && (
            <span style={{
              background: '#ffffff',
              color: '#047857',
              fontSize: '0.75rem',
              fontWeight: 800,
              padding: '2px 8px',
              borderRadius: '999px',
              marginLeft: '2px'
            }}>
              {iotData.nhietDo}°C
            </span>
          )}
        </button>
      )}

      {isOpen && (
        <div style={{
          width: '390px',
          maxWidth: 'calc(100vw - 32px)',
          height: '560px',
          maxHeight: 'calc(100vh - 80px)',
          background: '#ffffff',
          borderRadius: '16px',
          boxShadow: '0 12px 36px rgba(0, 0, 0, 0.18)',
          border: '1px solid #e2e8f0',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
          animation: 'fadeIn 0.2s ease-out'
        }}>
          <div style={{
            background: 'linear-gradient(135deg, #047857, #059669)',
            color: '#ffffff',
            padding: '14px 16px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            borderBottom: '1px solid rgba(255, 255, 255, 0.1)'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <div style={{
                background: 'rgba(255, 255, 255, 0.2)',
                borderRadius: '50%',
                width: '36px',
                height: '36px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}>
                <Bot size={22} color="#ffffff" />
              </div>
              <div>
                <h3 style={{ fontSize: '0.95rem', fontWeight: 700, margin: 0, lineHeight: 1.2 }}>
                  Tư vấn dã ngoại và thời tiết
                </h3>
                <p style={{ fontSize: '0.72rem', opacity: 0.9, margin: 0 }}>
                  Trạm kiểm kê và IoT vi khí hậu
                </p>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <button
                onClick={handleResetChat}
                title="Làm mới cuộc trò chuyện"
                style={{
                  background: 'transparent',
                  border: 'none',
                  color: '#ffffff',
                  padding: '6px',
                  borderRadius: '6px',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  opacity: 0.85
                }}
              >
                <RefreshCw size={16} />
              </button>
              <button
                onClick={() => setIsOpen(false)}
                title="Thu nhỏ cửa sổ"
                style={{
                  background: 'transparent',
                  border: 'none',
                  color: '#ffffff',
                  padding: '6px',
                  borderRadius: '6px',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  opacity: 0.85
                }}
              >
                <X size={18} />
              </button>
            </div>
          </div>

          <div style={{
            background: '#f8fafc',
            borderBottom: '1px solid #e2e8f0',
            padding: '8px 14px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            fontSize: '0.75rem',
            color: '#334155'
          }}>
            <span style={{ fontWeight: 600, color: '#047857', display: 'flex', alignItems: 'center', gap: '4px' }}>
              <Sparkles size={13} color="#047857" /> Vi khí hậu IoT bãi trại:
            </span>
            {iotData ? (
              <div style={{ display: 'flex', gap: '10px', alignItems: 'center', fontWeight: 600 }}>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '3px' }}>
                  <Thermometer size={13} color="#ef4444" /> {iotData.nhietDo}°C
                </span>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '3px' }}>
                  <Droplets size={13} color="#0284c7" /> {iotData.doAm}%
                </span>
                <span style={{ 
                  color: iotData.coMua ? '#0284c7' : '#15803d',
                  display: 'inline-flex', 
                  alignItems: 'center', 
                  gap: '3px' 
                }}>
                  {iotData.coMua ? <CloudRain size={13} /> : <Sun size={13} color="#f59e0b" />}
                  {iotData.coMua ? 'Đang mưa' : 'Tạnh ráo'}
                </span>
              </div>
            ) : (
              <span style={{ color: '#94a3b8' }}>Đang kết nối trạm ESP32...</span>
            )}
          </div>

          <div style={{
            flex: 1,
            overflowY: 'auto',
            padding: '14px',
            display: 'flex',
            flexDirection: 'column',
            gap: '12px',
            background: '#ffffff'
          }}>
            {messages.map((msg) => (
              <div
                key={msg.id}
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: msg.sender === 'user' ? 'flex-end' : 'flex-start'
                }}
              >
                <div style={{
                  maxWidth: '85%',
                  padding: '10px 14px',
                  borderRadius: msg.sender === 'user' ? '14px 14px 2px 14px' : '14px 14px 14px 2px',
                  background: msg.sender === 'user' ? '#047857' : '#f1f5f9',
                  color: msg.sender === 'user' ? '#ffffff' : '#0f172a',
                  fontSize: '0.85rem',
                  lineHeight: 1.5,
                  whiteSpace: 'pre-wrap',
                  wordBreak: 'break-word',
                  boxShadow: msg.sender === 'user' 
                    ? '0 2px 6px rgba(4, 120, 87, 0.2)' 
                    : '0 1px 3px rgba(0,0,0,0.04)'
                }}>
                  {msg.text}
                </div>
                <span style={{
                  fontSize: '0.68rem',
                  color: '#94a3b8',
                  marginTop: '3px',
                  paddingLeft: '4px',
                  paddingRight: '4px'
                }}>
                  {msg.time}
                </span>
              </div>
            ))}

            {isTyping && (
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#64748b', fontSize: '0.78rem', fontStyle: 'italic', paddingLeft: '6px' }}>
                <Bot size={14} color="#047857" />
                <span>Đang tra cứu dữ liệu và soạn câu trả lời...</span>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          <div style={{
            padding: '6px 10px',
            background: '#f8fafc',
            borderTop: '1px solid #e2e8f0',
            overflowX: 'auto',
            display: 'flex',
            gap: '6px',
            whiteSpace: 'nowrap'
          }}>
            {quickPrompts.map((p, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => handleSendMessage(p)}
                style={{
                  padding: '4px 10px',
                  borderRadius: '999px',
                  border: '1px solid #cbd5e1',
                  background: '#ffffff',
                  fontSize: '0.72rem',
                  color: '#334155',
                  cursor: 'pointer',
                  fontWeight: 500,
                  transition: 'all 0.15s ease'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.borderColor = '#047857';
                  e.currentTarget.style.color = '#047857';
                  e.currentTarget.style.background = '#ecfdf5';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.borderColor = '#cbd5e1';
                  e.currentTarget.style.color = '#334155';
                  e.currentTarget.style.background = '#ffffff';
                }}
              >
                {p}
              </button>
            ))}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSendMessage();
            }}
            style={{
              padding: '10px 14px',
              borderTop: '1px solid #e2e8f0',
              display: 'flex',
              gap: '8px',
              alignItems: 'center',
              background: '#ffffff'
            }}
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Đặt câu hỏi về thiết bị, thời tiết, giao nhận..."
              style={{
                flex: 1,
                padding: '9px 12px',
                border: '1px solid #cbd5e1',
                borderRadius: '8px',
                fontSize: '0.85rem',
                outline: 'none',
                color: '#0f172a'
              }}
              onFocus={(e) => (e.target.style.borderColor = '#047857')}
              onBlur={(e) => (e.target.style.borderColor = '#cbd5e1')}
            />
            <button
              type="submit"
              disabled={!input.trim()}
              style={{
                background: input.trim() ? '#047857' : '#94a3b8',
                color: '#ffffff',
                border: 'none',
                borderRadius: '8px',
                width: '38px',
                height: '38px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: input.trim() ? 'pointer' : 'default',
                transition: 'background 0.2s'
              }}
            >
              <Send size={16} />
            </button>
          </form>
        </div>
      )}
    </div>
  );
}

function generateBotReply(rawQuery, iotData, thietBiList) {
  const q = rawQuery.toLowerCase();

  if (
    q.includes('thời tiết') ||
    q.includes('thoi tiet') ||
    q.includes('mưa') ||
    q.includes('mua') ||
    q.includes('nhiệt độ') ||
    q.includes('nhiet do') ||
    q.includes('độ ẩm') ||
    q.includes('do am') ||
    q.includes('cắm trại được không') ||
    q.includes('cam trai duoc khong')
  ) {
    const temp = iotData ? iotData.nhietDo : 26;
    const hum = iotData ? iotData.doAm : 65;
    const hasRain = iotData ? iotData.coMua : false;

    let advice = '';
    if (hasRain) {
      advice = `Hiện tại trạm quan trắc ghi nhận ĐANG CÓ MƯA. Nếu tổ chức cắm trại trong thời điểm này, quý khách nên:
• Thuê dòng lều 2 lớp có chỉ số chống nước cao (như Lều 4 người Eureka PU3000mm).
• Trang bị thêm tăng che mưa (tarp) phủ bên ngoài và bạt lót chống ẩm đáy lều.
• Đào rãnh thoát nước quanh khu vực chân lều và đặt đồ đạc trong túi bọc chống thấm.`;
    } else if (temp >= 32) {
      advice = `Thời tiết hiện tại KHÁ NẮNG NÓNG (${temp}°C). Quý khách nên chọn vị trí dựng lều dưới tán cây râm mát, mở thoáng cửa lưới của lều và trang bị thêm quạt tích điện hoặc bình giữ nhiệt.`;
    } else {
      advice = `Thời tiết hiện tại RẤT MÁT MẺ VÀ THUẬN LỢI (${temp}°C, trời tạnh ráo, không có mưa). Đây là điều kiện lý tưởng để hạ trại dã ngoại, sinh hoạt ngoài trời và tổ chức tiệc nướng BBQ.`;
    }

    return `Dữ liệu vi khí hậu đo lường trực tiếp từ trạm IoT ESP32 bãi trại:
• Nhiệt độ không khí: ${temp}°C
• Độ ẩm môi trường: ${hum}%
• Trạng thái mưa: ${hasRain ? 'Đang có mưa tại bãi trại' : 'Trời tạnh ráo, không có mưa'}

Đánh giá và khuyến nghị:
${advice}`;
  }

  if (
    q.includes('4 người') ||
    q.includes('4 nguoi') ||
    q.includes('bốn người') ||
    q.includes('bon nguoi') ||
    q.includes('gói 4')
  ) {
    return `Gợi ý combo thiết bị dã ngoại tiêu chuẩn cho đoàn 4 người:

1. Lều cắm trại 4 người Eureka chống mưa 2 lớp
• Giá thuê: 120.000 đ/ngày | Tiền cọc: 500.000 đ
• Đặc điểm: Khung nhôm chịu gió, vải chống thấm PU3000mm, không gian rộng rãi.

2. 4 Túi ngủ dã ngoại du lịch
• Giá thuê: 30.000 đ/ngày x 4 = 120.000 đ | Tiền cọc: 400.000 đ
• Giữ ấm êm ái, chống ẩm lạnh ban đêm.

3. 1 Bếp ga dã ngoại mini gấp gọn
• Giá thuê: 35.000 đ/ngày | Tiền cọc: 120.000 đ
• Nhỏ gọn, nấu ăn nhanh, có chắn gió.

4. 1 Bộ bàn ghế dã ngoại gấp gọn 4 người
• Giá thuê: 60.000 đ/ngày | Tiền cọc: 250.000 đ
• Bàn nhôm cuộn + 4 ghế xếp tiện lợi.

5. 1 Đèn cắm trại treo lều siêu sáng 1000lm
• Giá thuê: 25.000 đ/ngày | Tiền cọc: 80.000 đ

Tổng chi phí thuê ước tính: 360.000 đ/ngày.
Tổng cọc bàn giao: 1.350.000 đ (Được hoàn trả 100% ngay khi quý khách trả đồ).`;
  }

  if (
    q.includes('2 người') ||
    q.includes('2 nguoi') ||
    q.includes('hai người') ||
    q.includes('hai nguoi') ||
    q.includes('cặp đôi') ||
    q.includes('cap doi') ||
    q.includes('gói 2')
  ) {
    return `Gợi ý combo thiết bị dã ngoại gọn nhẹ cho 2 người:

1. Lều cắm trại 2 người Vintage phong cách
• Giá thuê: 80.000 đ/ngày | Tiền cọc: 350.000 đ
• Dựng nhanh trong 3 phút, thiết kế thanh lịch, chống sương gió.

2. 2 Túi ngủ dã ngoại đơn
• Giá thuê: 30.000 đ/ngày x 2 = 60.000 đ | Tiền cọc: 200.000 đ

3. 1 Bếp ga dã ngoại mini gấp gọn
• Giá thuê: 35.000 đ/ngày | Tiền cọc: 120.000 đ

4. 2 Ghế xếp thư giãn dã ngoại
• Giá thuê: 20.000 đ/ngày x 2 = 40.000 đ | Tiền cọc: 140.000 đ

5. 1 Đèn bão vintage ánh sáng ấm
• Giá thuê: 20.000 đ/ngày | Tiền cọc: 80.000 đ

Tổng chi phí thuê ước tính: 235.000 đ/ngày.
Tổng cọc bàn giao: 890.000 đ (Hoàn trả đủ 100% khi trả lại thiết bị).
Trọng lượng trọn bộ chỉ khoảng 7kg, chở xe máy rất tiện lợi.`;
  }

  if (
    q.includes('gia đình') ||
    q.includes('gia dinh') ||
    q.includes('đông người') ||
    q.includes('dong nguoi') ||
    q.includes('trẻ em') ||
    q.includes('tre em')
  ) {
    return `Gợi ý cho chuyến đi cắm trại gia đình:
• Về chỗ ngủ: Nên thuê 2 lều 4 người để tách không gian sinh hoạt của bố mẹ và các con thoải mái, hoặc 1 lều gia đình lớn có mái hiên che nắng.
• Đồ tạo sự êm ái: Bổ sung thêm đệm hơi tự bơm hoặc thảm trải cách nhiệt để các bé nằm chơi không bị lạnh lưng.
• Bếp nấu: Nên chuẩn bị bếp nướng dã ngoại lớn và bộ nồi inox xếp gọn để cả nhà cùng làm tiệc BBQ.
• Ánh sáng: Bố trí ít nhất 2 đèn cắm trại công suất lớn để thắp sáng toàn bộ khu vực lều vào ban đêm.`;
  }

  if (
    q.includes('cọc') ||
    q.includes('coc') ||
    q.includes('hoàn cọc') ||
    q.includes('hoan coc') ||
    q.includes('hoàn tiền') ||
    q.includes('hoan tien') ||
    q.includes('chính sách') ||
    q.includes('chinh sach')
  ) {
    return `Chính sách đặt cọc và hoàn trả tại Trạm Kiểm Kê:

1. Mục đích tiền cọc:
Là khoản bảo chứng trang thiết bị trong thời gian thuê, được tính cụ thể theo từng món theo bảng niêm yết của trạm.

2. Biên bản bàn giao minh bạch:
Khi nhận thiết bị, nhân viên lập Biên bản bàn giao ghi nhận rõ hiện trạng thiết bị, số lượng và số tiền cọc đã thu.

3. Cam kết hoàn cọc 100%:
Khi trả thiết bị, nhân viên kiểm tra tình trạng đồ hoạt động tốt, không rách hỏng và lập tức hoàn trả 100% tiền cọc cho khách hàng qua chuyển khoản VNPAY hoặc tiền mặt.

4. Khấu trừ khi nào?
Chỉ khấu trừ nếu thiết bị bị rách thủng do than lửa, gãy khung hoặc mất phụ kiện (mức khấu trừ theo giá niêm yết trong biên bản đối soát).`;
  }

  if (
    q.includes('vnpay') ||
    q.includes('thanh toán') ||
    q.includes('thanh toan') ||
    q.includes('quét qr') ||
    q.includes('quet qr') ||
    q.includes('thẻ atm') ||
    q.includes('the atm')
  ) {
    return `Hệ thống hỗ trợ cổng thanh toán trực tuyến VNPAY Sandbox:
• Hỗ trợ thanh toán: Quét mã VNPAY-QR, thẻ ATM nội địa tất cả các ngân hàng (NCB, Vietcombank, Techcombank...) hoặc Visa/Mastercard.
• Môi trường kiểm thử Sandbox:
  - Ngân hàng: NCB
  - Số thẻ test: 9704198526191432198
  - Tên chủ thẻ: NGUYEN VAN A
  - Ngày phát hành: 07/15
  - Mã OTP: 123456
• Hoàn tiền cọc: Ngay khi khách hoàn tất nghiệm thu trả đồ tại bãi trại, hệ thống hoàn trả 100% tiền cọc về tài khoản của quý khách.`;
  }

  if (
    q.includes('vận chuyển') ||
    q.includes('van chuyen') ||
    q.includes('giao hàng') ||
    q.includes('giao hang') ||
    q.includes('ghn') ||
    q.includes('ship') ||
    q.includes('phí ship') ||
    q.includes('phi ship') ||
    q.includes('tận nơi') ||
    q.includes('tan noi')
  ) {
    return `Dịch vụ giao nhận thiết bị dã ngoại qua Giao Hàng Nhanh (GHN Express - Sandbox):
1. Nhận trực tiếp tại Trạm dã ngoại (Khu 1 Hồ Trị An):
• Miễn phí 100% (0 VNĐ). Nhận đồ và kiểm kê ngay tại quầy check-in.

2. Giao tận nơi các điểm cắm trại (GHN Express):
• Bãi cắm trại Hồ Trị An (Đồng Nai): Cước từ 30.000 đ, giao hỏa tốc 2 giờ đến tận lều.
• Bìa rừng Mã Đà (Chiến khu Đ): Cước từ 45.000 đ, giao trong ngày (3 - 5 giờ).
• Chân núi Bà Đen (Tây Ninh): Cước từ 60.000 đ.
• Đóng gói chuyên dụng: Trang thiết bị dã ngoại cồng kềnh (lều, bàn ghế, bếp ga) được đóng gói thùng niêm phong cẩn thận.`;
  }

  if (
    q.includes('quy trình') ||
    q.includes('quy trinh') ||
    q.includes('hướng dẫn') ||
    q.includes('huong dan') ||
    q.includes('cách thuê') ||
    q.includes('cach thue') ||
    q.includes('thủ tục') ||
    q.includes('thu tuc') ||
    q.includes('nhận đồ') ||
    q.includes('nhan do')
  ) {
    return `Quy trình thuê và nhận thiết bị dã ngoại:

• Bước 1 - Chọn thiết bị: Xem danh mục trên trang web và nhấn "Thêm vào giỏ hàng".
• Bước 2 - Điền thông tin: Nhập Họ tên và Số điện thoại (đúng 10 chữ số). Bấm "Lưu thông tin" và chọn "Xác nhận đặt thuê".
• Bước 3 - Tiếp nhận tại Trạm: Đến quầy Trạm Kiểm Kê tại bãi trại, cung cấp mã đơn thuê (VD: HD-20261029-xxx) hoặc Số điện thoại.
• Bước 4 - Kiểm tra và bàn giao: Nhân viên kiểm tra đồ, in Biên bản bàn giao và bấm "Xác nhận bàn giao" trên hệ thống. Trạng thái đơn của quý khách sẽ chuyển sang "Xác nhận thành công (Đang thuê đồ)".
• Bước 5 - Trả đồ và nhận cọc: Sau khi kết thúc đợt cắm trại, mang thiết bị về quầy trả để nhân viên nghiệm thu và nhận lại 100% tiền cọc.`;
  }

  if (
    q.includes('lều') ||
    q.includes('leu') ||
    q.includes('bếp') ||
    q.includes('bep') ||
    q.includes('túi ngủ') ||
    q.includes('tui ngu') ||
    q.includes('đèn') ||
    q.includes('den') ||
    q.includes('bàn ghế') ||
    q.includes('ban ghe') ||
    q.includes('kho') ||
    q.includes('danh sách') ||
    q.includes('danh sach')
  ) {
    if (thietBiList && thietBiList.length > 0) {
      let filtered = thietBiList;
      if (q.includes('lều') || q.includes('leu')) filtered = thietBiList.filter((x) => x.maDanhMuc === 'LEU');
      else if (q.includes('bếp') || q.includes('bep')) filtered = thietBiList.filter((x) => x.maDanhMuc === 'BEP');
      else if (q.includes('túi ngủ') || q.includes('tui ngu')) filtered = thietBiList.filter((x) => x.maDanhMuc === 'TUI_NGU');
      else if (q.includes('đèn') || q.includes('den')) filtered = thietBiList.filter((x) => x.maDanhMuc === 'DEN');
      else if (q.includes('bàn ghế') || q.includes('ban ghe')) filtered = thietBiList.filter((x) => x.maDanhMuc === 'BAN_GHE');

      if (filtered.length > 0) {
        const itemsText = filtered.slice(0, 5).map((x) => 
          `• ${x.tenThietBi} (${x.maThietBi}): Giá thuê ${Number(x.donGiaThueNgay).toLocaleString('vi-VN')} đ/ngày | Cọc: ${Number(x.tienCoc).toLocaleString('vi-VN')} đ | Tồn kho: ${x.soLuongKho} chiếc`
        ).join('\n');

        return `Danh sách thiết bị hiện có tại trạm kiểm kê:\n\n${itemsText}\n\nQuý khách có thể bấm "Thêm vào giỏ" ở trang chủ để đặt thuê trực tuyến!`;
      }
    }
  }

  return `Cảm ơn quý khách đã gửi câu hỏi!

Bộ phận hỗ trợ Trạm Dã Ngoại có thể giải đáp nhanh cho quý khách các vấn đề sau:
• Báo cáo vi khí hậu và cảnh báo thời tiết bãi trại (nhiệt độ, độ ẩm, có mưa hay không).
• Tư vấn gói combo thuê đồ cho 2 người, 4 người hoặc gia đình.
• Giải đáp chi tiết chính sách đặt cọc và quy trình hoàn trả cọc 100% qua VNPAY.
• Hướng dẫn quy trình đặt thuê và nhận đồ tại trạm.

Quý khách có thể bấm vào các gợi ý bên dưới hoặc gửi yêu cầu chi tiết hơn để được hỗ trợ tốt nhất!`;
}
