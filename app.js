const form = document.querySelector('#composer');
const prompt = document.querySelector('#prompt');
const sendBtn = document.querySelector('#sendBtn');
const messages = document.querySelector('#messages');
const chatArea = document.querySelector('#chatArea');
const typing = document.querySelector('#typing');

const QUESTIONS = [
  'Can I sign up for Singtel AI Pass?',
  'Which AI tool offered is best for me?',
  'How do I redeem a Manus subscription?'
];

const ANSWERS = {
  eligibility: `You may be eligible if you have completed a selected SWDA-supported AI course and received an AI Pass voucher code. Singtel’s current published eligibility information specifies Singapore Citizens aged 18 or older who attended an eligible course ending on or after 16 September 2026. The published information does not confirm whether Permanent Residents are eligible, so PRs should check their course or voucher email, or contact SWDA before proceeding.\n\nTo check and sign up:\n\n1. Confirm that your course is one of the selected SWDA-supported AI courses.\n2. Complete the course and check the email from SWDA for your Singtel AI Pass voucher code and its expiry date.\n3. Make sure the voucher code was issued to you. It is personal and cannot be transferred.\n4. Go to the Singtel AI Pass page and choose “See How to Redeem”, then “Redeem AI Pass”.\n5. Sign in to your CAST.SG account, or create one if you do not have one. Enter the voucher code from SWDA and submit it.\n6. You do not need to provide credit card or payment details to redeem the AI Pass through CAST.SG.\n\nSingtel says a CAST.SG confirmation SMS may take up to 30 minutes. The AI tool activation email should arrive within 48 hours.\n\nSingtel AI Pass details: https://www.singtel.com/personal/products-services/lifestyle-services/ai-pass\nSingtel AI Pass FAQ: https://www.singtel.com/personal/products-services/lifestyle-services/ai-pass/faqs\nSWDA support: https://service-portal.swda.gov.sg/s/`,

  tools: `There isn’t one best tool for everyone. Choose based on the task you want to do most often:\n\n1. Manus — a general AI agent for research, presentations, websites, images, videos, charts, and other multi-step projects.\n2. Otter.ai — meeting notes, summaries, and action items.\n3. Hailuo AI — creating videos from text or images.\n4. MiniMax Code — AI task automation.\n5. MiniMax Audio — generating voices, audio, and music.\n6. Akool — AI image and video content creation.\n\nA quick way to decide:\n• For an all-round assistant for research and project work, start with Manus.\n• For meetings, choose Otter.ai.\n• For videos, choose Hailuo AI; for broader image and video content, consider Akool.\n• For repetitive task automation, consider MiniMax Code.\n• For voice or music generation, consider MiniMax Audio.\n\nSingtel’s current AI Pass page lists these tools; participating tools may change. AI Pass currently provides access to the included tools for an initial three-month period. Check your voucher and activation email for the terms that apply to your pass.\n\nSee the current list: https://www.singtel.com/personal/products-services/lifestyle-services/ai-pass`,

  manus: `To redeem Manus through Singtel AI Pass, use the Manus activation code and link sent to your email. Keep the code private and enter it only on Manus’ official page.\n\n1. Open https://manus.im/campaign/singtel and select “I have a voucher”.\n2. Sign in to your Manus account, or create an account using an eligible sign-up method. Accounts created using Apple Pay or Google Play are not eligible for this promotion.\n3. When the “Redeem Singtel AI Pass code” pop-up appears, select “Redeem now”. Manus will take you to a checkout page.\n4. Enter the redemption code from your Singtel AI Pass email. Check that the page shows the three-month complimentary access before continuing.\n5. Select “Subscribe” to complete the redemption.\n6. Look for the on-screen confirmation that redemption succeeded.\n\nIf you already subscribe to Manus, Singtel’s FAQ says you will receive an additional 8,000 credits per month during the complimentary access period. If the code fails, contact Manus support first; Singtel support can help with escalation.\n\nSingtel’s Manus instructions: https://www.singtel.com/personal/products-services/lifestyle-services/ai-pass/faqs`,

  fallback: 'I can answer these three questions. Choose one below, or type your question in your own words.'
};

function appendLinkedText(container, text) {
  const urlPattern = /(https?:\/\/[^\s]+)/g;
  let cursor = 0;
  for (const match of text.matchAll(urlPattern)) {
    const url = match[0];
    const index = match.index;
    if (index > cursor) container.append(document.createTextNode(text.slice(cursor, index)));
    const link = document.createElement('a');
    link.href = url;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.textContent = url;
    container.append(link);
    cursor = index + url.length;
  }
  if (cursor < text.length) container.append(document.createTextNode(text.slice(cursor)));
}

function addMessage(text, who, actions = []) {
  const row = document.createElement('div');
  row.className = `message ${who}`;
  const bubble = document.createElement('div');
  bubble.className = 'message-bubble';
  appendLinkedText(bubble, text);

  if (who === 'bot') {
    const avatar = document.createElement('div');
    avatar.className = 'mini-avatar';
    const logo = document.createElement('img');
    logo.src = 'assets/shirley-mascot.png';
    logo.alt = '';
    avatar.append(logo);

    const content = document.createElement('div');
    content.className = 'bot-content';
    content.append(bubble);
    if (actions.length) {
      const replies = document.createElement('div');
      replies.className = 'quick-replies';
      actions.forEach(question => {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'quick-reply';
        button.textContent = question;
        button.addEventListener('click', () => submitQuestion(question));
        replies.append(button);
      });
      content.append(replies);
    }
    row.append(avatar, content);
  } else row.append(bubble);

  messages.append(row);
  chatArea.scrollTop = chatArea.scrollHeight;
}

function setComposerHeight() {
  prompt.style.height = 'auto';
  prompt.style.height = `${Math.min(prompt.scrollHeight, 100)}px`;
  sendBtn.disabled = !prompt.value.trim();
}

function classifyQuestion(question) {
  const text = question.toLowerCase();
  if (/manus/.test(text) && /redeem|subscription|activate|voucher|code/.test(text)) return 'manus';
  if (/which|what|best|right tool|recommend/.test(text) && /tool|ai|for me/.test(text)) return 'tools';
  if (/sign.?up|eligible|eligibility|qualify|can i join|can i get|can i use/.test(text) && /ai pass|singtel|course|voucher/.test(text)) return 'eligibility';
  return null;
}

function submitQuestion(value) {
  const question = value.trim();
  if (!question) return;
  document.querySelectorAll('.quick-replies').forEach(el => el.remove());
  document.querySelector('#suggestions')?.remove();
  document.querySelector('.intro-note')?.remove();
  addMessage(question, 'user');
  prompt.value = '';
  setComposerHeight();

  typing.classList.add('active');
  window.setTimeout(() => {
    typing.classList.remove('active');
    const answerType = classifyQuestion(question);
    addMessage(ANSWERS[answerType] || ANSWERS.fallback, 'bot', QUESTIONS);
    chatArea.scrollTop = chatArea.scrollHeight;
  }, 350);
}

form.addEventListener('submit', event => {
  event.preventDefault();
  submitQuestion(prompt.value);
});

prompt.addEventListener('input', setComposerHeight);
prompt.addEventListener('keydown', event => {
  if (event.key === 'Enter' && !event.shiftKey) {
    event.preventDefault();
    form.requestSubmit();
  }
});

document.querySelectorAll('.suggestion').forEach(button => {
  button.addEventListener('click', () => submitQuestion(button.dataset.question));
});
document.querySelector('.close').addEventListener('click', () => window.location.reload());
document.querySelector('.minimize').addEventListener('click', () => document.querySelector('.chat-shell').classList.toggle('minimized'));
document.querySelector('.expand').addEventListener('click', () => document.querySelector('.chat-shell').classList.toggle('expanded'));
