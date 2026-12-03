const LENGTH = 6;              // 验证码位数
const CORRECT_CODE = '123456'; // 演示用正确验证码
const COUNTDOWN = 60;          // 重新获取倒计时（秒）

const $ = (id) => document.getElementById(id);
const otp = $('otp'), field = $('field'), msg = $('msg');
const submitBtn = $('submit'), resendBtn = $('resend');

// 生成格子
const cells = Array.from({ length: LENGTH }, () => {
  const cell = document.createElement('div');
  cell.className = 'cell';
  otp.appendChild(cell);
  return cell;
});

let prevValue = '';

function setMsg(text = '', type = '') {
  msg.textContent = text;
  msg.className = 'msg ' + type;
}

function render() {
  const value = field.value;
  const activeIndex = Math.min(value.length, LENGTH - 1);
  cells.forEach((cell, i) => {
    cell.textContent = value[i] || '';
    cell.classList.toggle('filled', i < value.length);
    cell.classList.toggle('active', i === activeIndex);
    // 新输入的字符播放弹跳动画
    if (value.length > prevValue.length && i >= prevValue.length && i < value.length) {
      cell.classList.remove('pop');
      void cell.offsetWidth; // 触发重绘以重启动画
      cell.classList.add('pop');
    }
  });
  submitBtn.disabled = value.length !== LENGTH;
  prevValue = value;
}

// 光标始终固定在末尾，避免用户点中间导致错位
function keepCaretAtEnd() {
  const end = field.value.length;
  try { field.setSelectionRange(end, end); } catch (e) { /* 部分浏览器不支持 */ }
}

function clearState() {
  otp.classList.remove('error', 'success');
  if (msg.classList.contains('error')) setMsg();
}

field.addEventListener('input', () => {
  field.value = field.value.replace(/\D/g, '').slice(0, LENGTH); // 仅保留数字，兼容粘贴
  clearState();
  render();
  keepCaretAtEnd();
});
field.addEventListener('focus', () => { otp.classList.add('focus'); setTimeout(keepCaretAtEnd); render(); });
field.addEventListener('blur', () => otp.classList.remove('focus'));
['click', 'select', 'keyup'].forEach((evt) => field.addEventListener(evt, keepCaretAtEnd));

// 校验
$('form').addEventListener('submit', (e) => {
  e.preventDefault();
  if (field.value.length !== LENGTH) return;
  if (field.value === CORRECT_CODE) {
    otp.classList.add('success');
    setMsg('验证成功 ✓', 'success');
    field.disabled = submitBtn.disabled = true;
    return;
  }
  otp.classList.remove('error');
  void otp.offsetWidth;
  otp.classList.add('error');
  setMsg('验证码错误，请重新输入', 'error');
  setTimeout(() => { reset(false); field.focus(); }, 700);
});

function reset(clearMsg = true) {
  field.disabled = false;
  field.value = '';
  otp.classList.remove('error', 'success');
  if (clearMsg) setMsg();
  render();
}

// 重新获取倒计时
let timer = null;
function startCountdown() {
  let left = COUNTDOWN;
  clearInterval(timer);
  resendBtn.disabled = true;
  resendBtn.textContent = `${left}s 后重新获取`;
  timer = setInterval(() => {
    left -= 1;
    if (left <= 0) {
      clearInterval(timer);
      resendBtn.disabled = false;
      resendBtn.textContent = '重新获取验证码';
    } else {
      resendBtn.textContent = `${left}s 后重新获取`;
    }
  }, 1000);
}

resendBtn.addEventListener('click', () => {
  reset();
  setMsg('验证码已重新发送', 'success');
  startCountdown();
  field.focus();
});

render();
startCountdown();
field.focus();
