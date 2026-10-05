const form = document.querySelector('#composer');
const prompt = document.querySelector('#prompt');
const sendBtn = document.querySelector('#sendBtn');
const messages = document.querySelector('#messages');
const chatArea = document.querySelector('#chatArea');
const typing = document.querySelector('#typing');

const AI_PASS_URL = 'https://www.singtel.com/personal/products-services/lifestyle-services/ai-pass';
const SWDA_SUPPORT_URL = 'https://service-portal.swda.gov.sg/s/';
const SINGTEL_SUPPORT_URL = 'https://help.singtel.com/chat';

let flowStep = 'home';
let selectedTool = '';
let responseTimer;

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
      actions.forEach(label => {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'quick-reply';
        button.textContent = label;
        button.addEventListener('click', () => handleChoice(label));
        replies.append(button);
      });
      content.append(replies);
    }
    row.append(avatar, content);
  } else row.append(bubble);

  messages.append(row);
  chatArea.scrollTop = chatArea.scrollHeight;
}

function botReply(text, actions = []) {
  window.clearTimeout(responseTimer);
  typing.classList.add('active');
  responseTimer = window.setTimeout(() => {
    typing.classList.remove('active');
    addMessage(text, 'bot', actions);
    chatArea.scrollTop = chatArea.scrollHeight;
  }, 320);
}

function setComposerHeight() {
  prompt.style.height = 'auto';
  prompt.style.height = `${Math.min(prompt.scrollHeight, 100)}px`;
  sendBtn.disabled = !prompt.value.trim();
}

function removeOldChoices() {
  document.querySelectorAll('.quick-replies').forEach(el => el.remove());
  document.querySelector('#suggestions')?.remove();
  document.querySelector('.intro-note')?.remove();
}

function askForToolGoal() {
  flowStep = 'tool-goal';
  botReply('What would you mainly like to use an AI tool for?', [
    'Research, writing, or presentations',
    'Meeting notes and summaries',
    'Making videos',
    'Automating tasks',
    'Creating audio or music',
    'Creating images or other content'
  ]);
}

function startRedemption() {
  flowStep = 'course';
  botReply('I can guide you step by step. Have you completed the eligible MySkillsFuture course for this AI Pass?', [
    'Yes, I’ve completed it', 'Not yet', 'I’m not sure'
  ]);
}

function showToolList() {
  flowStep = 'known-tool';
  botReply('Which tool would you like to redeem?', [
    'Manus', 'Otter.ai', 'Hailuo AI', 'MiniMax Code', 'MiniMax Audio', 'Akool', 'Help me choose a tool'
  ]);
}

function toolRecommendation(goal) {
  const normalized = goal.toLowerCase();
  let tool = 'Akool';
  let reason = 'It offers AI image and video content tools.';
  if (normalized.includes('research') || normalized.includes('writing') || normalized.includes('presentation')) {
    tool = 'Manus';
    reason = 'It is a general AI agent for research, presentations, websites, and other multi-step projects.';
  } else if (normalized.includes('meeting')) {
    tool = 'Otter.ai';
    reason = 'It helps capture meeting notes, summaries, and action items.';
  } else if (normalized.includes('video')) {
    tool = 'Hailuo AI';
    reason = 'It creates videos from text or images. Akool is another option for AI video and image content.';
  } else if (normalized.includes('automat')) {
    tool = 'MiniMax Code';
    reason = 'It focuses on AI task automation.';
  } else if (normalized.includes('audio') || normalized.includes('music')) {
    tool = 'MiniMax Audio';
    reason = 'It focuses on AI voice and audio generation.';
  }
  selectedTool = tool;
  flowStep = 'recommendation';
  botReply(`${tool} may suit you. ${reason}\n\nWould you like help redeeming it?`, [
    'Yes, help me redeem it', 'Compare another tool', 'I’ll decide later'
  ]);
}

function selectTool(tool) {
  if (tool === 'Help me choose a tool') return askForToolGoal();
  selectedTool = tool;
  flowStep = 'recommendation';
  const descriptions = {
    'Manus': 'a general AI agent for research, presentations, websites, and other projects',
    'Otter.ai': 'meeting notes, summaries, and action items',
    'Hailuo AI': 'creating videos from text or images',
    'MiniMax Code': 'AI task automation',
    'MiniMax Audio': 'AI voice and audio generation',
    'Akool': 'AI image and video content creation'
  };
  botReply(`${tool} is designed for ${descriptions[tool] || 'AI-assisted work'}. Would you like help redeeming it?`, [
    'Yes, help me redeem it', 'Compare another tool', 'I’ll decide later'
  ]);
}

function showCodeHelp() {
  flowStep = 'code-help';
  botReply(`Check that you entered the code exactly as shown in your redemption email, with no extra spaces. If it still doesn’t work, contact SWDA support: ${SWDA_SUPPORT_URL}`, [
    'Try entering it again', 'Help me choose a tool', 'Start over'
  ]);
}

function handleChoice(choice) {
  removeOldChoices();
  addMessage(choice, 'user');
  processChoice(choice);
}

function processChoice(choice) {
  const normalized = choice.toLowerCase();

  if (choice === 'Start over') {
    flowStep = 'home';
    selectedTool = '';
    botReply('What would you like help with?', ['Show me the steps', 'Help me redeem', 'Help me choose a tool']);
    return;
  }

  switch (flowStep) {
    case 'home':
      if (normalized.includes('step')) {
        flowStep = 'steps';
        botReply(`Here’s the process:\n\n1. Go to the Singtel AI Pass page and sign in with your email and the OTP sent to you.\n2. If you don’t have an account, create one with your mobile number and verify it with the OTP.\n3. Enter your AI Pass redemption code.\n4. When the available AI tools appear, choose a tool and select “Redeem”.\n5. Check your email for that tool’s activation code, then enter it on the tool’s redemption page.\n\nSingtel AI Pass page: ${AI_PASS_URL}\n\nWould you like me to guide you through it?`, ['Help me redeem', 'Help me choose a tool', 'I’m done']);
      } else if (normalized.includes('choose') || normalized.includes('best')) askForToolGoal();
      else startRedemption();
      return;

    case 'steps':
      if (normalized.includes('choose')) askForToolGoal();
      else if (normalized.includes('done')) botReply('You can come back any time if you need help.');
      else startRedemption();
      return;

    case 'course':
      if (normalized.includes('not yet')) {
        flowStep = 'home';
        botReply('You’ll need to complete an eligible course before redeeming the AI Pass. Check your course or redemption email for eligibility details. Come back when you’re ready, and I can guide you through the steps.', ['Show me the steps', 'Start over']);
      } else if (normalized.includes('not sure')) {
        flowStep = 'home';
        botReply(`Check the email or information you received after your course. It should confirm whether you have an AI Pass redemption code. For help with your voucher code or eligibility, contact SWDA support: ${SWDA_SUPPORT_URL}`, ['Show me the steps', 'Start over']);
      } else {
        flowStep = 'eligibility';
        botReply('The guided flow is for Singapore Citizens and Permanent Residents (PRs) who have completed the eligible MySkillsFuture course. Which applies to you?', ['I’m a Singapore Citizen', 'I’m a Singapore PR', 'I’m not sure', 'I don’t meet these criteria']);
      }
      return;

    case 'eligibility':
      if (normalized.includes('not sure')) {
        flowStep = 'home';
        botReply(`Please check the eligibility information in your course or redemption email before continuing. You can still review the steps here. For help, contact SWDA support: ${SWDA_SUPPORT_URL}`, ['Show me the steps', 'Start over']);
      } else if (normalized.includes('don’t meet') || normalized.includes("don't meet")) {
        flowStep = 'home';
        botReply('This redemption flow may not apply to you. Please check the eligibility details in your course or redemption email, or contact SWDA support for help.', ['Show me the steps', 'Start over']);
      } else {
        flowStep = 'account';
        botReply('Go to the Singtel AI Pass page. Do you already have an account?', ['Yes, help me sign in', 'No, help me create one']);
      }
      return;

    case 'account':
      if (normalized.includes('create') || normalized.startsWith('no')) {
        flowStep = 'create-account';
        botReply('Create your account using your mobile number, then enter the OTP sent to you. Once your account is set up, sign in to continue. For your security, don’t share your OTP in this chat.', ['Yes, continue', 'I didn’t receive an OTP', 'I’m having another issue']);
      } else {
        flowStep = 'sign-in';
        botReply('Enter your email address on the sign-in page. Enter the OTP sent to your email to continue. For your security, don’t share your OTP in this chat.', ['Yes, I’m signed in', 'I didn’t receive an OTP', 'I’m having another issue']);
      }
      return;

    case 'sign-in':
    case 'create-account':
      if (normalized.includes('otp')) {
        flowStep = 'support';
        botReply(`Check that you entered the right email address or mobile number, then check your inbox or messages again. If the OTP still doesn’t arrive, contact Singtel support: ${SINGTEL_SUPPORT_URL}`, ['Try again', 'Start over']);
      } else if (normalized.includes('another issue')) {
        flowStep = 'support';
        botReply(`For help signing in or creating an account, contact Singtel support: ${SINGTEL_SUPPORT_URL}`, ['Try again', 'Start over']);
      } else {
        flowStep = 'redeem-code';
        botReply('Enter your AI Pass redemption code on the redemption page. You can find it in the email about your course or AI Pass. Enter it on the official page, not here in chat.', ['Yes, I can see the AI tools', 'No, the code didn’t work', 'I can’t find my code']);
      }
      return;

    case 'redeem-code':
      if (normalized.includes('didn’t work') || normalized.includes("didn't work")) showCodeHelp();
      else if (normalized.includes('can’t find') || normalized.includes("can't find")) {
        flowStep = 'support';
        botReply(`Check the email you received about your course and search for “AI Pass” or “redemption code.” For help with the voucher code, contact SWDA support: ${SWDA_SUPPORT_URL}`, ['Try again', 'Start over']);
      } else {
        flowStep = 'after-pass';
        botReply('Great! You can choose a tool yourself, or tell me what you want to do and I’ll suggest one.', ['Help me choose a tool', 'I know which tool I want']);
      }
      return;

    case 'code-help':
      if (normalized.includes('again')) {
        flowStep = 'redeem-code';
        botReply('Go back to the redemption page and enter your AI Pass code again. Did it work this time?', ['Yes, I can see the AI tools', 'No, the code didn’t work', 'I can’t find my code']);
      } else if (normalized.includes('choose')) askForToolGoal();
      else startRedemption();
      return;

    case 'after-pass':
      if (normalized.includes('choose')) askForToolGoal();
      else showToolList();
      return;

    case 'tool-goal':
      toolRecommendation(choice);
      return;

    case 'known-tool':
      selectTool(choice);
      return;

    case 'recommendation':
      if (normalized.includes('compare')) askForToolGoal();
      else if (normalized.includes('later')) {
        flowStep = 'home';
        botReply('No problem. You can come back when you’re ready to choose or redeem a tool.', ['Help me choose a tool', 'Help me redeem']);
      } else {
        flowStep = 'activate-tool';
        botReply(`Select ${selectedTool} from the available tools and click “Redeem”. Then check your email for its activation code and redemption link. Open the link and enter the code on the tool provider’s page. Use the email address specified in your instructions, and don’t share your activation code here.`, ['Yes, it’s working', 'I can’t find the activation email', 'The activation code didn’t work']);
      }
      return;

    case 'activate-tool':
      if (normalized.includes('working')) {
        flowStep = 'home';
        botReply('You’re all set! Enjoy exploring your AI tool.', ['Help me choose another tool', 'Start over']);
      } else if (normalized.includes('find')) {
        flowStep = 'support';
        botReply(`Check your inbox and spam or junk folder for the activation email. If it hasn’t arrived within the time stated in your redemption instructions, contact Singtel support: ${SINGTEL_SUPPORT_URL}`, ['Try again', 'Start over']);
      } else {
        flowStep = 'support';
        botReply(`Check that you’re using the activation code for ${selectedTool} and entered it exactly as shown in the email. If it still doesn’t work, contact Singtel support: ${SINGTEL_SUPPORT_URL}`, ['Try again', 'Start over']);
      }
      return;

    case 'support':
      if (normalized.includes('try again')) startRedemption();
      else {
        flowStep = 'home';
        botReply('What would you like help with?', ['Show me the steps', 'Help me redeem', 'Help me choose a tool']);
      }
      return;

    default:
      flowStep = 'home';
      botReply('What would you like help with?', ['Show me the steps', 'Help me redeem', 'Help me choose a tool']);
  }
}

function handleText(question) {
  const normalized = question.toLowerCase();
  if (flowStep === 'home') {
    if (/show (me )?(the )?steps|walk me through|steps please/.test(normalized)) {
      processChoice('Show me the steps');
    } else if (/help me (get|redeem|claim)|can you help me|get an? ai pass|how (do i|to) (get|redeem|claim)/.test(normalized)) {
      startRedemption();
    } else if (/which tool|best tool|best for me|recommend|help me choose/.test(normalized)) {
      askForToolGoal();
    } else if (/how to redeem|how do i redeem|redeem.*ai pass|ai pass.*redeem|help me redeem/.test(normalized)) {
      flowStep = 'home';
      botReply('If you’ve completed the eligible MySkillsFuture course, I can explain the steps or guide you through them one at a time. What would you like to do?', ['Show me the steps', 'Help me redeem', 'Help me choose a tool']);
    } else {
      botReply('I can help you redeem the Singtel AI Pass or choose an AI tool. What would you like to do?', ['Show me the steps', 'Help me redeem', 'Help me choose a tool']);
    }
    return;
  }

  if (flowStep === 'tool-goal') {
    toolRecommendation(question);
    return;
  }
  if (flowStep === 'known-tool') {
    const tool = ['Manus', 'Otter.ai', 'Hailuo AI', 'MiniMax Code', 'MiniMax Audio', 'Akool'].find(name => normalized.includes(name.toLowerCase()));
    if (tool) selectTool(tool);
    else botReply('Choose one of the available tools, or tell me what you want to use AI for.', ['Manus', 'Otter.ai', 'Hailuo AI', 'MiniMax Code', 'MiniMax Audio', 'Akool', 'Help me choose a tool']);
    return;
  }

  let choice = '';
  if (flowStep === 'course') {
    if (/not yet|haven.t completed|no/.test(normalized)) choice = 'Not yet';
    else if (/not sure|unsure|don.t know/.test(normalized)) choice = 'I’m not sure';
    else if (/yes|completed|finished/.test(normalized)) choice = 'Yes, I’ve completed it';
  } else if (flowStep === 'eligibility') {
    if (/permanent resident|\bpr\b|resident/.test(normalized)) choice = 'I’m a Singapore PR';
    else if (/citizen|singaporean/.test(normalized)) choice = 'I’m a Singapore Citizen';
    else if (/not sure|unsure|don.t know/.test(normalized)) choice = 'I’m not sure';
    else if (/not eligible|neither|don.t meet/.test(normalized)) choice = 'I don’t meet these criteria';
  } else if (flowStep === 'account') {
    choice = /no account|create|new account|don.t have/.test(normalized) ? 'No, help me create one' : 'Yes, help me sign in';
  } else if (flowStep === 'sign-in' || flowStep === 'create-account') {
    if (/otp|didn.t receive|did not receive/.test(normalized)) choice = 'I didn’t receive an OTP';
    else if (/another issue|problem|trouble/.test(normalized)) choice = 'I’m having another issue';
    else choice = flowStep === 'sign-in' ? 'Yes, I’m signed in' : 'Yes, continue';
  } else if (flowStep === 'redeem-code') {
    if (/can.t find|can.t locate|missing/.test(normalized)) choice = 'I can’t find my code';
    else if (/not work|didn.t work|invalid|error|fail/.test(normalized)) choice = 'No, the code didn’t work';
    else if (/yes|worked|success|tools/.test(normalized)) choice = 'Yes, I can see the AI tools';
  } else if (flowStep === 'steps') {
    choice = /choose|best|recommend/.test(normalized) ? 'Help me choose a tool' : /done|no thanks/.test(normalized) ? 'I’m done' : 'Help me redeem';
  } else if (flowStep === 'after-pass') {
    choice = /choose|recommend|best/.test(normalized) ? 'Help me choose a tool' : 'I know which tool I want';
  } else if (flowStep === 'recommendation') {
    choice = /compare|another|different/.test(normalized) ? 'Compare another tool' : /later|not now|decide later/.test(normalized) ? 'I’ll decide later' : 'Yes, help me redeem it';
  } else if (flowStep === 'activate-tool') {
    if (/working|activated|success|yes/.test(normalized)) choice = 'Yes, it’s working';
    else if (/email|can.t find|missing/.test(normalized)) choice = 'I can’t find the activation email';
    else choice = 'The activation code didn’t work';
  } else if (flowStep === 'code-help') {
    choice = /choose|tool/.test(normalized) ? 'Help me choose a tool' : 'Try entering it again';
  } else if (flowStep === 'support') {
    choice = /try|again|retry/.test(normalized) ? 'Try again' : 'Start over';
  }

  if (choice) processChoice(choice);
  else botReply('Choose one of the options below, or tell me if you need help with the current step.', ['Start over']);
}

function submitQuestion(value) {
  const question = value.trim();
  if (!question) return;
  removeOldChoices();
  addMessage(question, 'user');
  prompt.value = '';
  setComposerHeight();
  handleText(question);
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
